import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { getApprovedResources, reviewResource } from "../api/resources";
import { getWishlistIds, toggleWishlistId } from "../utils/wishlist";
import Loader from "../components/Loader";

export default function ResourceDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [resource, setResource] = useState(location.state?.resource || null);
  const [loading, setLoading] = useState(!location.state?.resource);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ rating: 5, review: "" });
  const [submitting, setSubmitting] = useState(false);
  const [wished, setWished] = useState(getWishlistIds().has(id));

  useEffect(() => {
    if (resource) return; // already have it from navigation state
    let ignore = false;
    // No GET /api/resource/:id on the backend yet -- fall back to fetching
    // the approved feed and finding it there (works for direct links/refresh).
    getApprovedResources()
      .then(({ data }) => {
        if (ignore) return;
        const found = (data?.data || []).find((r) => r._id === id);
        found ? setResource(found) : setError("Couldn't find this resource.");
      })
      .catch(() => !ignore && setError("Couldn't load this resource."))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id, resource]);

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await reviewResource(id, review);
      setResource(data.data);
      setReview({ rating: 5, review: "" });
    } catch (err) {
      console.warn("Review failed:", err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (error || !resource)
    return <p className="py-16 text-sm text-center text-ink/50">{error || "Not found."}</p>;

  const { title, course, department, semester, type, price, description, uploader, ratings = [] } = resource;
  const isFree = !price || price === 0;

  return (
    <div className="max-w-2xl">
      <Link to="/app/browse" className="text-sm font-medium text-brand-600">
        ← Back to browse
      </Link>

      <div className="p-6 mt-4 bg-white border border-gray-100 rounded-2xl">
        <div className="flex items-start justify-between">
          <p className="font-mono text-xs text-brand-600">
            {course} · {department} · Sem {semester} · {type}
          </p>
          <button
            onClick={() => setWished(toggleWishlistId(resource._id).has(resource._id))}
            className={`w-8 h-8 rounded-full border flex items-center justify-center text-sm flex-shrink-0 ${
              wished ? "bg-accent-pink border-accent-pink text-white" : "border-gray-200 text-ink/40"
            }`}
            aria-label="Toggle wishlist"
          >
            ♥
          </button>
        </div>
        <h1 className="mt-1 text-2xl font-display font-bold">{title}</h1>
        <p className="mt-1 text-sm text-ink/50">
          Uploaded by {uploader?.name || "a verified student"}
        </p>
        {description && <p className="mt-4 text-sm leading-relaxed text-ink/70">{description}</p>}

        <div className="flex items-center justify-between mt-6">
          <span className="text-lg font-semibold">{isFree ? "Free" : `₹${price}`}</span>
          <a
            href={resource.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
          >
            {isFree ? "Download" : "Buy now"}
          </a>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-display font-semibold">Reviews</h2>
        {ratings.length === 0 ? (
          <p className="mt-2 text-sm text-ink/50">No reviews yet — be the first.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {ratings.map((r, i) => (
              <li key={i} className="p-4 bg-white border border-gray-100 rounded-xl">
                <p className="text-sm font-medium">{r.rating}★{r.user?.name ? ` — ${r.user.name}` : ""}</p>
                {r.review && <p className="mt-1 text-sm text-ink/60">{r.review}</p>}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleReview} className="p-4 mt-4 bg-white border border-gray-100 rounded-xl">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Your rating</label>
            <select
              value={review.rating}
              onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
              className="px-2 py-1 text-sm border border-gray-200 rounded-lg"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n}★</option>
              ))}
            </select>
          </div>
          <textarea
            value={review.review}
            onChange={(e) => setReview({ ...review, review: e.target.value })}
            placeholder="Was this resource helpful?"
            rows={2}
            className="w-full mt-3 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 mt-3 text-sm font-medium text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? "Posting..." : "Post review"}
          </button>
        </form>
      </div>
    </div>
  );
}
