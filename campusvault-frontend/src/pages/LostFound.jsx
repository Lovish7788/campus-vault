import React, { useState } from "react";
import EmptyState from "../components/EmptyState";

// The backend has no Lost & Found model or routes yet. This page is a
// UI-ready shell using local state -- swap for real API calls once
// GET/POST /api/lost-found exist.

export default function LostFound() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "lost",
    location: "",
    contact: "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setItems((prev) => [{ ...form, _id: `local-${Date.now()}` }, ...prev]);
    setForm({ title: "", description: "", status: "lost", location: "", contact: "" });
    setShowForm(false);
  };

  const visible = items.filter((i) => filter === "all" || i.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Lost & found</h1>
          <p className="mt-1 text-sm text-ink/50">
            Report a lost item or check what's been found on campus.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
        >
          {showForm ? "Cancel" : "Report an item"}
        </button>
      </div>

      <div className="p-3 mt-4 text-sm rounded-xl bg-accent-pink/10 text-accent-pink-dark">
        This page is UI-ready but the backend doesn't have Lost &amp; Found
        routes yet, so reports below only live in this browser tab.
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 mt-5 space-y-3 bg-white border border-gray-100 rounded-2xl">
          <div className="flex gap-2">
            {["lost", "found"].map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setForm({ ...form, status: s })}
                className={`px-4 py-1.5 text-sm rounded-full capitalize ${
                  form.status === s ? "bg-brand-500 text-white" : "border border-gray-200 text-ink/60"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Blue water bottle"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <input
            name="location"
            required
            value={form.location}
            onChange={handleChange}
            placeholder="Where was it lost/found?"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <textarea
            name="description"
            rows={2}
            value={form.description}
            onChange={handleChange}
            placeholder="Any identifying details"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <input
            name="contact"
            required
            value={form.contact}
            onChange={handleChange}
            placeholder="How should someone reach you?"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
          >
            Post
          </button>
        </form>
      )}

      <div className="flex gap-2 mt-6">
        {["all", "lost", "found"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-sm rounded-full capitalize ${
              filter === f ? "bg-brand-500 text-white" : "border border-gray-200 text-ink/60"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {visible.length === 0 ? (
          <EmptyState title="Nothing reported yet" body="Items reported by students on your campus will show up here." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((item) => (
              <div key={item._id} className="p-4 bg-white border border-gray-100 rounded-xl">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-mono capitalize ${
                    item.status === "lost" ? "bg-accent-pink/10 text-accent-pink-dark" : "bg-brand-50 text-brand-600"
                  }`}
                >
                  {item.status}
                </span>
                <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-xs text-ink/50">{item.location}</p>
                {item.description && (
                  <p className="mt-2 text-sm text-ink/60">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
