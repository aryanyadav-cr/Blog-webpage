import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCamera } from "react-icons/fa";
import Nav from "./Nav.jsx";
import { getAssetUrl, profileApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function FeedbackBanner({ feedback }) {
  if (!feedback) return null;
  return (
    <div
      role={feedback.type === "error" ? "alert" : "status"}
      className={`border-l-2 px-4 py-2.5 text-sm ${
        feedback.type === "error"
          ? "border-[#9E2A2B] bg-[#F8EFEF] text-[#9E2A2B]"
          : "border-[#1C3D5A] bg-[#F3F0E9] text-[#191918]"
      }`}
    >
      {feedback.text}
    </div>
  );
}

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const avatarInputRef = useRef(null);

  // Profile Info state
  const [fullname, setFullname] = useState(user?.fullname || "");
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [topic, setTopic] = useState(user?.topic || "");
  const [website, setWebsite] = useState(user?.website || "");
  const [twitter, setTwitter] = useState(user?.twitter || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarBlob, setAvatarBlob] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Account settings state
  const [email, setEmail] = useState(user?.email || "");
  const [notifComments, setNotifComments] = useState(Boolean(user?.notif_comments));
  const [notifFollows, setNotifFollows] = useState(Boolean(user?.notif_follows));
  const [notifDigest, setNotifDigest] = useState(Boolean(user?.notif_digest));
  const [accountFeedback, setAccountFeedback] = useState(null);
  const [savingAccount, setSavingAccount] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Delete account state
  const [confirmEmail, setConfirmEmail] = useState("");
  const [deleteFeedback, setDeleteFeedback] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullname(user.fullname || "");
    setUsername(user.username || "");
    setBio(user.bio || "");
    setTopic(user.topic || "");
    setWebsite(user.website || "");
    setTwitter(user.twitter || "");
    setEmail(user.email || "");
    setNotifComments(Boolean(user.notif_comments));
    setNotifFollows(Boolean(user.notif_follows));
    setNotifDigest(Boolean(user.notif_digest));
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarBlob) {
        URL.revokeObjectURL(avatarBlob);
      }
    };
  }, [avatarBlob]);

  const avatarPreviewUrl =
    avatarBlob || (!removeAvatar && user?.avatar ? getAssetUrl(user.avatar) : "");

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarBlob) URL.revokeObjectURL(avatarBlob);
    setAvatarFile(file);
    setRemoveAvatar(false);
    setAvatarBlob(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    if (avatarBlob) URL.revokeObjectURL(avatarBlob);
    setAvatarBlob(null);
    setAvatarFile(null);
    if (user?.avatar) setRemoveAvatar(true);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullname.trim()) {
      setProfileFeedback({ type: "error", text: "Full name cannot be empty." });
      return;
    }

    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      const formData = new FormData();
      formData.append("fullname", fullname.trim());
      formData.append("username", username.trim());
      formData.append("bio", bio.trim());
      formData.append("topic", topic.trim());
      formData.append("website", website.trim());
      formData.append("twitter", twitter.trim());
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      } else if (removeAvatar) {
        formData.append("removeAvatar", "true");
      }

      const data = await profileApi.update(formData);
      setUser(data.user);
      setAvatarFile(null);
      setRemoveAvatar(false);
      if (avatarBlob) {
        URL.revokeObjectURL(avatarBlob);
        setAvatarBlob(null);
      }
      if (avatarInputRef.current) avatarInputRef.current.value = "";
      setProfileFeedback({
        type: "success",
        text: data.message || "Profile updated successfully.",
      });
    } catch (err) {
      setProfileFeedback({
        type: "error",
        text: err.message || "Could not update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountFeedback(null);
    try {
      const data = await profileApi.updateAccount({
        email: email.trim(),
        notif_comments: notifComments,
        notif_follows: notifFollows,
        notif_digest: notifDigest,
      });
      setUser(data.user);
      setAccountFeedback({
        type: "success",
        text: data.message || "Account settings saved.",
      });
    } catch (err) {
      setAccountFeedback({
        type: "error",
        text: err.message || "Could not save account settings.",
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordFeedback({
        type: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordFeedback({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    setSavingPassword(true);
    setPasswordFeedback(null);
    try {
      const data = await profileApi.updatePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordFeedback({
        type: "success",
        text: data.message || "Password updated successfully.",
      });
    } catch (err) {
      setPasswordFeedback({
        type: "error",
        text: err.message || "Could not update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleting(true);
    setDeleteFeedback(null);
    try {
      await profileApi.remove(confirmEmail.trim());
      setUser(null);
      navigate("/signup", { replace: true });
    } catch (err) {
      setDeleteFeedback({
        type: "error",
        text: err.message || "Could not delete account.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const initial = (fullname || user?.fullname || "U").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#191918]">
      <Nav />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DFD7] pb-6">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-xs text-[#63605A] transition-colors hover:text-[#191918]"
            >
              <FaArrowLeft className="text-[10px]" />
              Back to dashboard
            </Link>
            <h1 className="mt-2 font-serif text-4xl tracking-tight text-[#191918]">
              Profile &amp; Settings
            </h1>
          </div>

          {user?.id && (
            <Link
              to={`/user/${user.id}`}
              className="rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm font-medium text-[#191918] transition-colors hover:bg-[#F5F2EB]"
            >
              View public profile
            </Link>
          )}
        </div>

        <div className="space-y-12">
          {/* Public Profile */}
          <section className="space-y-5 border-b border-[#E3DFD7] pb-10">
            <div>
              <h2 className="font-serif text-2xl text-[#191918]">
                Public profile
              </h2>
              <p className="mt-1 text-sm text-[#6B675E]">
                Information shown beside your published stories and on your
                author page.
              </p>
            </div>

            <FeedbackBanner feedback={profileFeedback} />

            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar */}
              <div className="flex items-center gap-5">
                {avatarPreviewUrl ? (
                  <img
                    src={avatarPreviewUrl}
                    alt={fullname || "Avatar"}
                    className="h-16 w-16 rounded-full border border-[#D5D0C5] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1C3D5A] font-serif text-2xl text-[#FAF8F4]">
                    {initial}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-md border border-[#D5D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#191918] hover:bg-[#F5F2EB]"
                  >
                    <FaCamera className="text-[11px] text-[#6B675E]" />
                    {avatarPreviewUrl ? "Change photo" : "Upload photo"}
                  </button>
                  {avatarPreviewUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="text-xs text-[#9E2A2B] hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-fullname"
                    className="mb-1.5 block text-xs font-medium text-[#52504A]"
                  >
                    Full name
                  </label>
                  <input
                    id="profile-fullname"
                    type="text"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                    required
                    className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-username"
                    className="mb-1.5 block text-xs font-medium text-[#52504A]"
                  >
                    Username
                  </label>
                  <input
                    id="profile-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alexwrites"
                    className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="profile-bio"
                    className="block text-xs font-medium text-[#52504A]"
                  >
                    Short bio
                  </label>
                  <span className="font-mono text-[11px] text-[#7A766E]">
                    {bio.length}/200
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={200}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="A sentence about what you write..."
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="profile-topic"
                    className="mb-1.5 block text-xs font-medium text-[#52504A]"
                  >
                    Primary topic
                  </label>
                  <input
                    id="profile-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Technology"
                    className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-website"
                    className="mb-1.5 block text-xs font-medium text-[#52504A]"
                  >
                    Website
                  </label>
                  <input
                    id="profile-website"
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-twitter"
                    className="mb-1.5 block text-xs font-medium text-[#52504A]"
                  >
                    Twitter / X
                  </label>
                  <input
                    id="profile-twitter"
                    type="text"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="@handle"
                    className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save profile"}
              </button>
            </form>
          </section>

          {/* Account & Notifications */}
          <section className="space-y-5 border-b border-[#E3DFD7] pb-10">
            <div>
              <h2 className="font-serif text-2xl text-[#191918]">
                Account &amp; notifications
              </h2>
              <p className="mt-1 text-sm text-[#6B675E]">
                Manage your sign-in email and notification preferences.
              </p>
            </div>

            <FeedbackBanner feedback={accountFeedback} />

            <form onSubmit={handleSaveAccount} className="space-y-5">
              <div className="max-w-md">
                <label
                  htmlFor="account-email"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Email address
                </label>
                <input
                  id="account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 text-sm text-[#52504A]">
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={notifComments}
                    onChange={(e) => setNotifComments(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D5D0C5] accent-[#1C3D5A]"
                  />
                  <span>Comment notifications</span>
                </label>
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={notifFollows}
                    onChange={(e) => setNotifFollows(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D5D0C5] accent-[#1C3D5A]"
                  />
                  <span>Follow notifications</span>
                </label>
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={notifDigest}
                    onChange={(e) => setNotifDigest(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D5D0C5] accent-[#1C3D5A]"
                  />
                  <span>Weekly digest emails</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingAccount}
                className="rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {savingAccount ? "Saving..." : "Save account settings"}
              </button>
            </form>
          </section>

          {/* Change Password */}
          <section className="space-y-5 border-b border-[#E3DFD7] pb-10">
            <div>
              <h2 className="font-serif text-2xl text-[#191918]">
                Change password
              </h2>
              <p className="mt-1 text-sm text-[#6B675E]">
                Choose a new password with at least 8 characters.
              </p>
            </div>

            <FeedbackBanner feedback={passwordFeedback} />

            <form
              onSubmit={handleChangePassword}
              className="max-w-md space-y-4"
            >
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Current password
                </label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1.5 block text-xs font-medium text-[#52504A]"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-md border border-[#D5D0C5] bg-white px-3.5 py-2 text-sm focus:border-[#1C3D5A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-md bg-[#1C3D5A] px-4 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45] disabled:opacity-60"
              >
                {savingPassword ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>

          {/* Delete Account */}
          <section className="space-y-4 border border-[#E6CACA] bg-[#F8EFEF]/60 p-6">
            <div>
              <h2 className="font-serif text-2xl text-[#9E2A2B]">
                Delete account
              </h2>
              <p className="mt-1 text-sm text-[#6B4E4E]">
                Permanently deletes your account, all published stories, drafts,
                and uploaded images. Type{" "}
                <span className="font-mono text-xs font-medium">
                  {user?.email}
                </span>{" "}
                to confirm.
              </p>
            </div>

            <FeedbackBanner feedback={deleteFeedback} />

            <form
              onSubmit={handleDeleteAccount}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <input
                type="email"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                placeholder="Type your email to confirm"
                required
                aria-label="Confirm email to delete account"
                className="flex-1 rounded-md border border-[#D8B4B4] bg-white px-3.5 py-2 text-sm focus:border-[#9E2A2B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={deleting}
                className="rounded-md bg-[#9E2A2B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7E2122] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete my account"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
