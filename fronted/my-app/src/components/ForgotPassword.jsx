import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaEye, FaEyeSlash } from "react-icons/fa";
import { authApi } from "../api.js";

export default function ForgotPassword() {
  const [step, setStep] = useState("email"); // "email" | "otp" | "password" | "done"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const sendOtp = async (targetEmail) => {
    const cleanEmail = targetEmail.trim();
    if (!cleanEmail) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const data = await authApi.forgotPassword(cleanEmail);
      setStep("otp");
      setOtp("");
      setFeedback({
        type: "success",
        text:
          data?.message ||
          "If an account exists for that email, a 6-digit OTP has been sent.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not send OTP. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    await sendOtp(email);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFeedback({
        type: "error",
        text: "Please enter the 6-digit OTP sent to your email.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await authApi.verifyOtp({ email: email.trim(), otp: cleanOtp });
      setStep("password");
      setFeedback({
        type: "success",
        text: "OTP verified. Choose a new password below.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Invalid or expired OTP.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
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
      const data = await authApi.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        password,
        confirmPassword,
      });
      setStep("done");
      setFeedback({
        type: "success",
        text:
          data?.message || "Password updated successfully. You can now sign in.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not reset password. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(digitsOnly);
  };

  const heading =
    step === "email"
      ? "Forgot password"
      : step === "otp"
        ? "Enter OTP"
        : step === "password"
          ? "Set a new password"
          : "Password updated";

  const subtext =
    step === "email"
      ? "Enter your email address and we'll send you a 6-digit OTP."
      : step === "otp"
        ? `Enter the 6-digit code sent to ${email.trim()}.`
        : step === "password"
          ? "Choose a new password with at least 8 characters."
          : "You can now sign in with your new password.";

  return (
    <div className="grid min-h-screen bg-[#FAF8F4] text-[#191918] lg:grid-cols-12">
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

      <main className="flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-7">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-[#63605A] transition-colors hover:text-[#191918]"
          >
            <FaArrowLeft className="text-xs" />
            Back to sign in
          </Link>
          <Link to="/" className="font-serif text-2xl text-[#191918] lg:hidden">
            Inkwell
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <div className="mb-8">
            <h1 className="font-serif text-4xl tracking-tight text-[#191918]">
              {heading}
            </h1>
            <p className="mt-2 text-sm text-[#63605A]">{subtext}</p>
          </div>

          {feedback && (
            <div
              role={feedback.type === "error" ? "alert" : "status"}
              className={`mb-6 border-l-2 px-4 py-2.5 text-sm ${
                feedback.type === "error"
                  ? "border-[#9E2A2B] bg-[#F8EFEF] text-[#9E2A2B]"
                  : "border-[#1C3D5A] bg-[#F3F0E9] text-[#191918]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2.5 text-sm text-[#191918] placeholder:text-[#9C978D] focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#1C3D5A] py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {submitting ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label
                  htmlFor="forgot-otp"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  6-digit OTP
                </label>
                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={handleOtpChange}
                  required
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-3 text-center font-mono text-2xl tracking-[0.4em] text-[#191918] placeholder:tracking-[0.2em] placeholder:text-[#C5C0B6] focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otp.length !== 6}
                className="w-full rounded-md bg-[#1C3D5A] py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {submitting ? "Verifying..." : "Verify OTP"}
              </button>

              <div className="flex items-center justify-between text-xs text-[#63605A]">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setFeedback(null);
                  }}
                  className="hover:text-[#191918] hover:underline"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => sendOtp(email)}
                  className="font-medium text-[#1C3D5A] hover:underline disabled:opacity-60"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label
                  htmlFor="reset-password"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  New password
                </label>
                <div className="relative">
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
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
                  htmlFor="reset-confirm"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Confirm new password
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm"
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
                      showConfirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A766E] hover:text-[#191918]"
                  >
                    {showConfirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#1C3D5A] py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {submitting ? "Updating..." : "Update password"}
              </button>
            </form>
          )}

          {step === "done" && (
            <Link
              to="/login"
              className="block w-full rounded-md bg-[#1C3D5A] py-2.5 text-center text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
            >
              Go to sign in
            </Link>
          )}

          <p className="mt-8 text-center text-sm text-[#63605A]">
            Remembered it?{" "}
            <Link
              to="/login"
              className="font-medium text-[#1C3D5A] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-md text-xs text-[#8A857C]">
          OTPs expire after 10 minutes (max 5 attempts).
        </div>
      </main>
    </div>
  );
}
