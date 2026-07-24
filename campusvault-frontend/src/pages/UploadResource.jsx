import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadResource } from "../api/resources";
import { useAuth } from "../context/AuthContext";

export default function UploadResource() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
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
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (e) => {
    const { name, value, type: inputType, checked } = e.target;
    setForm({ ...form, [name]: inputType === "checkbox" ? checked : value });
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (!file) {
        setError("Please attach a study file.");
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
      if (data.updatedCoins !== undefined) {
        updateUser({ coins: data.updatedCoins });
      }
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
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-extrabold tracking-tight">
          Publish a study resource
        </h1>
        <p className="mt-2 text-sm text-ink/50 leading-relaxed max-w-xl">
          Share lecture notes, old exam papers, or syllabus guides. Student uploads go to the moderation queue; admin uploads are instantly published.
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm rounded-2xl text-accent-pink-dark bg-accent-pink/10 border border-accent-pink/20 animate-fade-in">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          
          {/* Left Columns - Form Details */}
          <div className="lg:col-span-2 space-y-5">
            <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs space-y-4">
              <h3 className="text-base font-semibold font-display border-b border-gray-50 pb-3">Resource Details</h3>
              
              <div>
                <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Title</label>
                <input
                  name="title"
                  required
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Operating Systems — Sem 4 Unit 1-5"
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Course / Degree</label>
                  <input
                    name="course"
                    required
                    value={form.course}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech CSE"
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Department</label>
                  <input
                    name="department"
                    required
                    value={form.department}
                    onChange={handleChange}
                    placeholder="e.g. Computer Science"
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Semester</label>
                  <input
                    name="semester"
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={form.semester}
                    onChange={handleChange}
                    placeholder="e.g. 4"
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Category Type</label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                  >
                    <option value="note">Notes</option>
                    <option value="paper">Previous Year Paper</option>
                    <option value="syllabus">Syllabus Guide</option>
                    <option value="recorded_lecture">Recorded Lecture</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Description (Optional)</label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Summarize what topics are covered, textbook references, edition, etc."
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200 resize-none"
                />
              </div>
            </div>

            {/* Pricing Mode Selection Cards */}
            <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs space-y-4">
              <h3 className="text-base font-semibold font-display border-b border-gray-50 pb-3">Pricing Options</h3>
              
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isFree: true, price: "" })}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${
                    form.isFree 
                      ? "border-brand-500 bg-brand-50/30 ring-2 ring-brand-500" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div>
                    <span className="font-semibold text-sm block">Free sharing</span>
                    <span className="text-xs text-ink/40 mt-1 block">Help classmates download instantly</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-brand-600 bg-brand-100 px-2 py-0.5 rounded-full mt-4 self-start">VaultCoins active</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, isFree: false })}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${
                    !form.isFree 
                      ? "border-brand-500 bg-brand-50/30 ring-2 ring-brand-500" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div>
                    <span className="font-semibold text-sm block">Paid unlock</span>
                    <span className="text-xs text-ink/40 mt-1 block">Set a custom price for buyers (Razorpay)</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-accent-pink-dark bg-accent-pink/10 px-2 py-0.5 rounded-full mt-4 self-start">INR payments</span>
                </button>
              </div>

              {!form.isFree && (
                <div className="pt-2 animate-fade-in">
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Set price (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink/40">₹</span>
                    <input
                      name="price"
                      type="number"
                      min="1"
                      required={!form.isFree}
                      value={form.price}
                      onChange={handleChange}
                      placeholder="49"
                      className="w-full pl-8 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - File Drag & Drop Upload Zone */}
          <div className="space-y-4">
            <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs h-fit flex flex-col justify-between">
              <h3 className="text-base font-semibold font-display border-b border-gray-50 pb-3 mb-4">Upload File</h3>
              
              <div 
                onDragEnter={handleDrag} 
                onDragOver={handleDrag} 
                onDragLeave={handleDrag} 
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 min-h-60 ${
                  dragActive 
                    ? "border-brand-500 bg-brand-50/20" 
                    : file 
                      ? "border-emerald-500 bg-emerald-50/10" 
                      : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="file"
                  required
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.mp4,.zip"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                {file ? (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">
                      ✓
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink truncate max-w-xs">{file.name}</p>
                      <p className="text-[11px] text-ink/40 mt-1 uppercase">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB · {file.name.split(".").pop()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="text-xs text-accent-pink-dark hover:underline font-semibold"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center mx-auto text-xl">
                      ☁
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">Drag & drop your file here</p>
                      <p className="text-xs text-ink/40 mt-1">or click to browse local files</p>
                    </div>
                    <p className="text-[10px] text-ink/40 uppercase tracking-wider mt-4">
                      PDF, doc, zip, mp4, png up to 50MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 transition shadow-md shadow-brand-500/10"
            >
              {submitting ? "Uploading file..." : "Publish to Campus"}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
