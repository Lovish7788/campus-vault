import api from "./axios";

// GET    /api/notice/active             ?type=&search=
// POST   /api/notice/create             multipart 'file' (optional circular PDF/flyer) + { title, content, type, eventDate? }
// DELETE /api/notice/delete/:noticeId  (Admin only)

export const getActiveNotices = (params = {}) => {
  return api.get("/notice/active", { params });
};

export const createNotice = (formData) => {
  return api.post("/notice/create", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const deleteNotice = (noticeId) => {
  return api.delete(`/notice/delete/${noticeId}`);
};
