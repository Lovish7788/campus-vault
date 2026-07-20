import React from "react";
import { useAuth } from "../context/AuthContext";

// No GET/PATCH /api/users/me on the backend yet, so this shows what we
// already have from login (id, name, email, role, university, coins)
// instead of fetching or editing a fuller profile.
export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-display font-bold">Profile</h1>
      <p className="mt-1 text-sm text-ink/50">{user?.email}</p>

      <div className="p-6 mt-6 bg-white border border-gray-100 rounded-2xl">
        <dl className="space-y-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/50">Name</dt>
            <dd className="font-medium">{user?.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/50">Role</dt>
            <dd className="font-medium capitalize">{user?.role}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/50">University</dt>
            <dd className="font-medium">
              {typeof user?.university === "object" ? user.university?.name : user?.university || "—"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/50">CampusCoins</dt>
            <dd className="font-medium">{user?.coins ?? 0}</dd>
          </div>
        </dl>
      </div>

      <div className="p-3 mt-4 text-sm rounded-xl bg-accent-pink/10 text-accent-pink-dark">
        Editing course, semester, and bio needs a{" "}
        <code className="font-mono">PATCH /api/users/me</code> endpoint that
        doesn't exist yet.
      </div>
    </div>
  );
}
