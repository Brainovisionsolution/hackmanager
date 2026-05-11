import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function RoleRedirect() {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  switch (role) {
    case "admin":
      return <Navigate to="/admin" replace />;
    case "jury":
      return <Navigate to="/jury" replace />;
    case "student":
      return <Navigate to="/student" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}
