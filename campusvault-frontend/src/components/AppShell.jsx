import React from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isDemoMode } from "../api/demo";

const STUDENT_LINKS = [
  { to: "/app", label: "Dashboard", end: true },
  { to: "/app/browse", label: "Browse resources" },
  { to: "/app/upload", label: "Upload" },
  { to: "/app/lost-found", label: "Lost & found" },
  { to: "/app/wishlist", label: "Wishlist" },
  { to: "/app/notifications", label: "Notifications" },
  { to: "/app/marketplace", label: "Marketplace" },
  { to: "/app/notices", label: "Notice board" },
  { to: "/app/profile", label: "Profile" },
];

const ADMIN_LINKS = [
  { to: "/app", label: "Dashboard", end: true },
  { to: "/app/moderation", label: "Moderation queue" },
  { to: "/app/browse", label: "Browse resources" },
  { to: "/app/upload", label: "Upload official resource" },
  { to: "/app/marketplace", label: "Marketplace" },
  { to: "/app/notices", label: "Notice board" },
  { to: "/app/profile", label: "Profile" },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "university" ? ADMIN_LINKS : STUDENT_LINKS;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="flex flex-col justify-between w-56 px-4 py-6 bg-white border-r border-gray-100">
        <div>
          <NavLink to="/" className="flex items-center gap-2 px-2 mb-2 text-lg font-display font-bold">
            <img src="/logo-vector.png" alt="CampusVault logo" className="w-8 h-8 rounded-full" />
            <span>
              Campus<span className="text-brand-500">Vault</span>
            </span>
          </NavLink>
          {isDemoMode() && (
            <p className="px-2 mb-6 text-[11px] font-mono text-accent-pink-dark">
              ● demo mode — mock data
            </p>
          )}
          <nav className="space-y-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `block px-3 py-2 text-sm rounded-lg font-medium ${
                    isActive
                      ? "bg-brand-50 text-brand-600"
                      : "text-ink/60 hover:bg-gray-50"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="px-2">
          <p className="text-sm font-medium truncate">{user?.name}</p>
          <p className="text-xs capitalize text-ink/40">{user?.role}</p>
          <button
            onClick={handleLogout}
            className="mt-3 text-xs font-medium text-ink/50 hover:text-ink"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 px-8 py-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
