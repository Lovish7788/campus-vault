import api from "./axios";
import { isDemoMode, mockResponse } from "./demo";
import { mockApprovedResources, mockPendingResources } from "../mockData";

// Contract per api_integration_guide.md (trust this over the raw backend
// code, which mounts these under the singular /api/resource -- the guide
// is the up-to-date source of truth; flag it to your teammate if uploads
// 404, in case the routes still need renaming to match):
//
// POST /api/resources/upload           multipart 'file' + { title, description, type, course, department, semester, price }
//      type: "note" | "paper" | "syllabus" | "recorded_lecture"
// GET  /api/resources/approved         ?search=&type=&department=&course=&semester=&minPrice=&maxPrice=
// GET  /api/resources/pending          university role only
// PUT  /api/resources/moderate/:id     university role only, { status: 'approved' | 'rejected' }
// POST /api/resources/review/:id       { rating, review }
//
// No GET /api/resources/:id and no DELETE -- resource detail is passed via
// router state from the list, with a refetch-and-find fallback.

const currentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("cv_user"));
  } catch {
    return null;
  }
};

export const getApprovedResources = (params = {}) => {
  if (isDemoMode()) {
    let items = mockApprovedResources.filter((r) => {
      if (params.type && r.type !== params.type) return false;
      if (params.course && r.course !== params.course) return false;
      if (params.department && r.department !== params.department) return false;
      if (params.semester && String(r.semester) !== String(params.semester)) return false;
      if (params.search) {
        const s = params.search.toLowerCase();
        if (
          !r.title.toLowerCase().includes(s) &&
          !(r.description || "").toLowerCase().includes(s)
        )
          return false;
      }
      return true;
    });
    return mockResponse({ success: true, count: items.length, data: items });
  }
  return api.get("/resources/approved", { params });
};

export const getPendingResources = () => {
  if (isDemoMode()) {
    return mockResponse({
      success: true,
      count: mockPendingResources.length,
      data: mockPendingResources,
    });
  }
  return api.get("/resources/pending");
};

export const uploadResource = (formData) => {
  if (isDemoMode()) {
    const user = currentUser();
    const isOfficial = user?.role === "university";
    const get = (k) => formData.get(k);
    const newResource = {
      _id: `demo-${Date.now()}`,
      title: get("title"),
      description: get("description"),
      type: get("type"),
      fileUrl: "#",
      price: Number(get("price")) || 0,
      averageRating: 0,
      course: get("course"),
      department: get("department"),
      semester: Number(get("semester")),
      uploader: { _id: user?.id, name: user?.name, role: user?.role },
      ratings: [],
    };
    if (isOfficial) {
      mockApprovedResources.unshift(newResource);
    } else {
      mockPendingResources.unshift({
        ...newResource,
        uploader: { _id: user?.id, name: user?.name, email: user?.email },
      });
    }
    return mockResponse({
      success: true,
      message: isOfficial
        ? "Official resource uploaded successfully!"
        : "Resource uploaded and pending moderation approval.",
      data: newResource,
    });
  }
  return api.post("/resources/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const moderateResource = (id, status) => {
  if (isDemoMode()) {
    const idx = mockPendingResources.findIndex((r) => r._id === id);
    const [item] = idx >= 0 ? mockPendingResources.splice(idx, 1) : [null];
    if (item && status === "approved") {
      mockApprovedResources.unshift({ ...item, averageRating: 0, ratings: [] });
    }
    return mockResponse({
      success: true,
      message: `Resource has been successfully ${status}.`,
      data: { ...item, status },
    });
  }
  return api.put(`/resources/moderate/${id}`, { status });
};

export const reviewResource = (id, payload) => {
  if (isDemoMode()) {
    const resource = mockApprovedResources.find((r) => r._id === id);
    if (resource) {
      resource.ratings.push({ ...payload });
      const sum = resource.ratings.reduce((acc, r) => acc + r.rating, 0);
      resource.averageRating = Number((sum / resource.ratings.length).toFixed(1));
    }
    return mockResponse({
      success: true,
      message: "Review added successfully!",
      data: resource,
    });
  }
  return api.post(`/resources/review/${id}`, payload);
};

export const downloadResource = (id) => {
  if (isDemoMode()) {
    return mockResponse({ success: true, message: "Download recorded!" });
  }
  return api.post(`/resources/download/${id}`);
};
