import { useState } from "react";
import { Link } from "react-router-dom";
import { formatDate, getAssetUrl } from "../api.js";

export default function Card({ post, variant = "row" }) {
  const [imgError, setImgError] = useState(false);

  if (!post) return null;

  const postId = post.id || post._id;
  const imageUrl = getAssetUrl(post.coverImage || post.image);
  const dateLabel = formatDate(post.createdAt || post.date);
  const authorName =
    post.authorName ||
    (typeof post.author === "object" ? post.author?.fullname : post.author) ||
    "Unknown author";
  const excerpt = post.description || post.subtitle || "";
  const showImage = Boolean(imageUrl) && !imgError;

  if (variant === "lead") {
    return (
      <article className="group pb-8">
        <Link to={`/story/${postId}`} className="block">
          <div className="mb-5 aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#EAE6DD]">
            {showImage ? (
              <img
                src={imageUrl}
                alt={post.title}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-95"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#7A766E]">
                <span className="font-serif text-3xl">Inkwell</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                  {post.category || "Essay"}
                </span>
              </div>
            )}
          </div>

          <div className="mb-2.5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B675E]">
            <span className="font-medium text-[#1C3D5A]">{post.category}</span>
            {dateLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateLabel}</span>
              </>
            )}
            {post.readTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </>
            )}
          </div>

          <h2 className="font-serif text-3xl leading-[1.14] tracking-tight text-[#191918] transition-colors group-hover:text-[#1C3D5A] sm:text-[40px]">
            {post.title}
          </h2>

          {excerpt && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#52504A]">
              {excerpt}
            </p>
          )}

          <p className="mt-4 text-sm text-[#6B675E]">
            By <span className="font-medium text-[#191918]">{authorName}</span>
          </p>
        </Link>
      </article>
    );
  }

  return (
    <article className="group py-6 first:pt-0">
      <Link
        to={`/story/${postId}`}
        className="grid grid-cols-1 items-start gap-5 sm:grid-cols-12"
      >
        <div className="order-2 space-y-2 sm:order-1 sm:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B675E]">
            <span className="font-medium text-[#1C3D5A]">{post.category}</span>
            {dateLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateLabel}</span>
              </>
            )}
          </div>

          <h3 className="font-serif text-2xl leading-[1.2] tracking-tight text-[#191918] transition-colors group-hover:text-[#1C3D5A]">
            {post.title}
          </h3>

          {excerpt && (
            <p className="line-clamp-2 text-sm leading-relaxed text-[#575550]">
              {excerpt}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1 text-xs text-[#6B675E]">
            <span className="font-medium text-[#191918]">{authorName}</span>
            {post.readTime && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{post.readTime}</span>
              </>
            )}
          </div>
        </div>

        <div className="order-1 aspect-[16/10] overflow-hidden rounded-sm bg-[#EAE6DD] sm:order-2 sm:col-span-4 sm:aspect-[4/3]">
          {showImage ? (
            <img
              src={imageUrl}
              alt={post.title}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-serif text-sm text-[#7A766E]">
              {post.category || "Inkwell"}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}
