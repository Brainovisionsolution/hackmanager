export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      domains: {
        Row: {
          created_at: string
          description: string | null
          hackathon_id: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          hackathon_id: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hackathon_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "domains_hackathon_id_fkey"
            columns: ["hackathon_id"]
            isOneToOne: false
            referencedRelation: "hackathons"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluations: {
        Row: {
          created_at: string
          feasibility_score: number
          feedback: string | null
          id: string
          innovation_score: number
          jury_user_id: string
          phase_id: string
          presentation_score: number
          submission_id: string
          technical_score: number
          total_score: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          feasibility_score?: number
          feedback?: string | null
          id?: string
          innovation_score?: number
          jury_user_id: string
          phase_id: string
          presentation_score?: number
          submission_id: string
          technical_score?: number
          total_score?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          feasibility_score?: number
          feedback?: string | null
          id?: string
          innovation_score?: number
          jury_user_id?: string
          phase_id?: string
          presentation_score?: number
          submission_id?: string
          technical_score?: number
          total_score?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluations_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluations_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      hackathon_join_requests: {
        Row: {
          created_at: string
          hackathon_id: string
          id: string
          rejection_reason: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hackathon_id: string
          id?: string
          rejection_reason?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hackathon_id?: string
          id?: string
          rejection_reason?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hackathon_join_requests_hackathon_id_fkey"
            columns: ["hackathon_id"]
            isOneToOne: false
            referencedRelation: "hackathons"
            referencedColumns: ["id"]
          },
        ]
      }
      hackathons: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          feedback_visible: boolean
          id: string
          instructions: string | null
          is_active: boolean
          leaderboard_published: boolean
          marks_visible: boolean
          max_team_size: number
          name: string
          phase_scores_visible: boolean
          registration_deadline: string | null
          results_locked: boolean
          start_date: string | null
          timer_enabled: boolean
          updated_at: string
          winner_count: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          feedback_visible?: boolean
          id?: string
          instructions?: string | null
          is_active?: boolean
          leaderboard_published?: boolean
          marks_visible?: boolean
          max_team_size?: number
          name: string
          phase_scores_visible?: boolean
          registration_deadline?: string | null
          results_locked?: boolean
          start_date?: string | null
          timer_enabled?: boolean
          updated_at?: string
          winner_count?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          feedback_visible?: boolean
          id?: string
          instructions?: string | null
          is_active?: boolean
          leaderboard_published?: boolean
          marks_visible?: boolean
          max_team_size?: number
          name?: string
          phase_scores_visible?: boolean
          registration_deadline?: string | null
          results_locked?: boolean
          start_date?: string | null
          timer_enabled?: boolean
          updated_at?: string
          winner_count?: number
        }
        Relationships: []
      }
      jury_assignments: {
        Row: {
          created_at: string
          domain_id: string
          hackathon_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          domain_id: string
          hackathon_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          domain_id?: string
          hackathon_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jury_assignments_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jury_assignments_hackathon_id_fkey"
            columns: ["hackathon_id"]
            isOneToOne: false
            referencedRelation: "hackathons"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      phase_tasks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_required: boolean
          phase_id: string
          sort_order: number
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          phase_id: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          phase_id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "phase_tasks_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
        ]
      }
      phases: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          hackathon_id: string
          id: string
          is_active: boolean
          max_marks: number
          name: string
          sort_order: number
          start_date: string | null
          timer_enabled: boolean
        }
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          hackathon_id: string
          id?: string
          is_active?: boolean
          max_marks?: number
          name: string
          sort_order?: number
          start_date?: string | null
          timer_enabled?: boolean
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          hackathon_id?: string
          id?: string
          is_active?: boolean
          max_marks?: number
          name?: string
          sort_order?: number
          start_date?: string | null
          timer_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "phases_hackathon_id_fkey"
            columns: ["hackathon_id"]
            isOneToOne: false
            referencedRelation: "hackathons"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          created_at: string
          demo_video_link: string | null
          github_link: string | null
          id: string
          idea_description: string | null
          phase_id: string
          ppt_file_url: string | null
          problem_statement: string | null
          status: string
          submitted_at: string | null
          team_id: string
          tech_stack: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          demo_video_link?: string | null
          github_link?: string | null
          id?: string
          idea_description?: string | null
          phase_id: string
          ppt_file_url?: string | null
          problem_statement?: string | null
          status?: string
          submitted_at?: string | null
          team_id: string
          tech_stack?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          demo_video_link?: string | null
          github_link?: string | null
          id?: string
          idea_description?: string | null
          phase_id?: string
          ppt_file_url?: string | null
          problem_statement?: string | null
          status?: string
          submitted_at?: string | null
          team_id?: string
          tech_stack?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      task_submissions: {
        Row: {
          created_at: string
          file_url: string | null
          id: string
          submitted_at: string | null
          task_id: string
          team_id: string
        }
        Insert: {
          created_at?: string
          file_url?: string | null
          id?: string
          submitted_at?: string | null
          task_id: string
          team_id: string
        }
        Update: {
          created_at?: string
          file_url?: string | null
          id?: string
          submitted_at?: string | null
          task_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "phase_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_invites: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          is_active: boolean
          team_id: string
          token: string
        }
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          is_active?: boolean
          team_id: string
          token?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          team_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          college_name: string | null
          department: string | null
          id: string
          is_leader: boolean
          joined_at: string
          phone: string | null
          team_id: string
          user_id: string
        }
        Insert: {
          college_name?: string | null
          department?: string | null
          id?: string
          is_leader?: boolean
          joined_at?: string
          phone?: string | null
          team_id: string
          user_id: string
        }
        Update: {
          college_name?: string | null
          department?: string | null
          id?: string
          is_leader?: boolean
          joined_at?: string
          phone?: string | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          created_by: string | null
          domain_id: string | null
          hackathon_id: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          domain_id?: string | null
          hackathon_id: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          domain_id?: string | null
          hackathon_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_hackathon_id_fkey"
            columns: ["hackathon_id"]
            isOneToOne: false
            referencedRelation: "hackathons"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          approved: boolean
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          approved?: boolean
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          approved?: boolean
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_jury_for_domain: {
        Args: { _domain_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "jury" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "jury", "student"],
    },
  },
} as const
