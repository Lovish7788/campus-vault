# CampusVault Frontend Integration Guide

This guide describes all available backend API endpoints, required payloads, headers, and Axios examples for integrating them into the frontend.

## Table of Contents
1. [Base Configuration](#base-configuration)
2. [Authentication APIs](#authentication-apis)
3. [University APIs](#university-apis)
4. [Academic Resources APIs](#academic-resources-apis)
5. [Marketplace APIs](#marketplace-apis)
6. [General Integration Rules](#general-integration-rules)

---

## Base Configuration

The backend runs at `http://localhost:5000/api` by default. 

### Axios Instance Setup
Configure the client with an interceptor to automatically attach the JWT token (stored in `localStorage`) to all requests.

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the JWT to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cv_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

---

## Authentication APIs

### 1. Register User
Creates a student account (linked to a university) or an admin account (registers a new university).

* **Endpoint:** `POST /api/auth/register`
* **Headers:** `'Content-Type': 'application/json'`
* **Request Body (Student):**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123",
    "role": "student",
    "universityId": "60d5ec49f1b29a28847b333a"
  }
  ```
* **Request Body (University Admin):**
  ```json
  {
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "securepassword123",
    "role": "university",
    "universityName": "Stanford University"
  }
  ```
* **Success Response (201):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": "60d5ec49f1b29a28847b333b",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "university": "60d5ec49f1b29a28847b333a",
      "coins": 0
    }
  }
  ```

### 2. Login User
Logs in a student or university admin.

* **Endpoint:** `POST /api/auth/login`
* **Headers:** `'Content-Type': 'application/json'`
* **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response (200):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": "60d5ec49f1b29a28847b333b",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "university": {
        "_id": "60d5ec49f1b29a28847b333a",
        "name": "Stanford University",
        "courses": [],
        "departments": [],
        "semesters": 8
      },
      "coins": 0
    }
  }
  ```

---

## University APIs

### 1. Get All Registered Universities
Used on the registration page to populate the university selector dropdown for students.

* **Endpoint:** `GET /api/university`
* **Headers:** None (Public)
* **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Universities Fetched Successfully",
    "data": [
      {
        "_id": "60d5ec49f1b29a28847b333a",
        "name": "Stanford University"
      },
      {
        "_id": "60d5ec49f1b29a28847b333c",
        "name": "MIT"
      }
    ]
  }
  ```

---

## Academic Resources APIs

*All endpoints in this section require the `Authorization: Bearer <token>` header.*

### 1. Upload a Resource
Used by students to upload notes, and by admins to upload official guides (auto-approved).

* **Endpoint:** `POST /api/resources/upload`
* **Headers:** `'Content-Type': 'multipart/form-data'`, `Authorization` header
* **Request Body:** Must be sent as `FormData`
  * `file`: (Binary File, key must be exactly `file`)
  * `title`: "Physics Notes"
  * `description`: "Forces and Motion lecture notes"
  * `type`: "note" | "paper" | "syllabus" | "recorded_lecture"
  * `course`: "B.Sc Physics"
  * `department`: "Science"
  * `semester`: 1
  * `price`: 0 *(or price in ₹ if selling)*
* **Success Response (201):**
  ```json
  {
    "success": true,
    "message": "Resource uploaded and pending moderation approval.",
    "data": {
      "title": "Physics Notes",
      "type": "note",
      "fileUrl": "https://res.cloudinary.com/...",
      "uploader": "60d5ec49f1b29...",
      "status": "pending"
    }
  }
  ```

### 2. Fetch Approved Resources (Student Feed)
Used to display files shared on the student's campus. It supports query string filters.

* **Endpoint:** `GET /api/resources/approved`
* **Headers:** `Authorization` header
* **Query Parameters (Optional):**
  * `search`: Search in title/description (e.g. `?search=Physics`)
  * `type`: Filter by type (e.g. `?type=paper`)
  * `department`: Filter by department (e.g. `?department=Science`)
  * `course`: Filter by course
  * `semester`: Filter by semester (e.g. `?semester=1`)
  * `minPrice` / `maxPrice`: Filter by price range
* **Success Response (200):**
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "60d5ec49f1b29a28847b333d",
        "title": "Physics Notes",
        "description": "Forces and Motion",
        "type": "note",
        "fileUrl": "https://res.cloudinary.com/...",
        "price": 0,
        "averageRating": 4.5,
        "uploader": {
          "_id": "60d5ec49f1b29a28847b333b",
          "name": "John Doe",
          "role": "student"
        }
      }
    ]
  }
  ```

### 3. Fetch Pending Resources (Admin Moderation Queue)
Used in the Admin Dashboard to display resources awaiting approval.

* **Endpoint:** `GET /api/resources/pending`
* **Headers:** `Authorization` header *(restricted to university role)*
* **Success Response (200):**
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "60d5ec49f1b29a28847b333e",
        "title": "Unverified Chemistry PYQ",
        "uploader": {
          "_id": "60d5ec49f1b29a2...",
          "name": "Jane Smith",
          "email": "jane@nit.edu"
        }
      }
    ]
  }
  ```

### 4. Moderate Resource (Approve / Reject)
Used by the University Admin to approve or reject a pending resource.

* **Endpoint:** `PUT /api/resources/moderate/:resourceId`
* **Headers:** `'Content-Type': 'application/json'`, `Authorization` header *(restricted to university role)*
* **Request Body:**
  ```json
  {
    "status": "approved" // or "rejected"
  }
  ```
* **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Resource has been successfully approved.",
    "data": {
      "_id": "60d5ec49f1b29a28847b333e",
      "status": "approved"
    }
  }
  ```

### 5. Write Ratings & Reviews
Allows students to write feedback and rate notes out of 5 stars.

* **Endpoint:** `POST /api/resources/review/:resourceId`
* **Headers:** `'Content-Type': 'application/json'`, `Authorization` header
* **Request Body:**
  ```json
  {
    "rating": 5, // integer 1-5
    "review": "Excellent study material!"
  }
  ```
* **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Review added successfully!",
    "data": {
      "_id": "60d5ec49f1b29a28847b333d",
      "averageRating": 5,
      "ratings": [
        {
          "user": "60d5ec49f1b29a28847b333b",
          "rating": 5,
          "review": "Excellent study material!"
        }
      ]
    }
  }
  ```

---

## Marketplace APIs

*All endpoints in this section require the `Authorization: Bearer <token>` header.*

### 1. Create a Marketplace Listing
Used by students to list second-hand items (textbooks, cycles, laptops) for sale or free sharing.

* **Endpoint:** `POST /api/marketplace/create`
* **Headers:** `'Content-Type': 'multipart/form-data'`, `Authorization` header
* **Request Body:** Must be sent as `FormData`
  * `images`: (Binary Files, array of up to 5 photos, key must be exactly `images`)
  * `title`: "Calculus 10th Edition"
  * `description`: "Gently used textbook, no markings."
  * `category`: "textbook" | "electronics" | "furniture" | "clothing" | "other"
  * `price`: 150 *(0 if free sharing)*
  * `condition`: "new" | "like_new" | "good" | "fair"
  * `location`: "Hostel 3, Room 204"
* **Success Response (201):**
  ```json
  {
    "success": true,
    "message": "Listing created successfully",
    "listing": {
      "title": "Calculus 10th Edition",
      "category": "textbook",
      "price": 150,
      "images": [
        "https://res.cloudinary.com/..."
      ],
      "seller": "60d5ec49f1b29...",
      "status": "active"
    }
  }
  ```

### 2. Fetch Active Listings (Campus Feed)
Displays active products listed on the student's campus. Supports filters.

* **Endpoint:** `GET /api/marketplace/active`
* **Headers:** `Authorization` header
* **Query Parameters (Optional):**
  * `search`: Search in title/description (e.g. `?search=Calculus`)
  * `category`: Filter by category (e.g. `?category=textbook`)
  * `condition`: Filter by condition (e.g. `?condition=good`)
  * `minPrice` / `maxPrice`: Filter by price range
* **Success Response (200):**
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "60d5ec49f1b29a28847b333f",
        "title": "Calculus 10th Edition",
        "price": 150,
        "condition": "good",
        "images": ["https://res.cloudinary.com/..."],
        "seller": {
          "_id": "60d5ec49f1b29a28847b333b",
          "name": "John Doe",
          "email": "john@nit.edu"
        }
      }
    ]
  }
  ```

### 3. Fetch Single Listing Details
Used to display the product details page.

* **Endpoint:** `GET /api/marketplace/details/:listingId`
* **Headers:** `Authorization` header
* **Success Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d5ec49f1b29a28847b333f",
      "title": "Calculus 10th Edition",
      "description": "Gently used textbook, no markings.",
      "price": 150,
      "condition": "good",
      "images": ["https://res.cloudinary.com/..."],
      "location": "Hostel 3, Room 204",
      "seller": {
        "_id": "60d5ec49f1b29a28847b333b",
        "name": "John Doe",
        "email": "john@nit.edu"
      },
      "university": {
        "_id": "60d5ec49f1b29a28847b333a",
        "name": "Stanford University"
      }
    }
  }
  ```

### 4. Update Listing Status (Mark as Sold / Remove)
Allows the seller of an item to mark it as sold or remove it.

* **Endpoint:** `PUT /api/marketplace/status/:listingId`
* **Headers:** `'Content-Type': 'application/json'`, `Authorization` header
* **Request Body:**
  ```json
  {
    "status": "sold" // or "removed" or "active"
  }
  ```
* **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Item marked as sold successfully!",
    "data": {
      "_id": "60d5ec49f1b29a28847b333f",
      "status": "sold"
    }
  }
  ```

---

## General Integration Rules

1. **Local Storage:** Store the token under `cv_token` and the user profile under `cv_user`.
2. **Multipart Form-Data:** When calling the upload resource API or create listing API, remember to use standard `FormData` in JavaScript. Do not set headers manually in Axios when using `FormData`; Axios will automatically configure the boundary headers.
3. **Session Verification:** On app load, check if `cv_token` and `cv_user` are present. If so, initialize the Auth State.
