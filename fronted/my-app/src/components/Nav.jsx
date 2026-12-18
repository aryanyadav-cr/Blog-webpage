import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";

const NAV_LINKS = [
  { label: "Front Page", to: "/" },
  { label: "Write", to: "/write" },
  { label: "Dashboard", to: "/dashboard" },
];

export default function Nav() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="));
    setIsLoggedIn(Boolean(cookieValue));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (to) =>
    to === "/" ? pathname === "/" : pathname.toLowerCase() === to.toLowerCase();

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
            {isLoggedIn ? (
              <Link
                to="/dashboard"
                className="text-sm font-medium text-[#1C3D5A] underline-offset-4 hover:underline"
              >
                My Studio
              </Link>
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
          </div>
          {!isLoggedIn && (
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
