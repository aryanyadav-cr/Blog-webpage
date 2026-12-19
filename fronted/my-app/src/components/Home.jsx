import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaSearch, FaTimes } from "react-icons/fa";
import Card from "./Card.jsx";
import Nav from "./Nav.jsx";
import { postsApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([{ name: "All", count: 0 }]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchPosts = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        const data = await postsApi.list(
          {
            category: selectedCategory === "All" ? undefined : selectedCategory,
            q: debouncedQuery || undefined,
          },
          { signal }
        );
        setPosts(Array.isArray(data?.posts) ? data.posts : []);
        setCategories(
          Array.isArray(data?.categories) && data.categories.length > 0
            ? data.categories
            : [{ name: "All", count: 0 }]
        );
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load stories.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [selectedCategory, debouncedQuery]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(controller.signal);
    return () => controller.abort();
  }, [fetchPosts]);

  const isFiltered = selectedCategory !== "All" || Boolean(debouncedQuery);
  const showLead = !isFiltered && posts.length > 0;
  const leadPost = showLead ? posts[0] : null;
  const listPosts = leadPost ? posts.slice(1) : posts;
  const totalPublished = categories.find((c) => c.name === "All")?.count || 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#191918]">
      <Nav />

      {/* Editorial Publication Header */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E3DFD7] pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A766E]">
              Vol. IV · December 2026
            </p>
            <h1 className="mt-1.5 font-serif text-4xl leading-tight tracking-tight text-[#191918] sm:text-5xl">
              Essays, engineering notes, and quiet craft.
            </h1>
          </div>

          <div className="relative w-full md:w-64">
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#8A857C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stories..."
              aria-label="Search stories"
              className="w-full rounded-md border border-[#DCD7CD] bg-white py-2 pl-8 pr-8 text-sm text-[#191918] placeholder:text-[#8A857C] focus:border-[#1C3D5A] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#7A766E] hover:text-[#191918]"
              >
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-6 overflow-x-auto border-b border-[#E3DFD7] text-sm">
          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`relative shrink-0 py-3 transition-colors ${
                  active
                    ? "font-medium text-[#191918]"
                    : "text-[#6B675E] hover:text-[#191918]"
                }`}
              >
                {cat.name}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1C3D5A]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Front Page Grid */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="space-y-6">
                <div className="aspect-[16/9] w-full animate-pulse rounded-sm bg-[#EAE6DD]" />
                <div className="h-6 w-1/3 animate-pulse rounded bg-[#EAE6DD]" />
                <div className="h-10 w-3/4 animate-pulse rounded bg-[#EAE6DD]" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#EAE6DD]" />
              </div>
            ) : error ? (
              <div className="border border-[#E3DFD7] bg-[#F8EFEF] px-6 py-10 text-center">
                <p className="font-serif text-2xl text-[#9E2A2B]">
                  Unable to load stories.
                </p>
                <p className="mt-1 text-sm text-[#6B675E]">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchPosts()}
                  className="mt-4 rounded-md border border-[#D5D0C5] bg-white px-4 py-1.5 text-sm font-medium text-[#191918] transition-colors hover:bg-[#FAF8F4]"
                >
                  Try again
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="border border-[#E3DFD7] bg-[#F5F2EB] px-6 py-12 text-center">
                {totalPublished === 0 && !isFiltered ? (
                  <>
                    <p className="font-serif text-2xl text-[#191918]">
                      No stories published yet.
                    </p>
                    <p className="mt-1 text-sm text-[#6B675E]">
                      Open the editor to write and publish the first piece.
                    </p>
                    <Link
                      to="/write"
                      className="mt-4 inline-block rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
                    >
                      Write a story
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="font-serif text-2xl text-[#191918]">
                      No stories match that filter.
                    </p>
                    <p className="mt-1 text-sm text-[#6B675E]">
                      Clear your search query or return to all sections.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory("All");
                        setSearchQuery("");
                      }}
                      className="mt-4 rounded-md border border-[#D5D0C5] bg-white px-4 py-1.5 text-sm font-medium text-[#191918] transition-colors hover:bg-[#FAF8F4]"
                    >
                      Show all stories
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div>
                {leadPost && (
                  <div className="border-b border-[#E3DFD7]">
                    <Card post={leadPost} variant="lead" />
                  </div>
                )}

                {listPosts.length > 0 && (
                  <div
                    className={`divide-y divide-[#E3DFD7] ${
                      leadPost ? "pt-4" : ""
                    }`}
                  >
                    {listPosts.map((post) => (
                      <Card key={post.id} post={post} variant="row" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Editorial Sidebar */}
          <aside className="space-y-10 lg:col-span-4 lg:border-l lg:border-[#E3DFD7] lg:pl-8">
            {/* Writer Invitation */}
            <section className="border border-[#E3DFD7] bg-[#F3F0E9] p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1C3D5A]">
                Submissions Open
              </p>
              <h2 className="mt-2 font-serif text-2xl leading-snug text-[#191918]">
                Have an essay worth lingering over?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#575550]">
                Draft in a distraction-free editor and publish directly to your
                Inkwell profile.
              </p>
              <Link
                to="/write"
                className="mt-5 inline-block rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
              >
                Open the editor
              </Link>
            </section>

            {/* Topics Directory */}
            <section>
              <h2 className="border-b border-[#191918] pb-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#191918]">
                Topics
              </h2>
              {categories.filter((c) => c.name !== "All").length === 0 ? (
                <p className="mt-3 text-xs text-[#7A766E]">
                  Topics appear here as stories are published.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-[#E3DFD7]">
                  {categories
                    .filter((c) => c.name !== "All")
                    .map((cat) => (
                      <li key={cat.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(cat.name)}
                          className={`flex w-full items-center justify-between py-2.5 text-sm transition-colors hover:text-[#1C3D5A] ${
                            selectedCategory === cat.name
                              ? "font-medium text-[#1C3D5A]"
                              : "text-[#52504A]"
                          }`}
                        >
                          <span>{cat.name}</span>
                          <span className="font-mono text-xs text-[#8A857C]">
                            {cat.count}
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E3DFD7] bg-[#F5F2EB]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 text-sm text-[#63605A] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-serif text-xl text-[#191918]">Inkwell</span>
            <p className="mt-1 text-xs text-[#7A766E]">
              An independent space for long-form essays and technical craft.
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs">
            <Link to="/" className="hover:text-[#191918]">
              Front Page
            </Link>
            <Link to="/write" className="hover:text-[#191918]">
              Write
            </Link>
            <Link to="/dashboard" className="hover:text-[#191918]">
              Dashboard
            </Link>
            {user ? (
              <Link to="/profile/edit" className="hover:text-[#191918]">
                Profile
              </Link>
            ) : (
              <Link to="/login" className="hover:text-[#191918]">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
