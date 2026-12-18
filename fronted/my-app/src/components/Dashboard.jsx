import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaSearch } from "react-icons/fa";
import Nav from "./Nav.jsx";

const INITIAL_POSTS = [
  {
    id: 1,
    title: "React for beginners: Thinking in Composable UI",
    category: "Technology",
    status: "Published",
    date: "Sep 20, 2026",
    views: "1,420",
  },
  {
    id: 2,
    title: "Writing ideas for calmer mornings",
    category: "Essay",
    status: "Draft",
    date: "Sep 18, 2026",
    views: "—",
  },
  {
    id: 3,
    title: "Travel journal: Autumn across Kyoto",
    category: "Culture",
    status: "Published",
    date: "Sep 12, 2026",
    views: "920",
  },
  {
    id: 4,
    title: "Editorial restraint in modern product interfaces",
    category: "Design",
    status: "Published",
    date: "Sep 04, 2026",
    views: "2,110",
  },
  {
    id: 5,
    title: "API rate limiting patterns in Node.js",
    category: "Backend",
    status: "Draft",
    date: "Aug 29, 2026",
    views: "—",
  },
];

export default function Dashboard() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [filterStatus, setFilterStatus] = useState("All");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => p.status === "Published").length;
    const drafts = total - published;
    return [
      { label: "Total stories", value: total },
      { label: "Published", value: published },
      { label: "Drafts", value: drafts },
      { label: "30-day reads", value: "4,450" },
    ];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesStatus =
        filterStatus === "All" || post.status === filterStatus;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [posts, filterStatus, query]);

  const toggleStatus = (id) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              status: post.status === "Published" ? "Draft" : "Published",
              views: post.status === "Draft" ? "1" : "—",
            }
          : post
      )
    );
  };

  const handleDelete = (id) => {
    setPosts((prev) => prev.filter((post) => post.id !== id));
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
            </p>
            <h1 className="mt-1 font-serif text-4xl tracking-tight text-[#191918]">
              Your Stories
            </h1>
          </div>

          <Link
            to="/write"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
          >
            <FaPlus className="text-[11px]" />
            New story
          </Link>
        </div>

        {/* Summary Strip */}
        <section className="mb-10 grid grid-cols-2 divide-y divide-[#E3DFD7] border border-[#E3DFD7] bg-[#F5F2EB]/65 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.label} className="px-5 py-4">
              <p className="text-xs text-[#6B675E]">{stat.label}</p>
              <p className="mt-1 font-serif text-3xl tabular-nums text-[#191918]">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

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
        {filteredPosts.length === 0 ? (
          <div className="border-b border-[#E3DFD7] py-14 text-center">
            <p className="font-serif text-2xl text-[#191918]">
              No stories match your filter.
            </p>
            <p className="mt-1 text-sm text-[#6B675E]">
              Try clearing your search or writing a new piece.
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
                {filteredPosts.map((post) => (
                  <tr
                    key={post.id}
                    className="transition-colors hover:bg-[#F5F2EB]/60"
                  >
                    <td className="py-4 pr-4">
                      <p className="font-medium text-[#191918]">{post.title}</p>
                      <p className="mt-0.5 text-xs text-[#6B675E] sm:hidden">
                        {post.category} · {post.date}
                      </p>
                    </td>

                    <td className="hidden px-4 py-4 text-[#52504A] sm:table-cell">
                      {post.category}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(post.id)}
                        title="Click to toggle Published / Draft"
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#191918] hover:underline"
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            post.status === "Published"
                              ? "bg-[#2E6F40]"
                              : "bg-[#B7791F]"
                          }`}
                        />
                        {post.status}
                      </button>
                    </td>

                    <td className="hidden px-4 py-4 font-mono text-xs text-[#6B675E] md:table-cell">
                      {post.date}
                    </td>

                    <td className="hidden px-4 py-4 font-mono text-xs tabular-nums text-[#6B675E] md:table-cell">
                      {post.views}
                    </td>

                    <td className="py-4 pl-4 text-right">
                      <div className="inline-flex items-center gap-4 text-xs font-medium">
                        <Link
                          to="/write"
                          className="text-[#1C3D5A] hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(post.id)}
                          className="text-[#7A766E] transition-colors hover:text-[#9E2A2B]"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
