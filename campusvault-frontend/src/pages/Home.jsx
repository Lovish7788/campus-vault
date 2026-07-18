import React from "react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl px-4 py-16 mx-auto text-center">
      <h1 className="text-3xl font-bold">
        Welcome{user ? `, ${user.name}` : ""} 👋
      </h1>
      <p className="mt-2 text-gray-500">
        {user
          ? user.role === "university"
            ? "This is where the University Admin Dashboard will go."
            : "This is where the Student Dashboard will go."
          : "Log in or sign up to get started."}
      </p>
    </div>
  );
}
