import React from "react";

export default function Loader({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink/40">
      <span className="w-3 h-3 border-2 rounded-full border-brand-500 border-t-transparent animate-spin" />
      {label}
    </div>
  );
}
