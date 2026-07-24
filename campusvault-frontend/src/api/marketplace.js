import api from "./axios";

// GET  /api/marketplace/active     ?search=&category=
// POST /api/marketplace/create     multipart 'images' (multiple) + { title, price, category, condition, location, description }
// PUT  /api/marketplace/status/:id  { status: 'active' | 'sold' | 'removed' }

export const getActiveListings = (params = {}) => {
  return api.get("/marketplace/active", { params });
};

export const createListing = (formData) => {
  return api.post("/marketplace/create", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateListingStatus = (id, status) => {
  return api.put(`/marketplace/status/${id}`, { status });
};
