
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();

  const {
    user,
    isAuthenticated,
    isInitialized,
  } = useSelector((state) => state.auth);

  // Wait until the initial authentication check finishes.
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3EDE3]">
        <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  // Redirect unauthenticated users.
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Check user permissions.
  if (
    allowedRoles &&
    !allowedRoles.some((role) => user.roles?.includes(role))
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
