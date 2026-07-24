import api from "./axios";

// GET /api/dashboard/admin     (university role only)
// GET /api/dashboard/student   (regular student role)

export const getAdminAnalytics = () => {
  return api.get("/dashboard/admin");
};

export const getStudentAnalytics = () => {
  return api.get("/dashboard/student");
};
