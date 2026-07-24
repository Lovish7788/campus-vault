import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const INITIAL_ITEMS = [
  {
    id: 1,
    title: "Mechanical keyboard",
    price: 1800,
    category: "Electronics",
    condition: "Like new",
    location: "Hostel Block A",
    description: "Compact 75% keyboard with brown switches, perfect for coding sessions.",
    image: "/logo-vector.png",
  },
  {
    id: 2,
    title: "Chemistry lab manual",
    price: 350,
    category: "Books",
    condition: "Good",
    location: "Library plaza",
    description: "Semester 4 lab manual with solved exercises and diagrams.",
    image: "/logo-vector.png",
  },
  {
    id: 3,
    title: "Study table",
    price: 2200,
    category: "Furniture",
    condition: "Fair",
    location: "North hostel",
    description: "Foldable study table with storage shelf and caster wheels.",
    image: "/logo-vector.png",
  },
];

const CATEGORIES = ["All", "Books", "Electronics", "Furniture", "Accessories"];

export default function Marketplace() {
  const { user } = useAuth();
  const location = useLocation();
  const isNewPost = location.pathname.endsWith("/new");
  const [items, setItems] = useState(INITIAL_ITEMS);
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
  const [preview, setPreview] = useState("");

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = `${item.title} ${item.description}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesCategory =
        category === "All" || item.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [category, items, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newItem = {
      id: Date.now(),
      title: form.title,
      price: Number(form.price) || 0,
      category: form.category,
      condition: form.condition,
      location: form.location,
      description: form.description,
      image: preview || "/logo-vector.png",
    };
    setItems((prev) => [newItem, ...prev]);
    setForm({
      title: "",
      price: "",
      category: "Electronics",
      condition: "Good",
      location: "",
      description: "",
    });
    setPreview("");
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
                className="px-5 py-2.5 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
              >
                Publish listing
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
            {filteredItems.length === 0 ? (
              <div className="p-8 text-center bg-white border border-gray-100 shadow-sm rounded-2xl text-ink/50">
                No listings match that search yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredItems.map((item) => (
                  <div key={item.id} className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
                    <img src={item.image} alt={item.title} className="object-cover w-full h-36" />
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold">{item.title}</h3>
                        <span className="text-sm font-semibold text-brand-600">₹{item.price}</span>
                      </div>
                      <p className="mt-2 text-sm text-ink/60">{item.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3 text-xs font-medium text-ink/50">
                        <span className="rounded-full bg-brand-50 px-2.5 py-1">{item.category}</span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">{item.condition}</span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">{item.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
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
