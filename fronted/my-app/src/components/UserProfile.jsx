import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import Nav from "./Nav.jsx";
import Card from "./Card.jsx";
import { getAssetUrl, profileApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function normalizeWebsiteUrl(raw) {
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

function normalizeTwitterUrl(raw) {
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, "").trim();
  return handle ? `https://x.com/${handle}` : "";
}

export default function UserProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await profileApi.getPublic(id, { signal });
        setProfile(data.profile);
        setPosts(Array.isArray(data.posts) ? data.posts : []);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError({
          status: err.status,
          message: err.message || "Could not load this author profile.",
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
    fetchProfile(controller.signal);
    return () => controller.abort();
  }, [fetchProfile]);

  const avatarUrl = profile?.avatar ? getAssetUrl(profile.avatar) : "";
  const isSelf = Boolean(user && profile && user.id === profile.id);
  const websiteHref = normalizeWebsiteUrl(profile?.website);
  const twitterHref = normalizeTwitterUrl(profile?.twitter);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      <Nav />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
        >
          <FaArrowLeft className="text-xs" />
          Back to front page
        </Link>

        {loading ? (
          <div className="mt-8 space-y-5">
            <div className="h-20 w-20 animate-pulse rounded-full bg-[#EAE6DD]" />
            <div className="h-10 w-1/3 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-[#EAE6DD]" />
          </div>
        ) : error ? (
          <div className="mt-10 border border-[#E3DFD7] bg-[#F5F2EB] px-6 py-14 text-center">
            <h1 className="font-serif text-3xl text-[#191918]">
              {error.status === 404 ? "Author not found" : "Unable to load profile"}
            </h1>
            <p className="mt-2 text-sm text-[#6B675E]">{error.message}</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] hover:bg-[#152E45]"
            >
              Return home
            </Link>
          </div>
        ) : (
          profile && (
            <>
              <header className="mt-8 flex flex-col gap-6 border-b border-[#E3DFD7] pb-8 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={profile.fullname}
                      className="h-20 w-20 shrink-0 rounded-full border border-[#D5D0C5] object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#1C3D5A] font-serif text-3xl text-[#FAF8F4]">
                      {profile.fullname.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h1 className="font-serif text-4xl leading-tight tracking-tight text-[#191918]">
                        {profile.fullname}
                      </h1>
                      {profile.topic && (
                        <span className="rounded-sm border border-[#DCD7CD] bg-[#F5F2EB] px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#1C3D5A]">
                          {profile.topic}
                        </span>
                      )}
                    </div>

                    {profile.username && (
                      <p className="font-mono text-xs text-[#6B675E]">
                        @{profile.username}
                      </p>
                    )}

                    <p className="max-w-xl text-sm leading-relaxed text-[#52504A]">
                      {profile.bio || "No bio yet."}
                    </p>

                    {(websiteHref || twitterHref) && (
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#1C3D5A]">
                        {websiteHref && (
                          <a
                            href={websiteHref}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            {profile.website}
                          </a>
                        )}
                        {twitterHref && (
                          <a
                            href={twitterHref}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            {profile.twitter.startsWith("@")
                              ? profile.twitter
                              : `@${profile.twitter.replace(/^https?:\/\/(x|twitter)\.com\//i, "")}`}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isSelf && (
                  <Link
                    to="/profile/edit"
                    className="shrink-0 rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-center text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB]"
                  >
                    Edit profile
                  </Link>
                )}
              </header>

              <section className="pt-8">
                <h2 className="mb-6 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B675E]">
                  Published Stories ({posts.length})
                </h2>

                {posts.length === 0 ? (
                  <div className="border border-[#E3DFD7] bg-[#F5F2EB] px-6 py-12 text-center">
                    <p className="font-serif text-2xl text-[#191918]">
                      No published stories yet.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E3DFD7]">
                    {posts.map((post) => (
                      <Card key={post.id} post={post} variant="row" />
                    ))}
                  </div>
                )}
              </section>
            </>
          )
        )}
      </main>
    </div>
  );
}
