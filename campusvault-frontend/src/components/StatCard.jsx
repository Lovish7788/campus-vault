import React from "react";

export default function StatCard({ label, value, accent = false }) {
  return (
    <div
      className={`rounded-2xl p-5 ${
        accent ? "bg-brand-500 text-white" : "bg-white border border-gray-100"
      }`}
    >
      <p className={`text-xs font-mono ${accent ? "text-white/70" : "text-ink/40"}`}>
        {label}
      </p>
      <p className="mt-1 text-2xl font-display font-bold">{value}</p>
    </div>
  );
}
