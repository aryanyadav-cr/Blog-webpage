import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEye, FaEyeSlash, FaFacebook } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, loading, login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  if (!loading && user && !submitting) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not sign in. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialUnavailable = (provider) => {
    setFeedback({
      type: "info",
      text: `${provider} sign-in is not configured on this server. Please use your email and password.`,
    });
  };

  return (
    <div className="grid min-h-screen bg-[#FAF8F4] text-[#191918] lg:grid-cols-12">
      {/* Left Editorial Column */}
      <aside className="hidden flex-col justify-between bg-[#162A3D] p-12 text-[#FAF8F4] lg:col-span-5 lg:flex">
        <Link to="/" className="font-serif text-3xl tracking-tight text-white">
          Inkwell
        </Link>

        <blockquote className="max-w-sm space-y-4">
          <p className="font-serif text-3xl leading-snug text-[#F2EFE8]">
            &ldquo;Write to clarify what you think, and publish to find the
            people who care about the same questions.&rdquo;
          </p>
          <footer className="font-mono text-xs uppercase tracking-[0.14em] text-[#9EB2C4]">
            Inkwell Editorial Desk
          </footer>
        </blockquote>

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

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <div className="mb-8">
            <h1 className="font-serif text-4xl tracking-tight text-[#191918]">
              Sign in
            </h1>
            <p className="mt-2 text-sm text-[#63605A]">
              Enter your account details to continue to your studio.
            </p>
          </div>

          {feedback && (
            <div
              role="alert"
              className={`mb-6 border-l-2 px-4 py-2.5 text-sm ${
                feedback.type === "error"
                  ? "border-[#9E2A2B] bg-[#F8EFEF] text-[#9E2A2B]"
                  : "border-[#1C3D5A] bg-[#F3F0E9] text-[#191918]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[#52504A]"
              >
                Email address
              </label>
              <input
                id="login-email"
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
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#52504A]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback({
                      type: "info",
                      text: "Password reset instructions are handled by your account admin.",
                    })
                  }
                  className="text-xs text-[#1C3D5A] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#1C3D5A] py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E3DFD7]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A857C]">
              Or continue with
            </span>
            <div className="h-px flex-1 bg-[#E3DFD7]" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleSocialUnavailable("Google")}
              aria-label="Continue with Google"
              className="flex items-center justify-center rounded-md border border-[#D5D0C5] bg-white py-2.5 transition-colors hover:bg-[#F5F2EB]"
            >
              <FcGoogle size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleSocialUnavailable("Facebook")}
              aria-label="Continue with Facebook"
              className="flex items-center justify-center rounded-md border border-[#D5D0C5] bg-white py-2.5 transition-colors hover:bg-[#F5F2EB]"
            >
              <FaFacebook size={18} className="text-[#1877F2]" />
            </button>
            <button
              type="button"
              onClick={() => handleSocialUnavailable("X")}
              aria-label="Continue with X"
              className="flex items-center justify-center rounded-md border border-[#D5D0C5] bg-white py-2.5 transition-colors hover:bg-[#F5F2EB]"
            >
              <FaXTwitter size={17} className="text-[#191918]" />
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-[#63605A]">
            New to Inkwell?{" "}
            <Link
              to="/signup"
              className="font-medium text-[#1C3D5A] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-md text-xs text-[#8A857C]">
          Protected by HTTP-only session cookies.
        </div>
      </main>
    </div>
  );
}
