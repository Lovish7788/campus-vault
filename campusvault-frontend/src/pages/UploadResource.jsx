import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadResource } from "../api/resources";

export default function UploadResource() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    course: "",
    department: "",
    semester: "",
    type: "note",
    isFree: true,
    price: "",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type: inputType, checked } = e.target;
    setForm({ ...form, [name]: inputType === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (!file) {
        setError("Please attach a file.");
        setSubmitting(false);
        return;
      }
      const body = new FormData();
      body.append("title", form.title);
      body.append("description", form.description);
      body.append("type", form.type);
      body.append("course", form.course);
      body.append("department", form.department);
      body.append("semester", form.semester);
      body.append("price", form.isFree ? 0 : Number(form.price) || 0);
      body.append("file", file);
      const { data } = await uploadResource(body);
      navigate("/app/browse", {
        state: { justUploaded: data.message },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-display font-bold">Upload a resource</h1>
      <p className="mt-1 text-sm text-ink/50">
        Notes, past papers, or syllabi for students on your campus. Student
        uploads go to moderation before they're visible; admin uploads are
        published right away.
      </p>

      {error && (
        <div className="p-3 mt-4 text-sm text-red-700 bg-red-50 rounded-xl">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="p-6 mt-6 space-y-4 bg-white border border-gray-100 rounded-2xl">
        <div>
          <label className="block mb-1 text-sm font-medium">Title</label>
          <input
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="Operating Systems — Unit 1-5 Notes"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 text-sm font-medium">Course</label>
            <input
              name="course"
              required
              value={form.course}
              onChange={handleChange}
              placeholder="B.Tech CSE"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Department</label>
            <input
              name="department"
              required
              value={form.department}
              onChange={handleChange}
              placeholder="Computer Science"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 text-sm font-medium">Semester</label>
            <input
              name="semester"
              type="number"
              min="1"
              max="12"
              required
              value={form.semester}
              onChange={handleChange}
              placeholder="4"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="note">Notes</option>
              <option value="paper">Previous year paper</option>
              <option value="syllabus">Syllabus</option>
              <option value="recorded_lecture">Recorded lecture</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="isFree"
            type="checkbox"
            name="isFree"
            checked={form.isFree}
            onChange={handleChange}
            className="w-4 h-4"
          />
          <label htmlFor="isFree" className="text-sm font-medium">
            Share for free
          </label>
        </div>

        {!form.isFree && (
          <div>
            <label className="block mb-1 text-sm font-medium">Price (₹)</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
        )}

        <div>
          <label className="block mb-1 text-sm font-medium">Description</label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="What's covered, edition, etc."
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium">File</label>
          <input
            type="file"
            required
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.mp4,.zip"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full text-sm"
          />
          <p className="mt-1 text-xs text-ink/40">PDF, DOC, image, video, or zip — up to 50MB.</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting ? "Uploading..." : "Upload resource"}
        </button>
      </form>
    </div>
  );
}
