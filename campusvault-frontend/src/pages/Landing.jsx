import React from "react";
import { Link } from "react-router-dom";

// Small ring of "punch holes" — CampusVault's signature motif, standing in
// for loose-leaf notebook paper. Positioned around a circle of given radius.
function HoleRing({ radius = 130, count = 10, color = "bg-brand-200" }) {
  const holes = Array.from({ length: count });
  return (
    <div className="absolute inset-0 pointer-events-none">
      {holes.map((_, i) => {
        const angle = (i / count) * 2 * Math.PI;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const size = i % 3 === 0 ? "w-4 h-4" : "w-2.5 h-2.5";
        return (
          <span
            key={i}
            className={`absolute rounded-full ${size} ${color}`}
            style={{
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              transform: "translate(-50%, -50%)",
            }}
          />
        );
      })}
    </div>
  );
}

const RESOURCES = [
  {
    tag: "CSE304 · Notes",
    title: "Operating Systems — Unit 1-5 Notes",
    meta: "Free · 4.9",
    color: "bg-brand-500",
  },
  {
    tag: "ECO101 · Book",
    title: "Principles of Microeconomics, 6th Ed.",
    meta: "₹350 · 4.7",
    color: "bg-accent-pink",
  },
  {
    tag: "PHY210 · PYQs",
    title: "Previous Year Papers, 2019-2024",
    meta: "Free · 5.0",
    color: "bg-ink",
  },
];

const FEATURES = [
  {
    title: "Verified .edu access",
    body: "Every account is tied to a real campus email, so listings stay inside your university.",
    style: "bg-brand-500 text-white",
  },
  {
    title: "Peer-to-peer marketplace",
    body: "Sell, swap, or give away notes, books, and dorm gear to students on your own campus.",
    style: "bg-white text-ink border border-brand-100",
  },
  {
    title: "Campus admin tools",
    body: "Universities moderate content, manage notices, and see what's actually getting used.",
    style: "bg-accent-pink/10 text-accent-pink-dark",
  },
];

export default function Landing() {
  return (
    <div className="overflow-hidden font-body text-ink">
      {/* Top nav */}
      <header className="flex items-center justify-between max-w-6xl px-6 py-6 mx-auto">
        <div className="flex items-center gap-2 text-xl font-display font-bold text-ink">
          <img src="/logo-vector.png" alt="CampusVault logo" className="w-8 h-8 rounded-full" />
          <span>
            Campus<span className="text-brand-500">Vault</span>
          </span>
        </div>
        <nav className="items-center hidden gap-8 text-sm font-medium md:flex text-ink/70">
          <a href="#resources" className="hover:text-ink">Browse resources</a>
          <a href="#universities" className="hover:text-ink">For universities</a>
          <a href="#contributors" className="hover:text-ink">Become a contributor</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-ink/70 hover:text-ink">
            Log in
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
          >
            Sign up free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative max-w-6xl px-6 pt-8 pb-20 mx-auto md:pt-16">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-display font-bold leading-tight md:text-5xl">
              Every campus resource,
              <span className="text-brand-500"> one verified vault.</span>
            </h1>
            <p className="max-w-md mt-5 text-base leading-relaxed text-ink/60">
              Notes, textbooks, past papers and dorm essentials — shared
              student to student, moderated by your own university.
            </p>
            <div className="flex flex-col gap-3 mt-8 sm:flex-row">
              <Link
                to="/register"
                className="px-6 py-3 text-sm font-semibold text-center text-white rounded-full bg-brand-500 hover:bg-brand-600"
              >
                Get started free
              </Link>
              <a
                href="#universities"
                className="px-6 py-3 text-sm font-semibold text-center border rounded-full border-ink/15 text-ink hover:bg-gray-50"
              >
                I'm a university admin
              </a>
            </div>
            <div className="flex gap-8 mt-10 font-mono text-xs text-ink/50">
              <div>
                <p className="text-lg font-semibold text-ink">120+</p>
                campuses
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">45K</p>
                resources shared
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">4.8★</p>
                avg. rating
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center h-80 md:h-96">
            <HoleRing radius={150} count={14} />
            <div className="relative flex items-center justify-center bg-brand-500 rounded-full w-60 h-60 md:w-72 md:h-72">
              <img src="/logo.png" alt="CampusVault" className="object-contain w-40 h-40 rounded-full bg-white/90 p-3 md:w-48 md:h-48" />
            </div>
            <div className="absolute px-4 py-3 -translate-x-1/2 bg-white shadow-lg -bottom-2 left-1/2 md:left-0 md:translate-x-0 rounded-xl">
              <p className="font-mono text-[11px] text-brand-600">CSE304 · Notes</p>
              <p className="text-sm font-medium">Uploaded 2 min ago</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending resources */}
      <section id="resources" className="max-w-6xl px-6 py-16 mx-auto">
        <h2 className="text-2xl font-display font-bold text-center">
          Trending on campus
        </h2>
        <p className="mt-2 text-sm text-center text-ink/50">
          What students on CampusVault are downloading this week
        </p>
        <div className="grid gap-6 mt-10 md:grid-cols-3">
          {RESOURCES.map((r) => (
            <div
              key={r.title}
              className="p-5 transition bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md"
            >
              <div className={`h-28 rounded-xl ${r.color} mb-4`} />
              <p className="font-mono text-[11px] text-brand-600">{r.tag}</p>
              <h3 className="mt-1 text-base font-semibold leading-snug">
                {r.title}
              </h3>
              <p className="mt-2 text-sm text-ink/50">{r.meta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature pills */}
      <section className="px-6 py-16 bg-brand-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-display font-bold text-center">
            Built for the way campus actually works
          </h2>
          <div className="grid gap-5 mt-10 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className={`p-6 rounded-2xl ${f.style}`}>
                <h3 className="text-base font-display font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm opacity-90">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For universities */}
      <section id="universities" className="max-w-6xl px-6 py-20 mx-auto">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="flex justify-center order-2 md:order-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="w-24 h-24 rounded-2xl bg-brand-100" />
              <div className="mt-8 rounded-2xl w-24 h-24 bg-accent-pink/20" />
              <div className="rounded-2xl w-24 h-24 bg-ink/10" />
              <div className="mt-8 rounded-2xl w-24 h-24 bg-brand-500" />
            </div>
          </div>
          <div className="order-1 md:order-2">
            <h2 className="text-2xl font-display font-bold">
              Give your university a control room
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              Approve listings, publish official notices, and see which
              resources your students actually use — all from one
              white-labeled dashboard built for your campus.
            </p>
            <Link
              to="/register"
              className="inline-block px-6 py-3 mt-6 text-sm font-semibold text-white rounded-full bg-brand-500 hover:bg-brand-600"
            >
              Request a campus demo
            </Link>
          </div>
        </div>
      </section>

      {/* Become a contributor */}
      <section id="contributors" className="max-w-6xl px-6 py-16 mx-auto">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-display font-bold">
              Share your notes, build your name
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              Top contributors get featured on their campus page and earn
              CampusCoins toward Pro perks — every upload helps the next
              junior in your course.
            </p>
            <Link
              to="/register"
              className="inline-block px-6 py-3 mt-6 text-sm font-semibold border rounded-full border-ink/15 text-ink hover:bg-gray-50"
            >
              Start contributing
            </Link>
          </div>
          <div className="relative flex items-center justify-center h-64">
            <HoleRing radius={110} count={10} />
            <div className="flex items-center justify-center rounded-full w-44 h-44 bg-accent-pink">
              <span className="text-4xl font-display font-bold text-white/90">✎</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="px-6 py-16 notebook-holes">
        <div className="max-w-4xl px-8 py-12 mx-auto text-center bg-brand-500 rounded-3xl">
          <h2 className="text-2xl font-display font-bold text-white md:text-3xl">
            Your campus, organized.
          </h2>
          <p className="mt-2 text-sm text-white/80">
            Free for students. Set up in a week for universities.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-3 mt-6 text-sm font-semibold rounded-full bg-white text-brand-600 hover:bg-brand-50"
          >
            Create free account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 border-t border-gray-100">
        <div className="grid max-w-6xl gap-8 mx-auto md:grid-cols-4">
          <div>
            <span className="text-lg font-display font-bold">
              Campus<span className="text-brand-500">Vault</span>
            </span>
            <p className="mt-2 text-sm text-ink/50">
              One verified vault per campus.
            </p>
          </div>
          {[
            { title: "Product", links: ["Browse resources", "Marketplace", "Lost & found"] },
            { title: "For universities", links: ["Admin dashboard", "Pricing", "Request a demo"] },
            { title: "Company", links: ["About", "Support", "Contact"] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold">{col.title}</p>
              <ul className="mt-3 space-y-2 text-sm text-ink/50">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link to="/register" className="hover:text-ink">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 text-xs text-center text-ink/40">
          © {new Date().getFullYear()} CampusVault. Built for verified .edu users.
        </p>
      </footer>
    </div>
  );
}
