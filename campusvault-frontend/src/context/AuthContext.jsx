import React, { createContext, useContext, useState } from "react";
import api from "../api/axios";
import { isDemoMode, mockResponse } from "../api/demo";
import {
  DEMO_STUDENT,
  DEMO_ADMIN,
  MOCK_UNIVERSITIES,
} from "../mockData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("cv_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // payload: { name, email, password, role, universityId? , universityName? }
  const register = async (payload) => {
    setLoading(true);
    setError("");
    try {
      const { data } = isDemoMode()
        ? await demoRegister(payload)
        : await api.post("/auth/register", payload);
      persistSession(data);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed";
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const login = async ({ email, password }) => {
    setLoading(true);
    setError("");
    try {
      const { data } = isDemoMode()
        ? await demoLogin({ email })
        : await api.post("/auth/login", { email, password });
      persistSession(data);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login failed";
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("cv_token");
    localStorage.removeItem("cv_user");
    setUser(null);
  };

  const persistSession = (data) => {
    localStorage.setItem("cv_token", data.token);
    localStorage.setItem("cv_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, error, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}

// --- Demo mode helpers -----------------------------------------------
// No real backend call -- any password works. Use aditi@dce.edu (student)
// or admin@dce.edu (university admin) to sign in as a pre-built demo user,
// or register a brand new one (fabricated locally, not persisted server-side).

async function demoLogin({ email }) {
  const match = [DEMO_STUDENT, DEMO_ADMIN].find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (!match) {
    const err = new Error(
      "No demo account with that email. Try aditi@dce.edu or admin@dce.edu (any password)."
    );
    throw err;
  }
  return mockResponse({ success: true, token: "demo-token", user: match }, 300);
}

async function demoRegister({ name, email, role, universityId, universityName }) {
  const university =
    role === "university"
      ? { _id: `demo-uni-${Date.now()}`, name: universityName, courses: [], departments: [], semesters: 8 }
      : MOCK_UNIVERSITIES.find((u) => u._id === universityId) || MOCK_UNIVERSITIES[0];

  const user = {
    id: `demo-${Date.now()}`,
    name,
    email,
    role,
    university,
    coins: 0,
  };
  return mockResponse({ success: true, token: "demo-token", user }, 300);
}
