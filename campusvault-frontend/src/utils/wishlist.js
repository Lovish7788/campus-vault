// The backend's User model already has a `wishlist` array field, but there
// are no routes exposing it yet (no GET/POST/DELETE /api/wishlist). Until
// your teammate adds those, we keep the wishlist client-side so the feature
// still works end to end -- swap this for real API calls once the routes
// exist.

const KEY = "cv_wishlist_ids";

export function getWishlistIds() {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export function toggleWishlistId(id) {
  const ids = getWishlistIds();
  ids.has(id) ? ids.delete(id) : ids.add(id);
  sessionStorage.setItem(KEY, JSON.stringify([...ids]));
  return ids;
}
