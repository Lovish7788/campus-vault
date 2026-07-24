import React from "react";

export default function StatCard({ label, value, accent = false }) {
  return (
    <div
      className={`rounded-3xl p-5 transition-all duration-300 hover:-translate-y-0.5 ${
        accent 
          ? "bg-gradient-to-br from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/10" 
          : "bg-white border border-slate-100 shadow-xs hover:shadow-sm"
      }`}
    >
      <p className={`text-[10px] font-bold uppercase tracking-wider ${accent ? "text-white/70" : "text-ink/40"}`}>
        {label}
      </p>
      <p className="mt-2 text-3xl font-display font-black tracking-tight">{value}</p>
    </div>
  );
}
