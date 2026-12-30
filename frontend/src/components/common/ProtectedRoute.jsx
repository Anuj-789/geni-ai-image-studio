import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "./Loader";

export default function ProtectedRoute({ children, admin = false }) {
  const { token, user, loading, isAdmin } = useAuth();
  const loc = useLocation();
  if (loading) return <Loader full />;
  if (!token || !user) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (admin && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}
