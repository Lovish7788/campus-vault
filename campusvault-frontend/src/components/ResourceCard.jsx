import React from "react";
import { Link } from "react-router-dom";

const TYPE_COLOR = {
  note: "bg-brand-500",
  paper: "bg-accent-pink",
  syllabus: "bg-ink",
  recorded_lecture: "bg-brand-700",
};

export default function ResourceCard({ resource, onWishlist, wished }) {
  const { _id, title, course, type = "note", price, averageRating } = resource;
  const isFree = !price || price === 0;

  return (
    <div className="relative p-5 transition bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md">
      {onWishlist && (
        <button
          onClick={() => onWishlist(_id)}
          aria-label="Toggle wishlist"
          className={`absolute top-4 right-4 w-7 h-7 rounded-full border flex items-center justify-center text-xs ${
            wished
              ? "bg-accent-pink border-accent-pink text-white"
              : "border-gray-200 text-ink/40"
          }`}
        >
          ♥
        </button>
      )}
      <div className={`h-28 rounded-xl ${TYPE_COLOR[type] || TYPE_COLOR.note} mb-4`} />
      <p className="font-mono text-[11px] text-brand-600">
        {course} · {type}
      </p>
      <h3 className="mt-1 text-base font-semibold leading-snug line-clamp-2">
        {title}
      </h3>
      <div className="flex items-center justify-between mt-3">
        <span className="text-sm font-medium text-ink">
          {isFree ? "Free" : `₹${price}`}
        </span>
        {averageRating > 0 && (
          <span className="text-xs text-ink/50">{averageRating.toFixed(1)}★</span>
        )}
      </div>
      <Link
        to={`/app/resources/${_id}`}
        state={{ resource }}
        className="block w-full py-2 mt-4 text-sm font-medium text-center border rounded-full border-ink/10 hover:bg-gray-50"
      >
        View
      </Link>
    </div>
  );
}
