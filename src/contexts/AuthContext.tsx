import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { fetchApi } from "@/integrations/api";

type AppRole = "admin" | "jury" | "student";

interface User {
  id: string;
  email: string;
  role: AppRole;
  full_name: string;
}

interface AuthContextType {
  user: User | null;
  session: { access_token: string } | null;
  role: AppRole | null;
  roleApproved: boolean;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role: AppRole) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<{ access_token: string } | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [roleApproved, setRoleApproved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("access_token");
      if (token) {
        try {
          const userData = await fetchApi("/auth/me");
          setSession({ access_token: token });
          setUser(userData);
          setRole(userData.role);
          setRoleApproved(true); // For simplicity
        } catch (e) {
          console.error("Failed to authenticate token", e);
          localStorage.removeItem("access_token");
        }
      }
      setLoading(false);
    };

    checkUser();
    // No more websocket auth subscription
  }, []);

  const signUp = async (email: string, password: string, fullName: string, requestedRole: AppRole) => {
    try {
      const { token, user: newUser } = await fetchApi("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, full_name: fullName, role: requestedRole }),
      });
      localStorage.setItem("access_token", token);
      setSession({ access_token: token });
      setUser(newUser);
      setRole(newUser.role);
      setRoleApproved(requestedRole === "student");
      return { error: null };
    } catch (e: any) {
      return { error: e };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { token, user: authUser } = await fetchApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("access_token", token);
      setSession({ access_token: token });
      setUser(authUser);
      setRole(authUser.role);
      setRoleApproved(true);
      return { error: null };
    } catch (e: any) {
      return { error: e };
    }
  };

  const signOut = async () => {
    localStorage.removeItem("access_token");
    setUser(null);
    setSession(null);
    setRole(null);
    setRoleApproved(false);
  };

  return (
    <AuthContext.Provider value={{ user, session, role, roleApproved, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
