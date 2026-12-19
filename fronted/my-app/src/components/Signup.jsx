import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { user, loading, signup } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (!loading && user && !submitting) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setFeedback({
        type: "error",
        text: "Password must be at least 8 characters.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ type: "error", text: "Passwords do not match." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await signup({
        fullname: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not create account. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#FAF8F4] text-[#191918] lg:grid-cols-12">
      {/* Left Editorial Column */}
      <aside className="hidden flex-col justify-between bg-[#162A3D] p-12 text-[#FAF8F4] lg:col-span-5 lg:flex">
        <Link to="/" className="font-serif text-3xl tracking-tight text-white">
          Inkwell
        </Link>

        <div className="max-w-sm space-y-4">
          <p className="font-serif text-3xl leading-snug text-[#F2EFE8]">
            A quiet place to draft, edit, and publish work built to last.
          </p>
          <p className="text-sm leading-relaxed text-[#B6C5D3]">
            Set up your author profile in under a minute. No algorithmic noise,
            just clean reading and writing.
          </p>
        </div>

        <p className="text-xs text-[#9EB2C4]">
          Independent writing, essays, and technical notes.
        </p>
      </aside>

      {/* Right Form Column */}
      <main className="flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-7">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
          >
            <FaArrowLeft className="text-xs" />
            Front page
          </Link>
          <Link to="/" className="font-serif text-2xl text-[#191918] lg:hidden">
            Inkwell
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="mb-7">
            <h1 className="font-serif text-4xl tracking-tight text-[#191918]">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-[#63605A]">
              Start publishing essays and managing drafts on Inkwell.
            </p>
          </div>

          {feedback && (
            <div
              role="alert"
              className={`mb-5 border-l-2 px-4 py-2.5 text-sm ${
                feedback.type === "error"
                  ? "border-[#9E2A2B] bg-[#F8EFEF] text-[#9E2A2B]"
                  : "border-[#1C3D5A] bg-[#F3F0E9] text-[#191918]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-username"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Username
                </label>
                <input
                  id="signup-username"
                  type="text"
                  placeholder="alexwrites"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-xs font-medium text-[#52504A]"
              >
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-medium text-[#52504A]"
              >
                Password (at least 8 characters)
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A766E] hover:text-[#191918]"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-confirm"
                className="mb-1.5 block text-xs font-medium text-[#52504A]"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="signup-confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm ? "Hide confirm password" : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A766E] hover:text-[#191918]"
                >
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="terms"
                required
                className="mt-0.5 h-4 w-4 rounded border-[#D5D0C5] accent-[#1C3D5A]"
              />
              <label
                htmlFor="terms"
                className="text-xs leading-relaxed text-[#63605A]"
              >
                I agree to the{" "}
                <Link to="/" className="text-[#1C3D5A] hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/" className="text-[#1C3D5A] hover:underline">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#1C3D5A] py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#63605A]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-[#1C3D5A] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-md text-xs text-[#8A857C]">
          Free for independent writers and readers.
        </div>
      </main>
    </div>
  );
}
