import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface Participant {
  name: string;
  email: string;
  team: string;
  domain: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Unauthorized");

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) throw new Error("Unauthorized");

    const { data: roleCheck } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").eq("approved", true).maybeSingle();
    if (!roleCheck) throw new Error("Forbidden: Admin access required");

    const { hackathon_id, participants } = await req.json() as { hackathon_id: string; participants: Participant[] };

    if (!hackathon_id || !participants?.length) {
      throw new Error("hackathon_id and participants are required");
    }

    const errors: string[] = [];
    let created = 0;

    // Cache for domains and teams
    const domainCache: Record<string, string> = {};
    const teamCache: Record<string, string> = {};

    // Pre-fetch existing domains and teams for this hackathon
    const { data: existingDomains } = await supabase.from("domains").select("id, name").eq("hackathon_id", hackathon_id);
    (existingDomains || []).forEach((d) => { domainCache[d.name.toLowerCase()] = d.id; });

    const { data: existingTeams } = await supabase.from("teams").select("id, name").eq("hackathon_id", hackathon_id);
    (existingTeams || []).forEach((t) => { teamCache[t.name.toLowerCase()] = t.id; });

    // Pre-fetch all users once and build lookup map
    const userLookup: Record<string, string> = {};
    let page = 0;
    const perPage = 1000;
    while (true) {
      const { data: batch } = await supabase.auth.admin.listUsers({ page: page + 1, perPage });
      if (!batch?.users || batch.users.length === 0) break;
      batch.users.forEach((u) => { if (u.email) userLookup[u.email.toLowerCase()] = u.id; });
      if (batch.users.length < perPage) break;
      page++;
    }

    for (const p of participants) {
      try {
        if (!p.email || !p.name) {
          errors.push(`Skipped: missing name or email`);
          continue;
        }

        // 1. Get or create domain
        let domainId: string | null = null;
        if (p.domain) {
          const key = p.domain.toLowerCase();
          if (domainCache[key]) {
            domainId = domainCache[key];
          } else {
            const { data: newDomain, error: domainErr } = await supabase.from("domains").insert({ name: p.domain, hackathon_id }).select("id").single();
            if (domainErr) {
              errors.push(`Domain "${p.domain}": ${domainErr.message}`);
            } else {
              domainId = newDomain.id;
              domainCache[key] = newDomain.id;
            }
          }
        }

        // 2. Get or create team
        let teamId: string | null = null;
        if (p.team) {
          const key = p.team.toLowerCase();
          if (teamCache[key]) {
            teamId = teamCache[key];
          } else {
            const { data: newTeam, error: teamErr } = await supabase.from("teams").insert({ name: p.team, hackathon_id, domain_id: domainId }).select("id").single();
            if (teamErr) {
              errors.push(`Team "${p.team}": ${teamErr.message}`);
            } else {
              teamId = newTeam.id;
              teamCache[key] = newTeam.id;
            }
          }
        }

        // 3. Get or create user
        let userId: string;
        const existingUserId = userLookup[p.email.toLowerCase()];

        if (existingUserId) {
          userId = existingUserId;
        } else {
          const defaultPassword = "Hackathon@2025";
          const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
            email: p.email,
            password: defaultPassword,
            email_confirm: true,
            user_metadata: { full_name: p.name },
          });
          if (createErr) {
            errors.push(`User "${p.email}": ${createErr.message}`);
            continue;
          }
          userId = newUser.user.id;
          userLookup[p.email.toLowerCase()] = userId;

          // Assign student role
          await supabase.from("user_roles").upsert({ user_id: userId, role: "student", approved: true }, { onConflict: "user_id,role" });
        }

        // 4. Add to team
        if (teamId) {
          const { data: existingMember } = await supabase.from("team_members").select("id").eq("user_id", userId).eq("team_id", teamId).maybeSingle();
          if (!existingMember) {
            const { error: memberErr } = await supabase.from("team_members").insert({ user_id: userId, team_id: teamId });
            if (memberErr) {
              errors.push(`Team member "${p.email}": ${memberErr.message}`);
            }
          }
        }

        created++;
      } catch (err: any) {
        errors.push(`${p.email}: ${err.message}`);
      }
    }

    return new Response(JSON.stringify({ created, errors }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
