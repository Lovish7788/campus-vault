// Toggle with REACT_APP_DEMO_MODE in .env. When on, every function in
// src/api/*.js resolves from mockData.js instead of calling the real
// backend -- useful while the backend isn't running locally. Flip it off
// (or delete the env var) once you're pointed at a live backend.

export const isDemoMode = () => process.env.REACT_APP_DEMO_MODE === "true";

// Mimics an axios response shape: { data: <body> }, with a small delay so
// loading states are visible.
export function mockResponse(body, delayMs = 400) {
  return new Promise((resolve) => setTimeout(() => resolve({ data: body }), delayMs));
}
