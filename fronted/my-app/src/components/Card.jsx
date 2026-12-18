import { useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_POST = {
  id: 1,
  title: "The Art of Quiet Productivity in a Loud World",
  category: "Philosophy",
  readTime: "5 min read",
  date: "Dec 12, 2026",
  author: "Julian Vance",
  description:
    "In an era defined by constant notifications and the pressure to perform, true focus requires the intentional curation of silence.",
  image:
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80",
};

export default function Card({ post = DEFAULT_POST, variant = "row" }) {
  const [imgError, setImgError] = useState(false);

  if (variant === "lead") {
    return (
      <article className="group pb-8">
        <Link to={`/story/${post.id}`} className="block">
          <div className="mb-5 aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#EAE6DD]">
            {!imgError ? (
              <img
                src={post.image}
                alt={post.title}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-95"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-2xl text-[#7A766E]">
                Inkwell
              </div>
            )}
          </div>

          <div className="mb-2.5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B675E]">
            <span className="font-medium text-[#1C3D5A]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.date}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>

          <h2 className="font-serif text-3xl leading-[1.14] tracking-tight text-[#191918] transition-colors group-hover:text-[#1C3D5A] sm:text-[40px]">
            {post.title}
          </h2>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#52504A]">
            {post.description}
          </p>

          <p className="mt-4 text-sm text-[#6B675E]">
            By <span className="font-medium text-[#191918]">{post.author}</span>
          </p>
        </Link>
      </article>
    );
  }

  return (
    <article className="group py-6 first:pt-0">
      <Link
        to={`/story/${post.id}`}
        className="grid grid-cols-1 items-start gap-5 sm:grid-cols-12"
      >
        <div className="order-2 space-y-2 sm:order-1 sm:col-span-8">
          <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B675E]">
            <span className="font-medium text-[#1C3D5A]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.date}</span>
          </div>

          <h3 className="font-serif text-2xl leading-[1.2] tracking-tight text-[#191918] transition-colors group-hover:text-[#1C3D5A]">
            {post.title}
          </h3>

          <p className="line-clamp-2 text-sm leading-relaxed text-[#575550]">
            {post.description}
          </p>

          <div className="flex items-center gap-2 pt-1 text-xs text-[#6B675E]">
            <span className="font-medium text-[#191918]">{post.author}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{post.readTime}</span>
          </div>
        </div>

        <div className="order-1 aspect-[16/10] overflow-hidden rounded-sm bg-[#EAE6DD] sm:order-2 sm:col-span-4 sm:aspect-[4/3]">
          {!imgError ? (
            <img
              src={post.image}
              alt={post.title}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-serif text-sm text-[#7A766E]">
              Inkwell
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
