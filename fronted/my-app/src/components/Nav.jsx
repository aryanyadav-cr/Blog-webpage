import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";
import { getAssetUrl } from "../api.js";

const NAV_LINKS = [
  { label: "Front Page", to: "/" },
  { label: "Write", to: "/write" },
  { label: "Dashboard", to: "/dashboard" },
];

export default function Nav() {
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (to) => {
    if (to === "/") return pathname === "/";
    return pathname.toLowerCase().startsWith(to.toLowerCase());
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      setMobileOpen(false);
      navigate("/");
    } finally {
      setSigningOut(false);
    }
  };

  const avatarUrl = user?.avatar ? getAssetUrl(user.avatar) : "";
  const userInitial = user?.fullname ? user.fullname.charAt(0).toUpperCase() : "U";

  return (
    <header className="border-b border-[#E3DFD7] bg-[#FAF8F4]">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark + Desktop Links */}
        <div className="flex items-center gap-10">
          <Link
            to="/"
            className="flex items-baseline gap-2 text-[#191918] transition-opacity hover:opacity-80"
          >
            <span className="font-serif text-[26px] font-medium tracking-tight">
              Inkwell
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A766E] sm:inline">
              Journal
            </span>
          </Link>

          <ul className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`relative py-5 text-sm transition-colors ${
                      active
                        ? "font-medium text-[#191918]"
                        : "text-[#63605A] hover:text-[#191918]"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1C3D5A]"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Auth Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-4 sm:flex">
            {loading ? (
              <span className="text-xs text-[#8A857C]">...</span>
            ) : user ? (
              <>
                <Link
                  to="/profile/edit"
                  className="inline-flex items-center gap-2 text-sm text-[#52504A] transition-colors hover:text-[#191918]"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user.fullname}
                      className="h-6 w-6 rounded-full border border-[#D5D0C5] object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1C3D5A] text-[11px] font-medium text-[#FAF8F4]">
                      {userInitial}
                    </span>
                  )}
                  <span className="max-w-[140px] truncate font-medium">
                    {user.fullname}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="rounded-md border border-[#D5D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#52504A] transition-colors hover:bg-[#F5F2EB] hover:text-[#191918] disabled:opacity-60"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#575550] transition-colors hover:text-[#191918]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-md bg-[#1C3D5A] px-3.5 py-2 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#152E45]"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#DCD7CD] text-[#191918] transition-colors hover:bg-[#F2EFE8] md:hidden"
          >
            {mobileOpen ? <FaTimes className="text-sm" /> : <FaBars className="text-sm" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-[#E3DFD7] bg-[#F5F2EB] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-md px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-[#EAE5DB] font-medium text-[#191918]"
                      : "text-[#575550] hover:bg-[#EAE5DB]/60 hover:text-[#191918]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user && (
              <Link
                to="/profile/edit"
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive("/profile")
                    ? "bg-[#EAE5DB] font-medium text-[#191918]"
                    : "text-[#575550] hover:bg-[#EAE5DB]/60 hover:text-[#191918]"
                }`}
              >
                Edit profile
              </Link>
            )}
          </div>

          {user ? (
            <div className="mt-3 flex items-center justify-between border-t border-[#E3DFD7] pt-3">
              <span className="truncate text-xs font-medium text-[#52504A]">
                {user.fullname}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="rounded-md border border-[#D5D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#191918] disabled:opacity-60"
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          ) : (
            <div className="mt-3 flex gap-2 border-t border-[#E3DFD7] pt-3 sm:hidden">
              <Link
                to="/login"
                className="flex-1 rounded-md border border-[#D5D0C5] bg-white py-2 text-center text-sm font-medium text-[#191918]"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="flex-1 rounded-md bg-[#1C3D5A] py-2 text-center text-sm font-medium text-[#FAF8F4]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
