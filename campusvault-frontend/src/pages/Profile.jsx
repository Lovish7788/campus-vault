import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    course: user?.course || "B.Tech CSE",
    department: user?.department || "Computer Science",
    bio: user?.bio || "Hey! I'm sharing my lecture notes and study guides here to help classmates prepare for exams. Feel free to download my uploads!",
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    // Simulate saving changes
    setTimeout(() => {
      updateUser({
        name: form.name,
        course: form.course,
        department: form.department,
        bio: form.bio,
      });
      setSaving(false);
      setSuccess(true);
      
      // Hide success notification after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    }, 800);
  };

  // Get user initials for avatar
  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const uniName = typeof user?.university === "object" ? user.university?.name : user?.university || "Your University";

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-extrabold tracking-tight">Account Profile</h1>
        <p className="mt-2 text-sm text-ink/50 leading-relaxed">
          Manage your personal study profile, course details, and view your active VaultCoins balance on campus.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Left Column — Account Card & Balance */}
        <div className="space-y-6">
          
          {/* Avatar Card */}
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-600 text-white flex items-center justify-center text-2xl font-bold tracking-wider shadow-md shadow-brand-500/20 mb-4">
              {initials}
            </div>
            
            <h2 className="text-lg font-bold text-ink truncate max-w-full">{user?.name}</h2>
            <p className="text-xs text-ink/40 mt-1 truncate max-w-full">{user?.email}</p>
            
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                {user?.role === "university" ? "Campus Admin" : "Verified Student"}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                Level 1 Contributor
              </span>
            </div>

            <div className="w-full border-t border-gray-50 mt-5 pt-4 text-left">
              <span className="text-[10px] font-semibold text-ink/40 uppercase tracking-wider block">Affiliated Campus</span>
              <span className="text-xs font-semibold text-ink/70 mt-1 block leading-tight">{uniName}</span>
            </div>
          </div>

          {/* Balance Card */}
          <div className="p-6 bg-gradient-to-br from-ink to-slate-800 text-white rounded-3xl shadow-xs relative overflow-hidden">
            {/* Background decorative circles */}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />
            <div className="absolute -right-2 -bottom-2 w-12 h-12 rounded-full bg-white/5 pointer-events-none" />

            <span className="text-xs font-semibold uppercase tracking-wider text-white/50 block">Campus Balance</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-display font-black text-brand-400">
                {user?.coins ?? 0}
              </span>
              <span className="text-sm text-white/70 font-medium">VaultCoins</span>
            </div>
            
            <p className="text-[11px] text-white/55 leading-relaxed mt-4">
              Classmates pay VaultCoins to unlock paid notes. You earn 10 VaultCoins for every study file you upload to the library!
            </p>
          </div>
        </div>

        {/* Right Column — Edit Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-xs">
            <h3 className="text-base font-semibold font-display border-b border-gray-50 pb-3 mb-5">Profile Settings</h3>
            
            {success && (
              <div className="p-3 mb-5 text-sm rounded-xl text-emerald-700 bg-emerald-50 border border-emerald-100 animate-fade-in flex items-center gap-2">
                <span>✓</span> Profile details updated successfully!
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Full Name</label>
                  <input
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200"
                  />
                </div>
                
                <div>
                  <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Email (Locked)</label>
                  <input
                    name="email"
                    disabled
                    value={form.email}
                    className="w-full px-4 py-2.5 text-sm border border-gray-100 bg-gray-50 text-ink/40 rounded-xl cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              {user?.role !== "university" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Current Course</label>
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
              )}

              <div>
                <label className="block mb-1.5 text-xs font-semibold text-ink/60 uppercase tracking-wider">Short Bio</label>
                <textarea
                  name="bio"
                  rows={3}
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell classmates a bit about yourself..."
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-50 transition-all duration-200 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-gray-50 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 transition shadow-md shadow-brand-500/10"
                >
                  {saving ? "Saving changes..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

