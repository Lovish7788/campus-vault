import api from "./axios";
import { isDemoMode, mockResponse } from "./demo";
import { MOCK_UNIVERSITIES } from "../mockData";

// GET /api/university -> { success, data: [{ _id, name }] }  (public, no auth)
export const getUniversities = () => {
  if (isDemoMode()) {
    return mockResponse({ success: true, data: MOCK_UNIVERSITIES });
  }
  return api.get("/university");
};
