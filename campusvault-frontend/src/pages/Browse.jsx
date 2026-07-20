import React, { useEffect, useState } from "react";
import { getApprovedResources } from "../api/resources";
import { getWishlistIds, toggleWishlistId } from "../utils/wishlist";
import ResourceCard from "../components/ResourceCard";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const TYPES = ["all", "note", "paper", "syllabus", "recorded_lecture"];
const TYPE_LABELS = {
  all: "All",
  note: "Notes",
  paper: "Papers",
  syllabus: "Syllabus",
  recorded_lecture: "Recordings",
};

export default function Browse() {
  const [resources, setResources] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(getWishlistIds());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    async function load() {
      try {
        const { data } = await getApprovedResources({
          search: search || undefined,
          type: type === "all" ? undefined : type,
        });
        if (!ignore) setResources(data?.data || []);
      } catch (err) {
        if (!ignore) {
          setResources([]);
          setError(err.response?.data?.message || "Couldn't load resources.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    const t = setTimeout(load, 300); // debounce search
    return () => {
      ignore = true;
      clearTimeout(t);
    };
  }, [search, type]);

  const toggleWishlist = (id) => setWishlistIds(toggleWishlistId(id));

  return (
    <div>
      <h1 className="text-2xl font-display font-bold">Browse resources</h1>
      <p className="mt-1 text-sm text-ink/50">
        Notes, past papers, and syllabi shared by students on your campus.
      </p>

      <div className="flex flex-col gap-3 mt-6 sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or description"
          className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
        <div className="flex gap-2 overflow-x-auto">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-2 text-sm rounded-full whitespace-nowrap ${
                type === t
                  ? "bg-brand-500 text-white"
                  : "border border-gray-200 text-ink/60"
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <Loader />
        ) : error ? (
          <p className="py-8 text-sm text-center text-ink/50">{error}</p>
        ) : resources.length === 0 ? (
          <EmptyState
            title="No resources found"
            body="Try a different search term or filter, or be the first to upload one."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {resources.map((r) => (
              <ResourceCard
                key={r._id}
                resource={r}
                onWishlist={toggleWishlist}
                wished={wishlistIds.has(r._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
