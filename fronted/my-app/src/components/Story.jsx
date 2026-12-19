import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaPen } from "react-icons/fa";
import Nav from "./Nav.jsx";
import { formatDate, getAssetUrl, postsApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Story() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);

  const fetchStory = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      setImgError(false);
      try {
        const data = await postsApi.get(id, undefined, { signal });
        setPost(data.post);
        setRelated(Array.isArray(data.related) ? data.related : []);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError({
          status: err.status,
          message: err.message || "Could not load this story.",
        });
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchStory(controller.signal);
    return () => controller.abort();
  }, [fetchStory]);

  const coverUrl = post?.coverImage ? getAssetUrl(post.coverImage) : "";
  const authorAvatarUrl = post?.author?.avatar ? getAssetUrl(post.author.avatar) : "";
  const isOwner = Boolean(user && post && user.id === post.authorId);

  const paragraphs = post?.content
    ? post.content
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      <Nav />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
          >
            <FaArrowLeft className="text-xs" />
            Back to front page
          </Link>

          {isOwner && (
            <Link
              to={`/write/${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#1C3D5A] transition-colors hover:bg-[#F5F2EB]"
            >
              <FaPen className="text-[10px]" />
              Edit story
            </Link>
          )}
        </div>

        {loading ? (
          <div className="mt-8 space-y-5">
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-12 w-5/6 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-6 w-2/3 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="aspect-[16/9] w-full animate-pulse rounded-sm bg-[#EAE6DD]" />
          </div>
        ) : error ? (
          <div className="mt-10 border border-[#E3DFD7] bg-[#F5F2EB] px-6 py-14 text-center">
            <h1 className="font-serif text-3xl text-[#191918]">
              {error.status === 404 ? "Story not found" : "Unable to load story"}
            </h1>
            <p className="mt-2 text-sm text-[#6B675E]">{error.message}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {error.status !== 404 && (
                <button
                  type="button"
                  onClick={() => fetchStory()}
                  className="rounded-md border border-[#D5D0C5] bg-white px-4 py-2 text-sm font-medium text-[#191918] hover:bg-[#FAF8F4]"
                >
                  Try again
                </button>
              )}
              <Link
                to="/"
                className="rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] hover:bg-[#152E45]"
              >
                Return home
              </Link>
            </div>
          </div>
        ) : (
          post && (
            <>
              <article className="mt-8">
                <header className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B675E]">
                    <span className="font-medium text-[#1C3D5A]">
                      {post.category}
                    </span>
                    {post.status === "draft" && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="rounded bg-[#F3E8D2] px-1.5 py-0.5 text-[#8A5A10]">
                          Draft Preview
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(post.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                    {post.status === "published" && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {post.views.toLocaleString()}{" "}
                          {post.views === 1 ? "read" : "reads"}
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#191918] sm:text-5xl">
                    {post.title}
                  </h1>

                  {post.subtitle && (
                    <p className="text-lg leading-relaxed text-[#52504A] sm:text-xl">
                      {post.subtitle}
                    </p>
                  )}

                  <div className="flex items-center gap-3 border-y border-[#E3DFD7] py-4 text-sm">
                    {authorAvatarUrl ? (
                      <img
                        src={authorAvatarUrl}
                        alt={post.authorName}
                        className="h-9 w-9 rounded-full border border-[#D5D0C5] object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C3D5A] text-xs font-medium text-[#FAF8F4]">
                        {post.authorName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      {post.authorId ? (
                        <Link
                          to={`/user/${post.authorId}`}
                          className="font-medium text-[#191918] hover:text-[#1C3D5A] hover:underline"
                        >
                          {post.authorName}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#191918]">
                          {post.authorName}
                        </span>
                      )}
                      {post.author?.bio && (
                        <p className="text-xs text-[#6B675E]">
                          {post.author.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </header>

                {coverUrl && !imgError && (
                  <figure className="my-8">
                    <div className="aspect-[16/9] overflow-hidden rounded-sm bg-[#EAE6DD]">
                      <img
                        src={coverUrl}
                        alt={post.title}
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </figure>
                )}

                <div className="mx-auto mt-8 max-w-[65ch] space-y-6 font-serif text-[20px] leading-[1.7] text-[#242321]">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {post.tags && post.tags.length > 0 && (
                  <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E3DFD7] pt-6">
                    <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A766E]">
                      Tags
                    </span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-[#DCD7CD] bg-[#F5F2EB] px-2.5 py-1 font-mono text-[11px] text-[#52504A]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>

              {/* Further Reading */}
              {related.length > 0 && (
                <section className="mt-16 border-t border-[#E3DFD7] pt-8">
                  <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B675E]">
                    Continue Reading
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-8 sm:grid-cols-2">
                    {related.map((item) => (
                      <Link
                        key={item.id}
                        to={`/story/${item.id}`}
                        className="group block space-y-1.5"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[#1C3D5A]">
                          {item.category}
                        </p>
                        <h3 className="font-serif text-xl leading-snug text-[#191918] transition-colors group-hover:text-[#1C3D5A]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#6B675E]">
                          {item.authorName} · {item.readTime}
                        </p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
}
