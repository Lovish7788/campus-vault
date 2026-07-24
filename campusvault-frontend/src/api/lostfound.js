import api from "./axios";

// GET    /api/lostfound/active            ?search=&type=&category=
// POST   /api/lostfound/create            multipart 'file' (optional item photo) + { title, description, type, category, location }
// PUT    /api/lostfound/status/:reportId  { status: 'open' | 'resolved' | 'closed' }

export const getActiveReports = (params = {}) => {
  return api.get("/lostfound/active", { params });
};

export const createReport = (formData) => {
  return api.post("/lostfound/create", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateReportStatus = (reportId, status) => {
  return api.put(`/lostfound/status/${reportId}`, { status });
};
