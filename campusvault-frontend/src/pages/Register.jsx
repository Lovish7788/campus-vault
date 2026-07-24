import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUniversities } from "../api/university";

export default function Register() {
  const { register, loading, error, user } = useAuth();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);

  useEffect(() => {
    if (user) {
      navigate("/app");
    }
  }, [user, navigate]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    universityId: "",
    universityName: "",
  });

  useEffect(() => {
    getUniversities()
      .then(({ data }) => setUniversities(data?.data || []))
      .catch(() => setUniversities([]));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      ...(form.role === "university"
        ? { universityName: form.universityName }
        : { universityId: form.universityId }),
    };
    const res = await register(payload);
    if (res.success) navigate("/app");
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen px-4 py-12 notebook-holes">
      <Link
        to="/"
        className="absolute flex items-center gap-2 text-sm font-medium top-6 left-6 text-ink/50 hover:text-ink"
      >
        <img src="/logo-vector.png" alt="CampusVault logo" className="w-6 h-6 rounded-full" />
        <span>← CampusVault</span>
      </Link>
      <div className="relative z-10 w-full max-w-sm p-8 bg-white shadow-sm rounded-3xl">
        <h1 className="mb-1 text-2xl font-display font-bold text-center">
          Create your account
        </h1>
        <p className="mb-6 text-sm text-center text-ink/50">
          Join CampusVault as a student or a university
        </p>

        {error && (
          <div className="p-2 mb-4 text-sm rounded-lg text-accent-pink-dark bg-accent-pink/10">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role toggle */}
          <div className="flex p-1 bg-brand-50 rounded-full">
            {["student", "university"].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setForm({ ...form, role: r })}
                className={`flex-1 py-1.5 text-sm font-medium rounded-full capitalize transition ${
                  form.role === r
                    ? "bg-white shadow-sm text-brand-600"
                    : "text-ink/40"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-ink/70">
              {form.role === "university" ? "Your name" : "Full name"}
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder={
                form.role === "university" ? "Admin contact name" : "Jane Doe"
              }
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>

          {form.role === "student" ? (
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">
                University
              </label>
              <select
                name="universityId"
                required
                value={form.universityId}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="" disabled>
                  {universities.length ? "Select your university" : "Loading universities..."}
                </option>
                {universities.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
              {universities.length === 0 && (
                <p className="mt-1 text-xs text-ink/40">
                  No universities registered yet — a university admin needs to
                  sign up first.
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block mb-1 text-sm font-medium text-ink/70">
                University name
              </label>
              <input
                type="text"
                name="universityName"
                required
                placeholder="ABC University"
                value={form.universityName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
              <p className="mt-1 text-xs text-ink/40">
                Creates a new campus on CampusVault if it doesn't exist yet.
              </p>
            </div>
          )}

          <div>
            <label className="block mb-1 text-sm font-medium text-ink/70">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder={
                form.role === "university"
                  ? "admin@university.edu"
                  : "you@college.edu"
              }
              value={form.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium text-ink/70">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-ink/50">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
