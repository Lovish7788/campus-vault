import React, { useState } from "react";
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
  const { user, logout, syncProfile } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    syncProfile();
  }, [syncProfile]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const links = user?.role === "university" ? ADMIN_LINKS : STUDENT_LINKS;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <NavLink 
          to="/" 
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 px-2 mb-6 text-lg font-display font-bold"
        >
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
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 text-sm rounded-2xl font-medium transition-all duration-200 hover-scale ${
                  isActive
                    ? "bg-indigo-50/80 text-indigo-600 font-bold border border-indigo-100/50"
                    : "text-ink/60 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="px-2 pt-4 border-t border-gray-100">
        <p className="text-sm font-semibold truncate">{user?.name}</p>
        <p className="text-xs capitalize text-ink/40">{user?.role}</p>
        <button
          onClick={handleLogout}
          className="mt-3 text-xs font-semibold text-accent-pink-dark hover:underline transition"
        >
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 md:flex-row">
      {/* Mobile Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 md:hidden sticky top-0 z-30">
        <NavLink to="/app" className="flex items-center gap-2 text-base font-display font-bold">
          <img src="/logo-vector.png" alt="CampusVault logo" className="w-7 h-7 rounded-full" />
          <span>
            Campus<span className="text-brand-500">Vault</span>
          </span>
        </NavLink>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-ink/75 hover:text-ink focus:outline-none"
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            {mobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 p-6 bg-white border-r border-gray-100 transform transition-transform duration-300 md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {navContent}
      </aside>

      {/* Desktop Static Sidebar */}
      <aside className="hidden md:flex flex-col justify-between w-60 px-5 py-6 bg-white/70 backdrop-blur-md border-r border-slate-100 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8 overflow-x-hidden page-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
