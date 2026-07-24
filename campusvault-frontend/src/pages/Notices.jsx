import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getActiveNotices, createNotice, deleteNotice } from "../api/notices";
import Loader from "../components/Loader";

export default function Notices() {
  const { user } = useAuth();
  
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [form, setForm] = useState({ title: "", type: "notice", content: "", eventDate: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const isAdmin = user?.role === "university";
  const [showMobileForm, setShowMobileForm] = useState(false);

  // Fetch notices from backend
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getActiveNotices()
      .then(({ data }) => {
        if (!ignore) {
          setNotices(data?.data || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to fetch notices.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFile = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);

    // Preview if it is an image
    if (selectedFile.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("type", form.type);
      formData.append("content", form.content);
      if (form.type === "event" && form.eventDate) {
        formData.append("eventDate", form.eventDate);
      }
      if (file) {
        formData.append("file", file);
      }

      const { data } = await createNotice(formData);
      
      setNotices((prev) => [data.data, ...prev]);
      setForm({ title: "", type: "notice", content: "", eventDate: "" });
      setFile(null);
      setPreview("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish notice.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try {
      await deleteNotice(noticeId);
      setNotices((prev) => prev.filter((n) => n._id !== noticeId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete notice.");
    }
  };

  return (
    <div>
      {error && (
        <div className="p-3 mb-4 text-sm rounded-lg text-accent-pink-dark bg-accent-pink/10">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Notice board</h1>
          <p className="mt-1 text-sm text-ink/50">
            Official circulars, events, and campus updates.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowMobileForm((s) => !s)}
            className="lg:hidden px-5 py-2 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 self-start"
          >
            {showMobileForm ? "Hide Form" : "Post a notice"}
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 w-fit mb-4">
            <img src="/logo-vector.png" alt="CampusVault logo" className="w-5 h-5 rounded-full" />
            Campus updates
          </div>

          <div className="space-y-4">
            {loading ? (
              <Loader />
            ) : notices.length === 0 ? (
              <div className="p-8 text-center bg-white border border-gray-100 shadow-sm rounded-2xl text-ink/50">
                No active announcements or events on your campus.
              </div>
            ) : (
              notices.map((notice) => (
                <div key={notice._id} className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
                      {notice.type}
                    </span>
                    <span className="text-xs text-ink/40">
                      {new Date(notice.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{notice.title}</h3>
                  <p className="mt-2 text-sm text-ink/60">{notice.content}</p>

                  {notice.type === "event" && notice.eventDate && (
                    <p className="mt-3 text-xs font-semibold text-brand-600">
                      📅 Event Date: {new Date(notice.eventDate).toLocaleDateString(undefined, {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  )}

                  {notice.attachmentUrl && (
                    <div className="mt-4">
                      <a
                        href={notice.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                      >
                        View Attachment 📎
                      </a>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                    <p className="text-[11px] text-ink/40">
                      Posted by: {notice.postedBy?.name || "Campus Admin"}
                    </p>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(notice._id)}
                        className="text-xs text-accent-pink-dark hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {isAdmin ? (
          <div className={`${showMobileForm ? "block" : "hidden lg:block"} p-6 bg-white border border-gray-100 shadow-sm rounded-2xl h-fit`}>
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
                  placeholder="e.g. End Semester Exam Schedule Out"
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
                  <option value="notice">Notice / Announcement</option>
                  <option value="event">Event</option>
                </select>
              </div>

              {form.type === "event" && (
                <div>
                  <label className="block mb-1 text-sm font-medium text-ink/70">Event Date</label>
                  <input
                    name="eventDate"
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>
              )}

              <div>
                <label className="block mb-1 text-sm font-medium text-ink/70">Message Content</label>
                <textarea
                  name="content"
                  required
                  rows="4"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Write the detailed message here..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-ink/70">Attachment (PDF or Image)</label>
                <input
                  type="file"
                  onChange={handleFile}
                  className="w-full text-sm text-ink/60 file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-600"
                />
                {preview ? (
                  <img src={preview} alt="Preview" className="h-28 w-full mt-3 rounded-xl object-cover" />
                ) : null}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
              >
                {submitting ? "Publishing notice..." : "Publish notice"}
              </button>
            </form>
          </div>
        ) : (
          <div className="p-6 bg-brand-50 border border-brand-100 rounded-2xl">
            <h2 className="text-lg font-display font-semibold text-brand-700">Students follow official updates here</h2>
            <p className="mt-2 text-sm text-brand-700/80">
              College administrators publish announcements, syllabi releases, event invites, and official circulars directly to this board.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
