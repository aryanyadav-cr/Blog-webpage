export const BLOG_POSTS = [
  {
    id: 1,
    title: "The Art of Quiet Productivity in a Loud World",
    category: "Philosophy",
    readTime: "5 min read",
    date: "Dec 12, 2026",
    author: "Julian Vance",
    authorRole: "Essayist & Designer",
    featured: true,
    description:
      "In an era defined by constant notifications and the pressure to perform, true focus requires the intentional curation of silence.",
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80",
    content: [
      "Modern knowledge work rarely fails from a lack of tools. More often, it buckles under the weight of uninterrupted context switching—a hundred small interruptions masquerading as urgency.",
      "Quiet productivity is not about retreating from ambition. It is about designing deliberate buffers around your best thinking hours so depth has room to compound over weeks rather than fragments.",
      "Consider the structure of an ordinary morning. Before a single original sentence is written, many people have already checked three feeds, skimmed two messaging channels, and reacted to someone else's priorities. By 9:30 a.m., attention is already fractured.",
      "Start with a single protected block before opening any inbox. When attention is guarded early in the day, the rest of your schedule requires half the effort to feel complete."
    ]
  },
  {
    id: 2,
    title: "React Basics: Thinking in Composable State",
    category: "Technology",
    readTime: "6 min read",
    date: "Dec 10, 2026",
    author: "Elena Rostova",
    authorRole: "Frontend Architect",
    featured: false,
    description:
      "A practical look at component boundaries, predictable data flow, and keeping UI state as small as possible.",
    image:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    content: [
      "The biggest leap when learning React isn't memorizing hooks—it's learning to derive as much UI as possible directly from existing props and state.",
      "Every redundant piece of state is an invitation for components to drift out of sync. Before reaching for another effect or synchronization helper, ask whether the value can simply be calculated during render.",
      "When components stay small and single-purpose, refactoring stops feeling fragile and starts feeling modular."
    ]
  },
  {
    id: 3,
    title: "Editorial Restraint in Modern Interfaces",
    category: "Design",
    readTime: "4 min read",
    date: "Dec 08, 2026",
    author: "Marcus Chen",
    authorRole: "Product Designer",
    featured: false,
    description:
      "Why typographic rhythm, clear proportions, and honest whitespace outlast decorative visual trends.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    content: [
      "Great visual design usually comes from knowing what to leave out. Consistent spacing scales, clear type hierarchy, and restrained contrast do more work than heavy shadows or glowing accents.",
      "Pair expressive serif headings with crisp sans-serif copy and quiet 1px rules to create immediate structure without visual noise.",
      "When every element earns its place on the page, users notice the clarity—even if they can't immediately name why the interface feels calm."
    ]
  },
  {
    id: 4,
    title: "A Practical Guide to Resilient Node.js APIs",
    category: "Backend",
    readTime: "7 min read",
    date: "Dec 05, 2026",
    author: "Devon Brooks",
    authorRole: "Systems Engineer",
    featured: false,
    description:
      "Building predictable backend services with strict validation boundaries, clear error contracts, and graceful shutdowns.",
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    content: [
      "Scalable backends are rarely built on clever tricks; they rely on boring, consistent contracts at every network boundary.",
      "Validate inputs early, return structured error payloads that clients can actually act upon, and handle SIGTERM cleanly so in-flight requests finish before a deploy swaps containers.",
      "Instrument p95 and p99 latency early—averages hide the slowest experiences your users feel."
    ]
  },
  {
    id: 5,
    title: "Why Long-Form Writing Still Matters",
    category: "Culture",
    readTime: "5 min read",
    date: "Dec 02, 2026",
    author: "Clara Novak",
    authorRole: "Managing Editor",
    featured: false,
    description:
      "Short posts spark curiosity, but thoughtful essays build lasting trust. How independent writers are reclaiming depth.",
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    content: [
      "Algorithms reward speed, yet readers remember clarity. Long-form essays give ideas the scaffolding needed to survive beyond a single afternoon scroll.",
      "Writing in full paragraphs forces you to test whether an argument actually holds together when stripped of punchy phrasing.",
      "The best publications feel less like a feed and more like a quiet table where thoughtful people leave notes worth returning to."
    ]
  },
  {
    id: 6,
    title: "Notes on Designing Calm Workspaces",
    category: "Design",
    readTime: "4 min read",
    date: "Nov 28, 2026",
    author: "Soren Lindqvist",
    authorRole: "Studio Lead",
    featured: false,
    description:
      "From natural desk lighting to quiet software canvases, small environmental cues shape the quality of everything we make.",
    image:
      "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=1200&q=80",
    content: [
      "Every visual element in a workspace competes for a small slice of working memory. Removing non-essential chrome lets the work itself take center stage.",
      "Great writing tools feel almost invisible until the moment you need them."
    ]
  }
];
