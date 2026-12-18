import { Link, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import Nav from "./Nav.jsx";
import { BLOG_POSTS } from "../data/posts.js";

export default function Story() {
  const { id } = useParams();
  const post =
    BLOG_POSTS.find((item) => String(item.id) === String(id)) || BLOG_POSTS[0];
  const related = BLOG_POSTS.filter((item) => item.id !== post.id).slice(0, 2);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      <Nav />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
        >
          <FaArrowLeft className="text-xs" />
          Back to front page
        </Link>

        <article className="mt-8">
          <header className="space-y-4">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B675E]">
              <span className="font-medium text-[#1C3D5A]">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.date}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#191918] sm:text-5xl">
              {post.title}
            </h1>

            <p className="text-lg leading-relaxed text-[#52504A] sm:text-xl">
              {post.description}
            </p>

            <div className="border-y border-[#E3DFD7] py-4 text-sm">
              <span className="font-medium text-[#191918]">{post.author}</span>
              {post.authorRole && (
                <span className="text-[#6B675E]"> — {post.authorRole}</span>
              )}
            </div>
          </header>

          <figure className="my-8">
            <div className="aspect-[16/9] overflow-hidden rounded-sm bg-[#EAE6DD]">
              <img
                src={post.image}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            </div>
          </figure>

          <div className="mx-auto max-w-[65ch] space-y-6 font-serif text-[20px] leading-[1.7] text-[#242321]">
            {(post.content || []).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>

        {/* Further Reading */}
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
                  {item.author} · {item.readTime}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
