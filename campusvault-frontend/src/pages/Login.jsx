import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isDemoMode } from "../api/demo";

export default function Login() {
  const { login, loading, error, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  useEffect(() => {
    if (user) {
      navigate("/app");
    }
  }, [user, navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.success) navigate("/app");
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen px-4 notebook-holes">
      <Link
        to="/"
        className="absolute flex items-center gap-2 text-sm font-medium top-6 left-6 text-ink/50 hover:text-ink"
      >
        <img src="/logo-vector.png" alt="CampusVault logo" className="w-6 h-6 rounded-full" />
        <span>← CampusVault</span>
      </Link>
      <div className="relative z-10 w-full max-w-sm p-8 bg-white shadow-sm rounded-3xl">
        <h1 className="mb-1 text-2xl font-display font-bold text-center">Welcome back</h1>
        <p className="mb-6 text-sm text-center text-ink/50">
          Log in to your CampusVault account
        </p>

        {error && (
          <div className="p-2 mb-4 text-sm rounded-lg text-accent-pink-dark bg-accent-pink/10">
            {error}
          </div>
        )}

        {isDemoMode() && (
          <div className="p-3 mb-4 text-xs rounded-lg bg-brand-50 text-brand-700 font-mono">
            Demo mode — any password works.<br />
            Student: aditi@dce.edu · Admin: admin@dce.edu
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm font-medium text-ink/70">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="you@college.edu"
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
              placeholder="••••••••"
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
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-ink/50">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-brand-600">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
