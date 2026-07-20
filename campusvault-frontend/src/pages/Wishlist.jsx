import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApprovedResources } from "../api/resources";
import { getWishlistIds, toggleWishlistId } from "../utils/wishlist";
import ResourceCard from "../components/ResourceCard";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const ids = getWishlistIds();
    if (ids.size === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    // No dedicated wishlist endpoint yet -- pull the approved feed and
    // filter to what's saved locally.
    getApprovedResources()
      .then(({ data }) => setItems((data?.data || []).filter((r) => ids.has(r._id))))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleRemove = (id) => {
    toggleWishlistId(id);
    setItems((prev) => prev.filter((r) => r._id !== id));
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-bold">Your wishlist</h1>
      <p className="mt-1 text-sm text-ink/50">
        Resources you've saved to come back to later.
      </p>

      <div className="mt-6">
        {loading ? (
          <Loader />
        ) : items.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            body="Tap the heart on any resource while browsing to save it here."
            action={
              <Link
                to="/app/browse"
                className="px-5 py-2 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
              >
                Browse resources
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {items.map((r) => (
              <ResourceCard key={r._id} resource={r} onWishlist={handleRemove} wished />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
