import React, { useEffect, useState } from "react";
import { getPendingResources, moderateResource } from "../api/resources";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

export default function AdminModeration() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  const load = () => {
    setLoading(true);
    setError("");
    getPendingResources()
      .then(({ data }) => setItems(data?.data || []))
      .catch((err) => setError(err.response?.data?.message || "Couldn't load pending resources."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleModerate = async (id, status) => {
    setActingId(id);
    try {
      await moderateResource(id, status);
      setItems((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.warn("Moderation failed:", err.response?.data?.message || err.message);
    } finally {
      setActingId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-bold">Moderation queue</h1>
      <p className="mt-1 text-sm text-ink/50">
        Student uploads wait here until you approve or reject them.
      </p>

      <div className="mt-6">
        {loading ? (
          <Loader />
        ) : error ? (
          <p className="py-8 text-sm text-center text-ink/50">{error}</p>
        ) : items.length === 0 ? (
          <EmptyState title="Nothing pending" body="New student uploads will show up here for review." />
        ) : (
          <div className="space-y-3">
            {items.map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl"
              >
                <div>
                  <p className="font-mono text-[11px] text-brand-600">
                    {r.course} · {r.department} · Sem {r.semester} · {r.type}
                  </p>
                  <h3 className="text-sm font-semibold">{r.title}</h3>
                  <p className="text-xs text-ink/50">
                    Uploaded by {r.uploader?.name || "a student"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    disabled={actingId === r._id}
                    onClick={() => handleModerate(r._id, "rejected")}
                    className="px-4 py-1.5 text-sm font-medium border rounded-full border-ink/15 text-ink/70 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    disabled={actingId === r._id}
                    onClick={() => handleModerate(r._id, "approved")}
                    className="px-4 py-1.5 text-sm font-medium text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50"
                  >
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
