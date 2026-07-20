// Fixed "temporary" ids so the app has something stable to click through
// while the backend isn't running locally. These look like real Mongo
// ObjectIds so the rest of the code (which just treats ids as opaque
// strings) doesn't need special-casing.

export const UNI_DCE_ID = "665f1a2b3c4d5e6f7a8b9c01";
export const UNI_STANFORD_ID = "665f1a2b3c4d5e6f7a8b9c02";

export const MOCK_UNIVERSITIES = [
  { _id: UNI_DCE_ID, name: "Delhi College of Engineering" },
  { _id: UNI_STANFORD_ID, name: "Stanford University" },
];

const UNI_DCE_FULL = {
  _id: UNI_DCE_ID,
  name: "Delhi College of Engineering",
  courses: ["B.Tech CSE", "B.Tech ECE"],
  departments: ["Computer Science", "Electronics"],
  semesters: 8,
};

export const DEMO_STUDENT = {
  id: "665f1a2b3c4d5e6f7a8b9c10",
  name: "Aditi Sharma",
  email: "aditi@dce.edu",
  role: "student",
  university: UNI_DCE_FULL,
  coins: 40,
};

export const DEMO_ADMIN = {
  id: "665f1a2b3c4d5e6f7a8b9c11",
  name: "Dr. Rao",
  email: "admin@dce.edu",
  role: "university",
  university: UNI_DCE_FULL,
  coins: 0,
};

// In-memory "database" for demo mode -- mutated by upload/moderate/review
// so the moderation queue and review flow feel real within a session.
// Resets on page refresh.

export const mockApprovedResources = [
  {
    _id: "665f1a2b3c4d5e6f7a8b9d01",
    title: "Operating Systems — Unit 1-5 Notes",
    description: "Covers process scheduling, deadlocks, and memory management.",
    type: "note",
    fileUrl: "#",
    price: 0,
    averageRating: 4.5,
    course: "B.Tech CSE",
    department: "Computer Science",
    semester: 4,
    uploader: { _id: DEMO_STUDENT.id, name: "Aditi Sharma", role: "student" },
    ratings: [
      { user: DEMO_STUDENT.id, rating: 5, review: "Saved my semester!" },
      { user: "665f1a2b3c4d5e6f7a8b9c12", rating: 4, review: "Clear diagrams." },
    ],
  },
  {
    _id: "665f1a2b3c4d5e6f7a8b9d02",
    title: "Microeconomics Previous Year Papers 2019-2024",
    description: "Six years of solved PYQs with marking scheme notes.",
    type: "paper",
    fileUrl: "#",
    price: 0,
    averageRating: 4.8,
    course: "B.Tech CSE",
    department: "Computer Science",
    semester: 2,
    uploader: { _id: "665f1a2b3c4d5e6f7a8b9c13", name: "Rohan Gupta", role: "student" },
    ratings: [],
  },
  {
    _id: "665f1a2b3c4d5e6f7a8b9d03",
    title: "Official CSE Semester 4 Syllabus",
    description: "Published by the department office.",
    type: "syllabus",
    fileUrl: "#",
    price: 0,
    averageRating: 5,
    course: "B.Tech CSE",
    department: "Computer Science",
    semester: 4,
    uploader: { _id: DEMO_ADMIN.id, name: "Dr. Rao", role: "university" },
    ratings: [{ user: DEMO_STUDENT.id, rating: 5, review: "" }],
  },
  {
    _id: "665f1a2b3c4d5e6f7a8b9d04",
    title: "DBMS Recorded Lecture — Normalization",
    description: "45-minute walkthrough of 1NF through BCNF with examples.",
    type: "recorded_lecture",
    fileUrl: "#",
    price: 49,
    averageRating: 4.2,
    course: "B.Tech CSE",
    department: "Computer Science",
    semester: 4,
    uploader: { _id: "665f1a2b3c4d5e6f7a8b9c13", name: "Rohan Gupta", role: "student" },
    ratings: [],
  },
];

export const mockPendingResources = [
  {
    _id: "665f1a2b3c4d5e6f7a8b9e01",
    title: "Unverified Chemistry PYQ Set",
    description: "Scanned copies from last year's exam.",
    type: "paper",
    course: "B.Tech CSE",
    department: "Computer Science",
    semester: 1,
    uploader: { _id: "665f1a2b3c4d5e6f7a8b9c14", name: "Jane Smith", email: "jane@dce.edu" },
  },
];
