import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getActiveListings, createListing } from "../api/marketplace";
import Loader from "../components/Loader";

const CATEGORIES = ["All", "Books", "Electronics", "Furniture", "Accessories"];

const MAP_CATEGORY_TO_BACKEND = {
  "Books": "textbook",
  "Electronics": "electronics",
  "Furniture": "furniture",
  "Accessories": "clothing" // maps to clothing/other schema enums
};

const MAP_CONDITION_TO_BACKEND = {
  "Like new": "like_new",
  "Good": "good",
  "Fair": "fair"
};

const MAP_CATEGORY_TO_FRONTEND = {
  "textbook": "Books",
  "electronics": "Electronics",
  "furniture": "Furniture",
  "clothing": "Accessories",
  "other": "Accessories"
};

const MAP_CONDITION_TO_FRONTEND = {
  "new": "Like new",
  "like_new": "Like new",
  "good": "Good",
  "fair": "Fair"
};

export default function Marketplace() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isNewPost = location.pathname.endsWith("/new");
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  
  const [form, setForm] = useState({
    title: "",
    price: "",
    category: "Electronics",
    condition: "Good",
    location: "",
    description: "",
  });
  
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  // Fetch active items from backend
  useEffect(() => {
    if (isNewPost) return;
    
    let ignore = false;
    setLoading(true);
    setError("");

    async function load() {
      try {
        const { data } = await getActiveListings({
          search: search || undefined,
          category: category === "All" ? undefined : MAP_CATEGORY_TO_BACKEND[category],
        });
        if (!ignore) {
          setItems(data?.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setItems([]);
          setError(err.response?.data?.message || "Failed to load marketplace items.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    const t = setTimeout(load, 300); // debounce API requests
    return () => {
      ignore = true;
      clearTimeout(t);
    };
  }, [search, category, isNewPost]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("price", form.price);
      formData.append("category", MAP_CATEGORY_TO_BACKEND[form.category] || form.category);
      formData.append("condition", MAP_CONDITION_TO_BACKEND[form.condition] || form.condition);
      formData.append("location", form.location);
      formData.append("description", form.description);
      if (file) {
        formData.append("images", file);
      }

      await createListing(formData);
      
      setForm({
        title: "",
        price: "",
        category: "Electronics",
        condition: "Good",
        location: "",
        description: "",
      });
      setPreview("");
      setFile(null);
      
      // Redirect to browse view
      navigate("/app/marketplace");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Marketplace</h1>
          <p className="mt-1 text-sm text-ink/50">
            Buy, sell, and swap items with your campus community.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/app/marketplace"
            className={`px-4 py-2 text-sm font-semibold rounded-full border border-ink/15 hover:bg-gray-50 ${
              !isNewPost ? "bg-brand-50 text-brand-600" : "text-ink"
            }`}
          >
            Browse items
          </Link>
          <Link
            to="/app/marketplace/new"
            className={`px-4 py-2 text-sm font-semibold rounded-full ${
              isNewPost
                ? "bg-brand-500 text-white"
                : "bg-white text-ink border border-ink/15 hover:bg-gray-50"
            }`}
          >
            Post an item
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 mt-4 text-sm rounded-lg text-accent-pink-dark bg-accent-pink/10">
          {error}
        </div>
      )}

      <div className="grid gap-6 mt-8 lg:grid-cols-[1.2fr_0.8fr]">
        {isNewPost ? (
          <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <h2 className="text-lg font-display font-semibold">List a new item</h2>
            <p className="mt-1 text-sm text-ink/50">
              Add a clear photo and details so students can find it quickly.
            </p>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block mb-1 text-sm font-medium text-ink/70">Title</label>
                  <input
                    name="title"
                    required
                    value={form.title}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-ink/70">Price (₹)</label>
                  <input
                    name="price"
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block mb-1 text-sm font-medium text-ink/70">Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-ink/70">Condition</label>
                  <select
                    name="condition"
                    value={form.condition}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                  >
                    <option value="Like new">Like new</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-ink/70">Location</label>
                <input
                  name="location"
                  required
                  value={form.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-ink/70">Description</label>
                <textarea
                  name="description"
                  required
                  rows="3"
                  value={form.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-ink/70">Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  className="w-full text-sm text-ink/60 file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-600"
                />
                {preview ? (
                  <img src={preview} alt="Preview" className="h-28 w-full mt-3 rounded-xl object-cover" />
                ) : null}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60"
              >
                {submitting ? "Publishing listing..." : "Publish listing"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 p-4 bg-white border border-gray-100 shadow-sm rounded-2xl md:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by item name or description"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            
            {loading ? (
              <Loader />
            ) : items.length === 0 ? (
              <div className="p-8 text-center bg-white border border-gray-100 shadow-sm rounded-2xl text-ink/50">
                No listings match that search yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((item) => {
                  const imageUrl = item.images && item.images.length > 0 ? item.images[0] : "/logo-vector.png";
                  return (
                    <div key={item._id} className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
                      <img src={imageUrl} alt={item.title} className="object-cover w-full h-36" />
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-semibold">{item.title}</h3>
                          <span className="text-sm font-semibold text-brand-600">₹{item.price}</span>
                        </div>
                        <p className="mt-2 text-sm text-ink/60">{item.description}</p>
                        <div className="flex flex-wrap gap-2 mt-3 text-xs font-medium text-ink/50">
                          <span className="rounded-full bg-brand-50 px-2.5 py-1">
                            {MAP_CATEGORY_TO_FRONTEND[item.category] || item.category}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2.5 py-1">
                            {MAP_CONDITION_TO_FRONTEND[item.condition] || item.condition}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2.5 py-1">{item.location}</span>
                        </div>
                        <p className="mt-3 text-xs text-ink/40">
                          Seller: {item.seller?.name || "Anonymous student"} ({item.seller?.email || ""})
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <h2 className="text-lg font-display font-semibold">How it works</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink/60">
              <li>• Upload a photo and a fair price.</li>
              <li>• Mention your hostel or campus block for faster pickup.</li>
              <li>• Message the seller directly once your interest is confirmed.</li>
            </ul>
          </div>
          <div className="p-5 bg-brand-50 border border-brand-100 rounded-2xl">
            <p className="text-sm font-semibold text-brand-700">{user?.name || "Student"}</p>
            <p className="mt-1 text-sm text-brand-700/80">
              Your campus marketplace is ready for the next good deal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

