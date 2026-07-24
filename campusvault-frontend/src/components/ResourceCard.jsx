import React from "react";
import { Link } from "react-router-dom";

const TYPE_COLOR = {
  note: "from-indigo-500 to-indigo-600",
  paper: "from-rose-400 to-pink-500",
  syllabus: "from-slate-700 to-slate-800",
  recorded_lecture: "from-blue-500 to-indigo-600",
};

const TYPE_EMOJI = {
  note: "📝",
  paper: "📄",
  syllabus: "📋",
  recorded_lecture: "🎥",
};

export default function ResourceCard({ resource, onWishlist, wished }) {
  const { _id, title, course, type = "note", price, averageRating } = resource;
  const isFree = !price || price === 0;

  return (
    <div className="relative p-5 transition-all duration-300 bg-white border border-slate-100 shadow-xs hover:shadow-md hover:-translate-y-1 rounded-3xl flex flex-col justify-between h-full">
      <div>
        {onWishlist && (
          <button
            onClick={() => onWishlist(_id)}
            aria-label="Toggle wishlist"
            className={`absolute top-4 right-4 w-8 h-8 rounded-full border shadow-xs flex items-center justify-center text-xs transition duration-200 hover:scale-105 active:scale-95 z-10 ${
              wished
                ? "bg-rose-500 border-rose-500 text-white"
                : "bg-white/80 border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200"
            }`}
          >
            ♥
          </button>
        )}
        
        <div className={`h-28 rounded-2xl bg-gradient-to-br ${TYPE_COLOR[type] || TYPE_COLOR.note} mb-4 relative overflow-hidden flex items-center justify-center shadow-inner`}>
          {/* Decorative Background Glows */}
          <div className="absolute inset-0 bg-white/5 backdrop-blur-3xs" />
          <span className="text-4xl filter drop-shadow-md select-none">{TYPE_EMOJI[type] || "📚"}</span>
        </div>

        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
          {course} · {type.replace("_", " ")}
        </p>
        <h3 className="mt-1 text-sm font-bold leading-snug line-clamp-2 text-slate-800">
          {title}
        </h3>
      </div>

      <div>
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-full">
            {isFree ? "Free" : `₹${price}`}
          </span>
          {averageRating > 0 && (
            <span className="text-xs font-semibold text-amber-500 flex items-center gap-0.5">★ {averageRating.toFixed(1)}</span>
          )}
        </div>
        
        <Link
          to={`/app/resources/${_id}`}
          state={{ resource }}
          className="block w-full py-2 mt-4 text-xs font-bold text-center border border-slate-100 hover:border-indigo-100 rounded-full text-slate-600 bg-slate-50 hover:bg-indigo-50/50 hover:text-indigo-600 transition-all duration-200"
        >
          View Resource
        </Link>
      </div>
    </div>
  );
}
