import React, { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const INITIAL_NOTICES = [
  {
    id: 1,
    title: "Library extended hours for exams",
    type: "Announcement",
    date: "Today",
    body: "The central library will remain open till 11:30 PM till the end of the examination week.",
  },
  {
    id: 2,
    title: "Sports fest registration opens",
    type: "Event",
    date: "Tomorrow",
    body: "Register for the inter-department athletics meet before Friday evening.",
  },
  {
    id: 3,
    title: "Cafeteria maintenance notice",
    type: "Notice",
    date: "This week",
    body: "The cafeteria on the east wing will be closed for repairs on Wednesday.",
  },
];

export default function Notices() {
  const { user } = useAuth();
  const [notices, setNotices] = useState(INITIAL_NOTICES);
  const [form, setForm] = useState({ title: "", type: "Announcement", body: "" });

  const isAdmin = user?.role === "university";

  const sortedNotices = useMemo(() => {
    return [...notices].sort((a, b) => (a.id < b.id ? 1 : -1));
  }, [notices]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newNotice = {
      id: Date.now(),
      title: form.title,
      type: form.type,
      date: "Just now",
      body: form.body,
    };
    setNotices((prev) => [newNotice, ...prev]);
    setForm({ title: "", type: "Announcement", body: "" });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Notice board</h1>
            <p className="mt-1 text-sm text-ink/50">
              Official circulars, events, and campus updates.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">
            <img src="/logo-vector.png" alt="CampusVault logo" className="w-6 h-6 rounded-full" />
            Campus updates
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {sortedNotices.map((notice) => (
            <div key={notice.id} className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
                  {notice.type}
                </span>
                <span className="text-xs text-ink/40">{notice.date}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold">{notice.title}</h3>
              <p className="mt-2 text-sm text-ink/60">{notice.body}</p>
            </div>
          ))}
        </div>
      </div>

      {isAdmin ? (
        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <h2 className="text-lg font-display font-semibold">Post a new notice</h2>
          <p className="mt-1 text-sm text-ink/50">
            Share a flyer, update, or event with students instantly.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Title</label>
              <input
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Type</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="Announcement">Announcement</option>
                <option value="Event">Event</option>
                <option value="Notice">Notice</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Message</label>
              <textarea
                name="body"
                required
                rows="4"
                value={form.body}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
            >
              Publish notice
            </button>
          </form>
        </div>
      ) : (
        <div className="p-6 bg-brand-50 border border-brand-100 rounded-2xl">
          <h2 className="text-lg font-display font-semibold text-brand-700">Students can follow official updates here</h2>
          <p className="mt-2 text-sm text-brand-700/80">
            College admins can post and manage notices from this board.
          </p>
        </div>
      )}
    </div>
  );
}
