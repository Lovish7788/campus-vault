import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getApprovedResources, getPendingResources } from "../api/resources";
import StatCard from "../components/StatCard";
import ResourceCard from "../components/ResourceCard";
import Loader from "../components/Loader";

const RECENT_NOTICES = [
  {
    title: "Library extended hours for exams",
    type: "Announcement",
    body: "The central library stays open till 11:30 PM this week.",
  },
  {
    title: "Sports fest registration opens",
    type: "Event",
    body: "Register before Friday evening for the campus athletics meet.",
  },
];

function StudentDashboard({ user }) {
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getApprovedResources()
      .then(({ data }) => !ignore && setRecent((data?.data || []).slice(0, 3)))
      .catch(() => !ignore && setRecent([]))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-display font-bold">
        Welcome back, {user?.name?.split(" ")[0] || "there"}
      </h1>
      <p className="mt-1 text-sm text-ink/50">
        Here's what's new on your campus.
      </p>

      <div className="grid grid-cols-2 gap-4 mt-6 md:grid-cols-4">
        <StatCard label="CampusCoins" value={user?.coins ?? 0} accent />
        <StatCard label="Resources on campus" value={loading ? "–" : recent.length >= 3 ? "3+" : recent.length} />
      </div>

      <div className="flex gap-3 mt-8">
        <Link
          to="/app/upload"
          className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
        >
          Upload a resource
        </Link>
        <Link
          to="/app/browse"
          className="px-5 py-2.5 text-sm font-semibold border rounded-full border-ink/15 hover:bg-gray-50"
        >
          Browse resources
        </Link>
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold">Recently added on your campus</h2>
          <Link to="/app/browse" className="text-sm font-medium text-brand-600">
            View all
          </Link>
        </div>
        {loading ? (
          <Loader />
        ) : recent.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">
            Nothing here yet — be the first to upload a resource.
          </p>
        ) : (
          <div className="grid gap-5 mt-4 md:grid-cols-3">
            {recent.map((r) => (
              <ResourceCard key={r._id} resource={r} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-10 p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold">Latest campus notices</h2>
          <Link to="/app/notices" className="text-sm font-medium text-brand-600">
            View board
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {RECENT_NOTICES.map((notice) => (
            <div key={notice.title} className="p-3 rounded-xl bg-brand-50">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                  {notice.type}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold">{notice.title}</p>
              <p className="mt-1 text-sm text-ink/60">{notice.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ user }) {
  const [pendingCount, setPendingCount] = useState(null);

  useEffect(() => {
    let ignore = false;
    getPendingResources()
      .then(({ data }) => !ignore && setPendingCount(data?.count ?? (data?.data || []).length))
      .catch(() => !ignore && setPendingCount(0));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-display font-bold">
        Welcome back, {user?.name?.split(" ")[0] || "admin"}
      </h1>
      <p className="mt-1 text-sm text-ink/50">
        Here's what needs your attention.
      </p>

      <div className="grid grid-cols-2 gap-4 mt-6 md:grid-cols-4">
        <StatCard
          label="Pending resources"
          value={pendingCount === null ? "–" : pendingCount}
          accent
        />
      </div>

      <Link
        to="/app/moderation"
        className="inline-block px-5 py-2.5 mt-8 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
      >
        Go to moderation queue
      </Link>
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
