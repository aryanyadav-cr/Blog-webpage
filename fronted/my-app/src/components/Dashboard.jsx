import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaSearch, FaUserEdit } from "react-icons/fa";
import Nav from "./Nav.jsx";
import { dashboardApi, formatDate, postsApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user: authUser, setUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadDashboard = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        const data = await dashboardApi.get(undefined, { signal });
        setPosts(Array.isArray(data?.posts) ? data.posts : []);
        if (data?.user) {
          setUser(data.user);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load your dashboard.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [setUser]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => p.status === "published").length;
    const drafts = total - published;
    const totalReads = posts.reduce((sum, p) => sum + Number(p.views || 0), 0);
    return [
      { label: "Total stories", value: total },
      { label: "Published", value: published },
      { label: "Drafts", value: drafts },
      { label: "Total reads", value: totalReads.toLocaleString() },
    ];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesStatus =
        filterStatus === "All" ||
        (filterStatus === "Published" && post.status === "published") ||
        (filterStatus === "Draft" && post.status === "draft");
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.category || "").toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [posts, filterStatus, query]);

  const toggleStatus = async (post) => {
    const nextStatus = post.status === "published" ? "draft" : "published";
    setBusyId(post.id);
    setActionError("");
    try {
      const data = await postsApi.updateStatus(post.id, nextStatus);
      setPosts((prev) =>
        prev.map((item) => (item.id === post.id ? data.post : item))
      );
    } catch (err) {
      setActionError(err.message || "Could not update story status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setActionError("");
    try {
      await postsApi.remove(id);
      setPosts((prev) => prev.filter((post) => post.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err.message || "Could not delete story.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      <Nav />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-[#E3DFD7] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A766E]">
              Author Workbench
              {authUser?.fullname ? ` · ${authUser.fullname}` : ""}
            </p>
            <h1 className="mt-1 font-serif text-4xl tracking-tight text-[#191918]">
              Your Stories
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {authUser?.id && (
              <Link
                to={`/user/${authUser.id}`}
                className="inline-flex items-center justify-center rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB]"
              >
                Public profile
              </Link>
            )}
            <Link
              to="/profile/edit"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB]"
            >
              <FaUserEdit className="text-xs text-[#63605A]" />
              Edit profile
            </Link>
            <Link
              to="/write"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
            >
              <FaPlus className="text-[11px]" />
              New story
            </Link>
          </div>
        </div>

        {/* Summary Strip */}
        <section className="mb-10 grid grid-cols-2 divide-y divide-[#E3DFD7] border border-[#E3DFD7] bg-[#F5F2EB]/65 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.label} className="px-5 py-4">
              <p className="text-xs text-[#6B675E]">{stat.label}</p>
              <p className="mt-1 font-serif text-3xl tabular-nums text-[#191918]">
                {loading ? "—" : stat.value}
              </p>
            </div>
          ))}
        </section>

        {actionError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between border-l-2 border-[#9E2A2B] bg-[#F8EFEF] px-4 py-2.5 text-sm text-[#9E2A2B]"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E3DFD7] sm:flex-row sm:items-center">
          <div className="flex items-center gap-6">
            {["All", "Published", "Draft"].map((tab) => {
              const active = filterStatus === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterStatus(tab)}
                  className={`relative py-3 text-sm transition-colors ${
                    active
                      ? "font-medium text-[#191918]"
                      : "text-[#6B675E] hover:text-[#191918]"
                  }`}
                >
                  {tab === "Draft" ? "Drafts" : tab}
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

          <div className="relative mb-3 w-full sm:mb-2 sm:w-64">
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#8A857C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title or topic..."
              aria-label="Filter stories"
              className="w-full rounded-md border border-[#DCD7CD] bg-white py-1.5 pl-8 pr-3 text-sm text-[#191918] placeholder:text-[#8A857C] focus:border-[#1C3D5A] focus:outline-none"
            />
          </div>
        </div>

        {/* Stories Table */}
        {loading ? (
          <div className="space-y-3 py-8">
            <div className="h-12 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-12 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-12 animate-pulse rounded bg-[#EAE6DD]" />
          </div>
        ) : error ? (
          <div className="border-b border-[#E3DFD7] py-14 text-center">
            <p className="font-serif text-2xl text-[#9E2A2B]">
              Could not load your stories.
            </p>
            <p className="mt-1 text-sm text-[#6B675E]">{error}</p>
            <button
              type="button"
              onClick={() => loadDashboard()}
              className="mt-4 rounded-md border border-[#D5D0C5] bg-white px-4 py-1.5 text-sm font-medium text-[#191918] hover:bg-[#F5F2EB]"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="border-b border-[#E3DFD7] py-14 text-center">
            <p className="font-serif text-2xl text-[#191918]">
              You haven&apos;t written any stories yet.
            </p>
            <p className="mt-1 text-sm text-[#6B675E]">
              Start a draft or publish your first essay on Inkwell.
            </p>
            <Link
              to="/write"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] hover:bg-[#152E45]"
            >
              <FaPlus className="text-[11px]" />
              Write your first story
            </Link>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="border-b border-[#E3DFD7] py-14 text-center">
            <p className="font-serif text-2xl text-[#191918]">
              No stories match your filter.
            </p>
            <p className="mt-1 text-sm text-[#6B675E]">
              Try clearing your search or switching tabs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E3DFD7] font-mono text-[11px] uppercase tracking-[0.1em] text-[#7A766E]">
                  <th className="py-3.5 pr-4 font-medium">Title</th>
                  <th className="hidden px-4 py-3.5 font-medium sm:table-cell">
                    Section
                  </th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="hidden px-4 py-3.5 font-medium md:table-cell">
                    Updated
                  </th>
                  <th className="hidden px-4 py-3.5 font-medium md:table-cell">
                    Reads
                  </th>
                  <th className="py-3.5 pl-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DFD7] text-sm">
                {filteredPosts.map((post) => {
                  const isPublished = post.status === "published";
                  const isBusy = busyId === post.id;
                  const confirming = confirmDeleteId === post.id;

                  return (
                    <tr
                      key={post.id}
                      className="transition-colors hover:bg-[#F5F2EB]/60"
                    >
                      <td className="py-4 pr-4">
                        <Link
                          to={`/story/${post.id}`}
                          className="font-medium text-[#191918] hover:text-[#1C3D5A] hover:underline"
                        >
                          {post.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#6B675E] sm:hidden">
                          {post.category} · {formatDate(post.updatedAt || post.createdAt)}
                        </p>
                      </td>

                      <td className="hidden px-4 py-4 text-[#52504A] sm:table-cell">
                        {post.category}
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleStatus(post)}
                          title="Click to toggle Published / Draft"
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#191918] hover:underline disabled:opacity-50"
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isPublished ? "bg-[#2E6F40]" : "bg-[#B7791F]"
                            }`}
                          />
                          {isPublished ? "Published" : "Draft"}
                        </button>
                      </td>

                      <td className="hidden px-4 py-4 font-mono text-xs text-[#6B675E] md:table-cell">
                        {formatDate(post.updatedAt || post.createdAt)}
                      </td>

                      <td className="hidden px-4 py-4 font-mono text-xs tabular-nums text-[#6B675E] md:table-cell">
                        {isPublished ? post.views.toLocaleString() : "—"}
                      </td>

                      <td className="py-4 pl-4 text-right">
                        {confirming ? (
                          <div className="inline-flex items-center gap-3 text-xs font-medium">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(post.id)}
                              className="text-[#9E2A2B] hover:underline disabled:opacity-50"
                            >
                              {isBusy ? "Deleting..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#6B675E] hover:text-[#191918]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-4 text-xs font-medium">
                            <Link
                              to={`/story/${post.id}`}
                              className="text-[#63605A] hover:text-[#191918] hover:underline"
                            >
                              View
                            </Link>
                            <Link
                              to={`/write/${post.id}`}
                              className="text-[#1C3D5A] hover:underline"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(post.id)}
                              className="text-[#7A766E] transition-colors hover:text-[#9E2A2B] disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
