import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Register() {
  const { register, loading, error: authError } = useAuth();
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [loadingUnis, setLoadingUnis] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    universityId: "",
    universityName: "",
  });
  const [localError, setLocalError] = useState("");

  // Fetch registered universities for student dropdown
  useEffect(() => {
    const fetchUniversities = async () => {
      setLoadingUnis(true);
      try {
        const { data } = await api.get("/university");
        if (data.success) {
          setUniversities(data.data);
          // Set default selected university if available
          if (data.data.length > 0) {
            setForm((prev) => ({ ...prev, universityId: data.data[0]._id }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch universities:", err);
      } finally {
        setLoadingUnis(false);
      }
    };
    
    if (form.role === "student") {
      fetchUniversities();
    }
  }, [form.role]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setLocalError("");
  };

  const handleRoleChange = (selectedRole) => {
    setForm((prev) => ({
      ...prev,
      role: selectedRole,
      universityId: selectedRole === "student" && universities.length > 0 ? universities[0]._id : "",
      universityName: "",
    }));
    setLocalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation
    if (form.role === "student" && !form.universityId) {
      setLocalError("Please select a university to register.");
      return;
    }
    if (form.role === "university" && !form.universityName.trim()) {
      setLocalError("Please enter your university's name.");
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      ...(form.role === "student" ? { universityId: form.universityId } : { universityName: form.universityName }),
    };

    const res = await register(payload);
    if (res.success) navigate("/");
  };

  const displayError = localError || authError;

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-8">
      <div className="w-full max-w-sm p-8 bg-white shadow-md rounded-2xl">
        <h1 className="mb-1 text-2xl font-bold text-center">
          Create your account
        </h1>
        <p className="mb-6 text-sm text-center text-gray-500">
          Join CampusVault as a student or a university
        </p>

        {displayError && (
          <div className="p-2 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role toggle */}
          <div className="flex p-1 bg-gray-100 rounded-lg">
            {["student", "university"].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => handleRoleChange(r)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md capitalize transition ${
                  form.role === r
                    ? "bg-white shadow text-brand-600"
                    : "text-gray-500"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Full Name */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              {form.role === "university" ? "Admin Full Name" : "Full Name"}
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder={form.role === "university" ? "Admin User" : "Jane Doe"}
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Conditional Field: University Dropdown (for Student) or Input (for Admin) */}
          {form.role === "student" ? (
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Select Your University
              </label>
              {loadingUnis ? (
                <div className="text-sm text-gray-400 py-2">Loading campuses...</div>
              ) : universities.length > 0 ? (
                <select
                  name="universityId"
                  value={form.universityId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                >
                  {universities.map((uni) => (
                    <option key={uni._id} value={uni._id}>
                      {uni.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-sm text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-200">
                  No universities registered yet. A university admin must sign up first to create a campus!
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Register University Name
              </label>
              <input
                type="text"
                name="universityName"
                required
                placeholder="e.g. Stanford University"
                value={form.universityName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-gray-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
