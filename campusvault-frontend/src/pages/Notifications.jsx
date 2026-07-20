import React, { useState } from "react";
import EmptyState from "../components/EmptyState";

// The backend has no notifications model or routes yet. This page is a
// UI-ready shell using local state so the layout/interactions are proven
// out -- swap the state below for real API calls once
// GET/PATCH /api/notifications exist.
const SAMPLE = [];

export default function Notifications() {
  const [items, setItems] = useState(SAMPLE);

  const handleRead = (id) =>
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));

  const handleReadAll = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-ink/50">
            {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleReadAll} className="text-sm font-medium text-brand-600">
            Mark all as read
          </button>
        )}
      </div>

      <div className="p-3 mt-4 text-sm rounded-xl bg-accent-pink/10 text-accent-pink-dark">
        This page is UI-ready but the backend doesn't have a notifications
        model or routes yet.
      </div>

      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState title="No notifications yet" body="Updates on your uploads, sales, and campus notices will show up here once this is wired to the backend." />
        ) : (
          <ul className="divide-y divide-gray-100 bg-white border border-gray-100 rounded-2xl overflow-hidden">
            {items.map((n) => (
              <li
                key={n._id}
                onClick={() => !n.read && handleRead(n._id)}
                className={`flex items-start gap-3 px-5 py-4 cursor-pointer ${
                  n.read ? "" : "bg-brand-50/50"
                }`}
              >
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                    n.read ? "bg-transparent" : "bg-brand-500"
                  }`}
                />
                <div>
                  <p className="text-sm font-medium">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-sm text-ink/50">{n.body}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
