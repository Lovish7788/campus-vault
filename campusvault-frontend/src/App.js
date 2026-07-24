import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/Browse";
import ResourceDetail from "./pages/ResourceDetail";
import UploadResource from "./pages/UploadResource";
import LostFound from "./pages/LostFound";
import Wishlist from "./pages/Wishlist";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import AdminModeration from "./pages/AdminModeration";
import Marketplace from "./pages/Marketplace";
import Notices from "./pages/Notices";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student app (protected) */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="browse" element={<Browse />} />
            <Route path="resources/:id" element={<ResourceDetail />} />
            <Route path="upload" element={<UploadResource />} />
            <Route path="lost-found" element={<LostFound />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="marketplace" element={<Marketplace />} />
            <Route path="marketplace/new" element={<Marketplace />} />
            <Route path="notices" element={<Notices />} />
            <Route path="profile" element={<Profile />} />
            <Route
              path="moderation"
              element={
                <ProtectedRoute allowedRoles={["university"]}>
                  <AdminModeration />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
