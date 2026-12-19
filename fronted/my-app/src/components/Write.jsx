import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaImage } from "react-icons/fa";
import { getAssetUrl, postsApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const BASE_CATEGORIES = [
  "Essay",
  "Philosophy",
  "Technology",
  "Design",
  "Backend",
  "Culture",
  "Other",
];

export default function Write() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const justCreatedIdRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [blobPreview, setBlobPreview] = useState(null);
  const [existingCover, setExistingCover] = useState("");
  const [removeCover, setRemoveCover] = useState(false);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Essay");
  const [tags, setTags] = useState("");
  const [savedPostId, setSavedPostId] = useState(id || null);
  const [postStatus, setPostStatus] = useState("draft");

  const [loadingPost, setLoadingPost] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [savingMode, setSavingMode] = useState(null); // "draft" | "published" | null
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    return () => {
      if (blobPreview) {
        URL.revokeObjectURL(blobPreview);
      }
    };
  }, [blobPreview]);

  useEffect(() => {
    if (!id) {
      justCreatedIdRef.current = null;
      setSavedPostId(null);
      setTitle("");
      setSubtitle("");
      setBody("");
      setCategory("Essay");
      setTags("");
      setExistingCover("");
      setSelectedFile(null);
      setRemoveCover(false);
      setPostStatus("draft");
      setLoadingPost(false);
      setLoadError("");
      setBlobPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    if (justCreatedIdRef.current === id) {
      justCreatedIdRef.current = null;
      setSavedPostId(id);
      setLoadingPost(false);
      return;
    }

    const controller = new AbortController();
    setLoadingPost(true);
    setLoadError("");
    postsApi
      .get(id, { trackView: "false" }, { signal: controller.signal })
      .then((data) => {
        const post = data.post;
        if (user && post.authorId && post.authorId !== user.id) {
          setLoadError("You are not authorized to edit this story.");
          return;
        }
        setSavedPostId(post.id);
        setTitle(post.title || "");
        setSubtitle(post.subtitle || "");
        setBody(post.content || "");
        setCategory(post.category || "Essay");
        setTags(Array.isArray(post.tags) ? post.tags.join(", ") : "");
        setExistingCover(post.coverImage || "");
        setRemoveCover(false);
        setSelectedFile(null);
        setPostStatus(post.status || "draft");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setLoadError(err.message || "Could not load this story for editing.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingPost(false);
        }
      });

    return () => controller.abort();
  }, [id, user]);

  const categories = useMemo(() => {
    if (!category || BASE_CATEGORIES.includes(category)) {
      return BASE_CATEGORIES;
    }
    return [...BASE_CATEGORIES, category];
  }, [category]);

  const wordCount = useMemo(() => {
    const trimmed = body.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [body]);

  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const previewUrl = blobPreview || (!removeCover && existingCover ? getAssetUrl(existingCover) : "");

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (blobPreview) {
        URL.revokeObjectURL(blobPreview);
      }
      setSelectedFile(file);
      setRemoveCover(false);
      setBlobPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    if (blobPreview) {
      URL.revokeObjectURL(blobPreview);
    }
    setBlobPreview(null);
    setSelectedFile(null);
    if (existingCover) {
      setRemoveCover(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const savePost = async (targetStatus) => {
    if (!title.trim() || !body.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter both a title and body copy before saving.",
      });
      return;
    }

    setSavingMode(targetStatus);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("subtitle", subtitle.trim());
      formData.append("content", body.trim());
      formData.append("category", category);
      formData.append("tags", tags);
      formData.append("status", targetStatus);
      if (selectedFile) {
        formData.append("coverImage", selectedFile);
      } else if (removeCover) {
        formData.append("removeCoverImage", "true");
      }

      const targetId = savedPostId || id;
      const data = targetId
        ? await postsApi.update(targetId, formData)
        : await postsApi.create(formData);

      const saved = data.post;
      setSavedPostId(saved.id);
      setPostStatus(saved.status);
      setExistingCover(saved.coverImage || "");
      setRemoveCover(false);
      setSelectedFile(null);
      if (blobPreview) {
        URL.revokeObjectURL(blobPreview);
        setBlobPreview(null);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (targetStatus === "published") {
        if (window.history.state && window.history.state.idx > 0) {
          navigate(-1);
        } else {
          navigate("/dashboard", { replace: true });
        }
        return;
      }

      setStatusMessage({
        type: "info",
        text: "Draft saved to your account.",
        postId: saved.id,
      });

      if (!id && saved.id) {
        justCreatedIdRef.current = saved.id;
        navigate(`/write/${saved.id}`, { replace: true });
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not save your story.",
      });
    } finally {
      setSavingMode(null);
    }
  };

  const handlePublish = (e) => {
    e.preventDefault();
    savePost("published");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      {/* Editor Header */}
      <header className="border-b border-[#E3DFD7] bg-[#FAF8F4]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
            >
              <FaArrowLeft className="text-xs" />
              <span>Dashboard</span>
            </button>

            <span className="text-[#DCD7CD]">|</span>

            <Link to="/" className="font-serif text-xl text-[#191918]">
              Inkwell
            </Link>

            <span className="hidden font-mono text-xs tabular-nums text-[#7A766E] sm:inline">
              {wordCount} {wordCount === 1 ? "word" : "words"} · {readMinutes} min read
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={Boolean(savingMode) || loadingPost || Boolean(loadError)}
              onClick={() => savePost("draft")}
              className="rounded-md border border-[#D5D0C5] bg-white px-3.5 py-1.5 text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB] disabled:opacity-60"
            >
              {savingMode === "draft" ? "Saving..." : "Save draft"}
            </button>
            <button
              type="submit"
              form="post-form"
              disabled={Boolean(savingMode) || loadingPost || Boolean(loadError)}
              className="rounded-md bg-[#1C3D5A] px-4 py-1.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
            >
              {savingMode === "published"
                ? "Publishing..."
                : postStatus === "published" && savedPostId
                  ? "Update"
                  : "Publish"}
            </button>
          </div>
        </div>
      </header>

      {/* Subtle Status Banner */}
      {statusMessage && (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className="border-b border-[#E3DFD7] bg-[#F3F0E9]"
        >
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={
                  statusMessage.type === "error"
                    ? "text-[#9E2A2B]"
                    : statusMessage.type === "success"
                      ? "text-[#1C3D5A]"
                      : "text-[#52504A]"
                }
              >
                {statusMessage.text}
              </span>
              {statusMessage.postId && (
                <Link
                  to={`/story/${statusMessage.postId}`}
                  className="text-xs font-medium text-[#1C3D5A] underline underline-offset-2"
                >
                  View story
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs text-[#6B675E] hover:text-[#191918]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Manuscript Canvas */}
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
        {loadingPost ? (
          <div className="space-y-6">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="aspect-[16/9] w-full animate-pulse rounded-sm bg-[#EAE6DD]" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-[#EAE6DD]" />
            <div className="h-48 w-full animate-pulse rounded bg-[#EAE6DD]" />
          </div>
        ) : loadError ? (
          <div className="border border-[#E3DFD7] bg-[#F5F2EB] px-6 py-12 text-center">
            <p className="font-serif text-2xl text-[#191918]">
              Cannot open editor
            </p>
            <p className="mt-2 text-sm text-[#6B675E]">{loadError}</p>
            <Link
              to="/dashboard"
              className="mt-5 inline-block rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] hover:bg-[#152E45]"
            >
              Back to dashboard
            </Link>
          </div>
        ) : (
          <form id="post-form" onSubmit={handlePublish} className="space-y-8">
            {/* Topic Selector */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E3DFD7] pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A766E]">
                Section
              </span>
              {categories.map((item) => {
                const selected = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`text-sm transition-colors ${
                      selected
                        ? "font-medium text-[#1C3D5A] underline decoration-[#1C3D5A] underline-offset-4"
                        : "text-[#6B675E] hover:text-[#191918]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Cover Image */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleFileChange}
                className="hidden"
              />

              {previewUrl ? (
                <div className="space-y-2">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#E3DFD7] bg-[#EAE6DD]">
                    <img
                      src={previewUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#63605A]">
                    <button
                      type="button"
                      onClick={handleUploadClick}
                      className="hover:text-[#191918] hover:underline"
                    >
                      Replace image
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="text-[#9E2A2B] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex w-full items-center justify-center gap-3 rounded-sm border border-dashed border-[#D5D0C5] bg-[#F5F2EB]/70 px-4 py-6 text-sm text-[#63605A] transition-colors hover:border-[#ABA599] hover:bg-[#F5F2EB] hover:text-[#191918]"
                >
                  <FaImage className="text-[#8A857C]" />
                  <span>Add a cover photograph (16:9 recommended, max 5 MB)</span>
                </button>
              )}
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-3 border-b border-[#E3DFD7] pb-6">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="w-full bg-transparent font-serif text-4xl leading-tight tracking-tight text-[#191918] outline-none placeholder:text-[#ABA599] sm:text-[44px]"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Write a concise subtitle or standfirst..."
                className="w-full bg-transparent text-lg text-[#52504A] outline-none placeholder:text-[#ABA599]"
              />
            </div>

            {/* Tags */}
            <div className="flex items-center gap-3 border-b border-[#E3DFD7] pb-3">
              <label
                htmlFor="post-tags"
                className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A766E]"
              >
                Tags
              </label>
              <input
                id="post-tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Comma-separated, e.g. react, architecture, essays"
                className="w-full bg-transparent text-sm text-[#191918] outline-none placeholder:text-[#ABA599]"
              />
            </div>

            {/* Body */}
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Begin writing..."
              rows={15}
              className="w-full resize-none bg-transparent font-serif text-[20px] leading-[1.7] text-[#242321] outline-none placeholder:text-[#ABA599]"
            />
          </form>
        )}
      </main>
    </div>
  );
}
