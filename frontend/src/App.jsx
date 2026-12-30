import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AppLayout from "./components/common/AppLayout";
import { useAuth } from "./context/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Docs from "./pages/Docs";
import Dashboard from "./pages/Dashboard";
import Generate from "./pages/Generate";
import ExploreStyles from "./pages/ExploreStyles";
import Gallery from "./pages/Gallery";
import ImageDetail from "./pages/ImageDetail";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUsage from "./pages/admin/AdminUsage";

function UserOnly() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Navigate to="/admin" replace /> : <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/docs" element={<Docs />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route element={<UserOnly />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create" element={<Generate />} />
          <Route path="/explore" element={<ExploreStyles />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/favorites" element={<Gallery favoritesOnly />} />
          <Route path="/gallery/:id" element={<ImageDetail />} />
        </Route>
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<ProtectedRoute admin><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute admin><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/usage" element={<ProtectedRoute admin><AdminUsage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}