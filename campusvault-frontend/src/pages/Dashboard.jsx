import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApprovedResources } from "../api/resources";
import { getAdminAnalytics, getStudentAnalytics } from "../api/dashboard";
import { getActiveNotices } from "../api/notices";
import StatCard from "../components/StatCard";
import ResourceCard from "../components/ResourceCard";
import Loader from "../components/Loader";

function StudentDashboard({ user }) {
  const [recent, setRecent] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [stats, setStats] = useState({
    coins: 0,
    totalUploads: 0,
    activeListings: 0,
    totalDownloadsReceived: 0,
    totalPurchases: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    
    getStudentAnalytics()
      .then(({ data }) => {
        if (!ignore) {
          setStats(data?.data || {});
        }
      })
      .catch((err) => {
        console.warn("Failed to load student analytics", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    getApprovedResources()
      .then(({ data }) => {
        if (!ignore) setRecent((data?.data || []).slice(0, 3));
      })
      .catch(() => !ignore && setRecent([]))
      .finally(() => !ignore && setRecentLoading(false));

    getActiveNotices()
      .then(({ data }) => {
        if (!ignore) setNotices((data?.data || []).slice(0, 3));
      })
      .catch(() => !ignore && setNotices([]))
      .finally(() => !ignore && setNoticesLoading(false));

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <Loader />;

  const progressPercent = Math.min(100, ((stats.totalUploads ?? 0) / 10) * 100);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Welcome & Affiliation Card */}
      <div className="relative p-6 bg-gradient-to-r from-brand-50 to-indigo-50/30 border border-brand-100/50 rounded-3xl overflow-hidden shadow-xs">
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-5xl opacity-15 pointer-events-none select-none hidden sm:block">🎒</div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight">
          Welcome back, {user?.name?.split(" ")[0] || "there"}!
        </h1>
        <p className="mt-2 text-sm text-ink/60 leading-relaxed max-w-xl">
          Track your course notes, manage peer listings on the campus marketplace, and view official announcements.
        </p>
      </div>

      {/* Grid: 4 Stat Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="VaultCoins Balance" value={stats.coins ?? 0} accent />
        <StatCard label="My Contributions" value={stats.totalUploads ?? 0} />
        <StatCard label="Downloads Earned" value={stats.totalDownloadsReceived ?? 0} />
        <StatCard label="Active Items listed" value={stats.activeListings ?? 0} />
      </div>

      {/* Main Grid: 2/3 Content & 1/3 Sidebar */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left 2/3: Recent notes & Contributions */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Recent Notes Feed */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold">Recently added on your campus</h2>
              <Link to="/app/browse" className="text-xs font-semibold text-brand-600 hover:underline">
                View all →
              </Link>
            </div>
            
            {recentLoading ? (
              <Loader />
            ) : recent.length === 0 ? (
              <div className="p-8 border border-dashed border-gray-200 rounded-3xl text-center">
                <p className="text-sm text-ink/40">No study resources uploaded yet on your campus.</p>
                <Link to="/app/upload" className="inline-block mt-3 text-xs font-bold text-brand-600 hover:underline">
                  Be the first to upload notes
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                {recent.map((r) => (
                  <ResourceCard key={r._id} resource={r} />
                ))}
              </div>
            )}
          </div>

          {/* Gamification progress */}
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs space-y-4">
            <div className="flex justify-between items-baseline">
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-ink/60">Contributor Level Progress</h3>
              <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">Level 1</span>
            </div>
            <div>
              <div className="flex justify-between text-xs text-ink/50 mb-1.5 font-medium">
                <span>{stats.totalUploads ?? 0} / 10 uploads completed</span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-500 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-ink/40 leading-relaxed pt-1">
              Upload 10 high-quality files to automatically level up to a **Silver Contributor** and receive a 100 VaultCoins bonus!
            </p>
          </div>
        </div>

        {/* Right 1/3: Notices & Quick Actions */}
        <div className="space-y-6">
          
          {/* Quick Actions Card */}
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs space-y-4">
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-ink/60 border-b border-gray-50 pb-2">Quick Actions</h3>
            <div className="grid gap-2">
              <Link 
                to="/app/upload" 
                className="w-full p-3 rounded-2xl bg-gray-50 hover:bg-gray-100/70 border border-gray-100 flex items-center justify-between text-xs font-semibold text-ink transition duration-150"
              >
                <span className="flex items-center gap-2">📄 Upload lecture notes</span>
                <span className="text-ink/40">→</span>
              </Link>
              <Link 
                to="/app/marketplace" 
                className="w-full p-3 rounded-2xl bg-gray-50 hover:bg-gray-100/70 border border-gray-100 flex items-center justify-between text-xs font-semibold text-ink transition duration-150"
              >
                <span className="flex items-center gap-2">🛒 Sell campus gear</span>
                <span className="text-ink/40">→</span>
              </Link>
              <Link 
                to="/app/notices" 
                className="w-full p-3 rounded-2xl bg-gray-50 hover:bg-gray-100/70 border border-gray-100 flex items-center justify-between text-xs font-semibold text-ink transition duration-150"
              >
                <span className="flex items-center gap-2">📢 View bulletin board</span>
                <span className="text-ink/40">→</span>
              </Link>
            </div>
          </div>

          {/* Announcements Card */}
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2">
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-ink/60">Campus Announcements</h3>
              <Link to="/app/notices" className="text-[10px] font-bold text-brand-600 uppercase tracking-wider hover:underline">All</Link>
            </div>

            {noticesLoading ? (
              <Loader />
            ) : notices.length === 0 ? (
              <p className="text-xs text-ink/40 text-center py-6 leading-relaxed">
                No active announcements on your bulletin board today.
              </p>
            ) : (
              <div className="space-y-3">
                {notices.map((n) => (
                  <div key={n._id} className="p-3 bg-gray-50 border border-gray-100 rounded-2xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-brand-500 bg-brand-50 px-1.5 py-0.5 rounded-full">
                        {n.type === "event" ? "📅 Event" : "📢 Notice"}
                      </span>
                      <span className="text-[9px] text-ink/40 font-medium">
                        {new Date(n.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-ink truncate mt-1 leading-tight">{n.title}</p>
                    <p className="text-[10px] text-ink/50 line-clamp-2 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function AdminDashboard({ user }) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalResources: 0,
    pendingResources: 0,
    approvedResources: 0,
    totalListings: 0,
    topDownloaded: [],
    categories: { note: 0, paper: 0, syllabus: 0, recorded_lecture: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getAdminAnalytics()
      .then(({ data }) => {
        if (!ignore) setStats(data?.data || {});
      })
      .catch((err) => console.warn("Failed to load admin analytics", err))
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Welcome & Affiliation Card */}
      <div className="relative p-6 bg-gradient-to-r from-ink to-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xs text-white">
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-5xl opacity-10 pointer-events-none select-none hidden sm:block">🏛️</div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight">
          Welcome back, {user?.name?.split(" ")[0] || "admin"}!
        </h1>
        <p className="mt-2 text-sm text-white/60 leading-relaxed max-w-xl">
          Overview panel for **{user?.university?.name || "your university"}**. Track student uploads, approve notes, and view study materials usage.
        </p>
      </div>

      {/* Grid: 4 Stat Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Pending Moderation" value={stats.pendingResources ?? 0} accent />
        <StatCard label="Total Students" value={stats.totalStudents ?? 0} />
        <StatCard label="Academic Files" value={stats.totalResources ?? 0} />
        <StatCard label="Active Trade Listings" value={stats.totalListings ?? 0} />
      </div>

      {/* Admin Actions Bar */}
      <div className="flex flex-wrap gap-3">
        <Link
          to="/app/moderation"
          className="px-6 py-2.5 text-xs font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 transition shadow-md shadow-brand-500/10"
        >
          Go to Moderation Queue ({stats.pendingResources ?? 0})
        </Link>
        <Link
          to="/app/notices"
          className="px-6 py-2.5 text-xs font-semibold border rounded-full border-ink/15 hover:bg-gray-50 transition"
        >
          📢 Post Campus Announcement
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Categories Breakdown */}
        <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs">
          <h3 className="text-sm font-bold font-display uppercase tracking-wider text-ink/60 border-b border-gray-50 pb-2">Resource Categories Breakout</h3>
          <p className="text-[11px] text-ink/40 mt-1 mb-5">Distribution of approved files on campus</p>
          <div className="space-y-4">
            {[
              { label: "Lecture Notes", val: stats.categories?.note || 0, color: "bg-brand-500" },
              { label: "Past Exams & Papers", val: stats.categories?.paper || 0, color: "bg-blue-500" },
              { label: "Recorded Lectures", val: stats.categories?.recorded_lecture || 0, color: "bg-indigo-500" },
              { label: "Syllabus Guides", val: stats.categories?.syllabus || 0, color: "bg-accent-pink" },
            ].map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink/70">{cat.label}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{cat.val} files</span>
                  <div className="w-20 bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${cat.color} rounded-full`} 
                      style={{ width: `${Math.min(100, (cat.val / (stats.approvedResources || 1)) * 100)}%` }} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Downloaded Notes */}
        <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs">
          <h3 className="text-sm font-bold font-display uppercase tracking-wider text-ink/60 border-b border-gray-50 pb-2">Most Downloaded Notes</h3>
          <p className="text-[11px] text-ink/40 mt-1 mb-5">Top performing study materials by download count</p>
          {stats.topDownloaded && stats.topDownloaded.length > 0 ? (
            <div className="space-y-4">
              {stats.topDownloaded.map((res) => (
                <div key={res._id} className="flex items-center justify-between text-xs">
                  <div className="truncate pr-4">
                    <p className="font-semibold text-ink truncate">{res.title}</p>
                    <p className="text-[10px] text-ink/40 uppercase mt-0.5">{res.course} · {res.type}</p>
                  </div>
                  <span className="font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full text-[10px] shrink-0">
                    {res.downloadsCount} downloads
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-xs text-ink/40">No downloads recorded yet on campus.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  return user?.role === "university" ? (
    <AdminDashboard user={user} />
  ) : (
    <StudentDashboard user={user} />
  );
}
