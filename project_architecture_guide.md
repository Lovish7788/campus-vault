# CampusVault: Project Architecture & Interview Technical Guide

This document provides a high-fidelity guide detailing the architecture, tech stack, database schemas, end-to-end data flows, and critical technical problem-solving decisions of the **CampusVault** project. It is structured specifically to help you excel in MERN-stack developer interviews.

---

## 🏛️ 1. Project Overview & System Pitch

**CampusVault** is a localized, high-trust academic resource sharing and campus utility platform. Unlike generic document hosting sites (Scribd, CourseHero), CampusVault enforces **strict campus isolation**:
* Students can only browse, search, and download materials uploaded by peers at their **own university**.
* Academic uploads (Notes, Past Exams, Syllabus Guides, Recorded Lectures) must go through a **University Admin Moderation Queue** before appearing in the campus feed.
* **Gamification (VaultCoins):** Students earn 10 VaultCoins when they upload files or when classmates download their uploads, encouraging community contributions.
* **P2P Marketplace:** Students can list physical campus gear (Textbooks, Electronics, Dorm furniture) using localized, search-friendly filters.
* **Admin Bulletin Board:** Official administrative notice boards showing upcoming college notices and events.

---

## 🛠️ 2. High-Level Technical Stack

```mermaid
graph TD
    Client[React.js Client / Tailwind CSS]
    API[Express.js REST API]
    DB[(MongoDB Database)]
    Cloudinary[Cloudinary CDN]
    Razorpay[Razorpay Payment API]

    Client -->|1. HTTP Requests / JWT| API
    API -->|2. Queries & Updates| DB
    Client -->|3. File Upload Streams| Cloudinary
    Client -->|4. Payment Modal Checkout| Razorpay
    API -->|5. Verify Signature HMAC-SHA256| Razorpay
```

### Frontend Architecture
* **Single Page Application:** React.js initialized via Create React App (CRA).
* **Styling:** Custom design tokens built atop Tailwind CSS, customized in index.css to support:
  * Glassmorphism backdrops (`backdrop-blur-sm`).
  * Dynamic spotlights and mesh gradients.
  * Custom glowing outline transition overlays for all form elements on focus.
* **Authentication Context:** State managed via `AuthContext` using `sessionStorage` instead of `localStorage` to support tab-isolated user profiles (enabling simultaneous student/admin testing).
* **Gateway Checkout:** Custom script injection loading Razorpay's runtime gateway dialog.

### Backend Architecture
* **Server Framework:** Node.js + Express.js.
* **Database Modeling:** Mongoose + MongoDB.
* **Security:** JWT authentication stored in HTTP header interceptors, bcrypt hashing for passwords, and Razorpay signature verification using Node.js crypto (HMAC-SHA256).
* **Media Handling:** Multer middleware parsing file streams directly to Cloudinary.

---

## 🗄️ 3. Database Schema Design (Mongoose)

### 👤 User Model (`User`)
Stores credentials, role levels, campus affiliations, and gamified coins balances.
* **name:** `String` (Required)
* **email:** `String` (Required, Unique, e.g., `student@edu.in` / `admin@edu.in`)
* **password:** `String` (Hashed via bcrypt)
* **role:** `String` (Enum: `['student', 'university']`)
* **university:** `ObjectId` (Ref: `University`)
* **coins:** `Number` (Default: `0` - Tracks active VaultCoins balance)

### 📄 Academic Resource Model (`Resource`)
Handles notes, exam papers, syllabus logs, and recorded lectures.
* **title:** `String` (Required)
* **description:** `String`
* **type:** `String` (Enum: `['note', 'paper', 'syllabus', 'recorded_lecture']`)
* **fileUrl:** `String` (Cloudinary file URL)
* **uploader:** `ObjectId` (Ref: `User`)
* **university:** `ObjectId` (Ref: `University`)
* **price:** `Number` (Default: `0`, if greater than 0, locks download behind Razorpay)
* **downloadsCount:** `Number` (Default: `0`)
* **status:** `String` (Enum: `['pending', 'approved', 'rejected']`)
* **isOfficial:** `Boolean` (True if uploaded by a University Admin, bypasses moderation)
* **ratings:** `Array` of nested review documents containing score (`1-5`) and feedback text.

### 🛒 Marketplace Listing Model (`MarketplaceListing`)
Models physical items traded locally on campus.
* **title:** `String` (Required)
* **description:** `String` (Required)
* **category:** `String` (Enum: `['textbook', 'electronics', 'furniture', 'clothing', 'other']`)
* **price:** `Number` (Required, `0` represents free sharing)
* **condition:** `String` (Enum: `['new', 'like_new', 'good', 'fair']`)
* **location:** `String` (Hostel block, library lobby, etc.)
* **seller:** `ObjectId` (Ref: `User`)
* **status:** `String` (Enum: `['active', 'sold', 'removed']`)

### 📢 Notice Board Model (`Notice`)
Handles campus bulletin announcements.
* **title:** `String` (Required)
* **content:** `String` (Required)
* **type:** `String` (Enum: `['notice', 'event']`)
* **circularUrl:** `String` (Optional PDF/Flyer attachment link)
* **university:** `ObjectId` (Ref: `University`)
* **postedBy:** `ObjectId` (Ref: `User`)

---

## 🔄 4. Core Workflows & Data Flows

### A. Dynamic VaultCoins Real-Time Sync Flow
To keep VaultCoins accurate across navigation tabs and dashboard page reloads without forcing database spamming:

```
[User Mounts AppShell] ──> [useEffect triggers syncProfile()] ──> [GET /api/auth/me]
                                                                        │
[AppShell Header/Sidebar Update] <── [Context updates user.coins] <───┘
```

1. **Mounting:** When the authenticated portal loads, AppShell.jsx fires a `useEffect` hook.
2. **Backend Fetch:** It calls the `/api/auth/me` endpoint. The backend queries MongoDB for the fresh authenticated `User` record.
3. **Session Update:** The response updates `AuthContext` state, which rewrites `sessionStorage`. Any change to VaultCoins updates across the header, profile, and stat cards instantly.

---

### B. Paid Note Purchase Flow (Razorpay Gateway)

```
[Student clicks Unlock] ─(1)─> [POST /api/payment/order] ─(2)─> [Returns Razorpay Order ID]
                                                                          │ (3)
[User Balance Refreshed] <─(6)─ [verifyPaymentSignature] <─(5)─ [Razorpay Modal Checkout (HMAC)]
```

1. **Order Creation:** Client requests `/api/payment/order` sending the Resource ID. The backend initializes razorpay orders via razorpay SDK and creates a pending `Transaction` record in MongoDB.
2. **Checkout Invocation:** The client receives the `orderId` and opens the Razorpay Modal.
3. **Signature Verification:** After the student enters credentials and pays, Razorpay returns transaction signatures.
4. **Backend Signature Check:** The client calls `/api/payment/verify` sending signature credentials.
   * The backend generates an HMAC-SHA256 signature using Razorpay secret and compares it with the client signature:
     ```javascript
     const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET);
     hmac.update(orderId + '|' + paymentId);
     const generatedSignature = hmac.digest('hex');
     ```
5. **Stat Updates & Rewards:**
   * If matching, transaction status changes to `'success'`.
   * **+50 VaultCoins** awarded to the buyer as a support bonus.
   * Uploader receives **+100 VaultCoins** as royalty.
   * The resource `downloadsCount` increments.
   * The backend returns `updatedCoins` which synchronizes the client context dynamically.

---

### C. Live Download Counter & Contributor Rewards
For free study resources, tracking downloads requires capturing clicks to trigger database updates:

1. **User Action:** User clicks "Download Resource" in the details panel.
2. **Link Override:** The anchor element utilizes an `onClick` event bound to `handleDownload` before forwarding to the Cloudinary URL.
3. **API Logging:** The client issues a `POST /api/resources/download/:resourceId` call.
4. **Database Logic:**
   * Increments `downloadsCount` by `1` in MongoDB.
   * Checks if the downloader is different from the uploader.
   * If true, it adds **+10 VaultCoins** to the creator's user account.
5. **Real-time UI Update:** The local state updates, causing the downloads count badge on the page to bump up immediately.

---

## ⚡ 5. Key Engineering Solutions (Interview Highlights)

When asked about **complex technical challenges you solved in this project**, use these three high-value scenarios:

### Case 1: Overriding Cloudinary Content-Type (The PDF Viewer Crash)
* **The Problem:** By default, Cloudinary uploads PDF files as raw attachment binaries (`application/octet-stream`). This forces browsers to download PDFs directly instead of previewing them inline, leading to "failed to load PDF" errors inside custom preview frames.
* **The Solution:** Inside cloudinary.utils.js, I modified the uploader to dynamically identify PDF extensions and set `resource_type: "image"` during upload. Additionally, I modified `public_id` configuration to explicitly include the original file extension:
  ```javascript
  const isPdf = ext.toLowerCase() === '.pdf';
  const uploadOptions = {
    resource_type: isPdf ? 'image' : 'auto',
    public_id: `campusvault/${baseName}${ext}`
  };
  ```
  This overrides the delivery header to `Content-Type: application/pdf`, forcing browsers to render the PDF inline inside the native browser reader instead of crashing.

### Case 2: Multi-Profile Concurrent Testing (SessionStorage Migration)
* **The Problem:** Using standard `localStorage` meant that logging in as an Admin in Tab A would automatically overwrite the auth token in Tab B, rendering it impossible to test Admin Moderation flows side-by-side with a Student account in the same browser.
* **The Solution:** I migrated the token extraction, Axios headers, and wishlist trackers from `localStorage` to `sessionStorage` in AuthContext.jsx. This isolated credentials to specific tabs, allowing developers to run Student and Admin sessions concurrently in a split-screen view.

### Case 3: Decoupling Enums via Frontend Mappers (Marketplace Validations)
* **The Problem:** The database model marketplace.model.js enforces strict lowercase/underscore enums (e.g. `'textbook'`, `'like_new'`), whereas the UI dropdowns use capitalized user-friendly text (`"Books"`, `"Like new"`). Directly submitting forms threw Mongoose validation errors.
* **The Solution:** Rather than loosening database constraints or rendering ugly labels in the UI, I introduced bidirectional mapping functions on the frontend:
  * Forms convert UI choices to strict backend enums on submit.
  * Card components translate backend values back to user-friendly UI text upon rendering.
  * Search queries convert category selections to database enums before firing API calls.
  This preserved strict schema validation while keeping the UI clean and polished.
