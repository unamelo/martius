import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

/**
 * ProtectedRoute component checks if the user is authenticated.
 */
export default function ProtectedRoute() {

  const { isAuthenticated, loading } = useAuth();

  // Show a loading indicator while checking authentication
  if (loading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
