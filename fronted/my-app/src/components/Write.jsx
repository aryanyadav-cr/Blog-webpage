import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaImage } from "react-icons/fa";

const CATEGORIES = [
  "Essay",
  "Philosophy",
  "Technology",
  "Design",
  "Backend",
  "Culture",
];

export default function Write() {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Essay");
  const [statusMessage, setStatusMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const wordCount = useMemo(() => {
    const trimmed = body.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [body]);

  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/dashboard");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveDraft = () => {
    setStatusMessage({
      type: "info",
      text: "Draft saved to your workspace.",
    });
  };

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter both a title and body copy before publishing.",
      });
      return;
    }
    setStatusMessage({
      type: "success",
      text: "Your story has been published.",
    });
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
              <span>Back</span>
            </button>

            <span className="text-[#DCD7CD]">|</span>

            <span className="font-serif text-xl text-[#191918]">Inkwell</span>

            <span className="hidden font-mono text-xs tabular-nums text-[#7A766E] sm:inline">
              {wordCount} {wordCount === 1 ? "word" : "words"} · {readMinutes} min read
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="rounded-md border border-[#D5D0C5] bg-white px-3.5 py-1.5 text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB]"
            >
              Save draft
            </button>
            <button
              type="submit"
              form="post-form"
              className="rounded-md bg-[#1C3D5A] px-4 py-1.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
            >
              Publish
            </button>
          </div>
        </div>
      </header>

      {/* Subtle Status Banner */}
      {statusMessage && (
        <div className="border-b border-[#E3DFD7] bg-[#F3F0E9]">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-2.5 text-sm sm:px-6">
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
        <form id="post-form" onSubmit={handlePublish} className="space-y-8">
          {/* Topic Selector */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E3DFD7] pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A766E]">
              Section
            </span>
            {CATEGORIES.map((item) => {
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
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {preview ? (
              <div className="space-y-2">
                <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#E3DFD7] bg-[#EAE6DD]">
                  <img
                    src={preview}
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
                <span>Add a cover photograph (16:9 recommended)</span>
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

          {/* Body */}
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Begin writing..."
            rows={15}
            className="w-full resize-none bg-transparent font-serif text-[20px] leading-[1.7] text-[#242321] outline-none placeholder:text-[#ABA599]"
          />
        </form>
      </main>
    </div>
  );
}
