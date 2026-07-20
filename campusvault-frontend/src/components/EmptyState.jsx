import React from "react";

export default function EmptyState({ title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-10 h-10 rounded-full bg-brand-100" />
      <h3 className="mt-3 text-base font-display font-semibold text-ink">
        {title}
      </h3>
      {body && <p className="max-w-sm mt-1 text-sm text-ink/50">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
