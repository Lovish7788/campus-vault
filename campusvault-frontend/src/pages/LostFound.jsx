import React, { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { getActiveReports, createReport, updateReportStatus } from "../api/lostfound";

const CATEGORIES = [
  { value: "electronics", label: "Electronics" },
  { value: "documents", label: "Documents" },
  { value: "keys", label: "Keys" },
  { value: "wallets", label: "Wallets / Bags" },
  { value: "clothing", label: "Clothing" },
  { value: "other", label: "Other" },
];

export default function LostFound() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "lost", // on backend it's 'type', not 'status' (type: 'lost' | 'found')
    category: "other",
    location: "",
  });
  
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  // Fetch reports on filter change or page load
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getActiveReports({
      type: filter === "all" ? undefined : filter,
    })
      .then(({ data }) => {
        if (!ignore) setItems(data?.data || []);
      })
      .catch((err) => {
        if (!ignore) setError(err.response?.data?.message || "Failed to load lost & found reports.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filter]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("type", form.type);
      formData.append("category", form.category);
      formData.append("location", form.location);
      if (file) {
        formData.append("file", file); // Key must be 'file' matching Multer config
      }

      const { data } = await createReport(formData);
      
      setItems((prev) => [data.data, ...prev]);
      setForm({ title: "", description: "", type: "lost", category: "other", location: "" });
      setFile(null);
      setPreview("");
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit lost & found report.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (reportId) => {
    if (!window.confirm("Mark this item as resolved? It will be removed from the active board.")) return;
    try {
      await updateReportStatus(reportId, "resolved");
      setItems((prev) => prev.filter((item) => item._id !== reportId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resolve report.");
    }
  };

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

      {error && (
        <div className="p-3 mt-4 text-sm rounded-lg text-accent-pink-dark bg-accent-pink/10">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 mt-5 space-y-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <div className="flex gap-2">
            {["lost", "found"].map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setForm({ ...form, type: t })}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full capitalize ${
                  form.type === t ? "bg-brand-500 text-white" : "border border-gray-200 text-ink/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Item name</label>
              <input
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Black Leather Wallet"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Location</label>
              <input
                name="location"
                required
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Canteen area or Library Room 4"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">Attach Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="w-full text-sm text-ink/60 file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-600"
              />
            </div>
          </div>

          {preview && (
            <img src={preview} alt="Preview" className="h-28 w-28 object-cover rounded-xl mt-2" />
          )}

          <div>
            <label className="block mb-1 text-sm font-medium text-ink/70">Identifying Details / Description</label>
            <textarea
              name="description"
              required
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. Has red stitching and contains an ID card"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? "Reporting item..." : "Submit report"}
          </button>
        </form>
      )}

      <div className="flex gap-2 mt-6">
        {["all", "lost", "found"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-sm font-semibold rounded-full capitalize ${
              filter === f ? "bg-brand-500 text-white" : "border border-gray-200 text-ink/60"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader />
        ) : items.length === 0 ? (
          <EmptyState title="Nothing reported yet" body="Items reported by students on your campus will show up here." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item) => {
              const isReporter = item.reportedBy?._id === user?._id || item.reportedBy === user?._id;
              const isUniAdmin = user?.role === "university";
              
              return (
                <div key={item._id} className="overflow-hidden bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col justify-between">
                  {item.itemImage && (
                    <img src={item.itemImage} alt={item.title} className="object-cover w-full h-40" />
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            item.type === "lost" ? "bg-accent-pink/10 text-accent-pink-dark" : "bg-brand-50 text-brand-600"
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-xs text-ink/40">
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                      <p className="mt-1 text-xs font-medium text-brand-600">📍 {item.location}</p>
                      {item.description && (
                        <p className="mt-2 text-sm text-ink/60 leading-relaxed">{item.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-5 pt-3 border-t border-gray-50">
                      <p className="text-[10px] text-ink/40">
                        Reporter: {item.reportedBy?.name || "Student"}
                      </p>
                      {(isReporter || isUniAdmin) && (
                        <button
                          onClick={() => handleResolve(item._id)}
                          className="text-xs font-semibold text-brand-600 hover:underline"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

