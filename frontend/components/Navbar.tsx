"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, User } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string; role?: string } | null>(null);

  useEffect(() => {
    const syncUser = () => {
      const raw = localStorage.getItem("orgtrack_user");
      if (!raw) {
        setUser(null);
        return;
      }
      try {
        setUser(JSON.parse(raw));
      } catch {
        setUser({ email: raw, role: "Member" });
      }
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("orgtrack_user");
    setUser(null);
    router.push("/login");
  };

  return (
    <header className="border-b border-neutral-200 bg-white sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-serif font-bold text-lg text-neutral-950">
          <Boxes className="w-5 h-5 text-neutral-900" />
          <span>Tracker</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/"
            className={pathname === "/" ? "font-semibold text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}
          >
            Home
          </Link>
          <Link
            href="/catalog"
            className={pathname === "/catalog" ? "font-semibold text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}
          >
            Catalog
          </Link>
          <Link
            href="/requests"
            className={pathname.startsWith("/requests") ? "font-semibold text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}
          >
            Requests
          </Link>

          <div className="flex items-center gap-2.5 pl-2">
            {user ? (
              <>
                <Link
                  href="/profile"
                  title="View Profile & Activity History"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition ${
                    pathname === "/profile"
                      ? "bg-neutral-100 border-neutral-300 text-neutral-950"
                      : "border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="bg-neutral-900 text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-neutral-800 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="bg-neutral-900 text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-neutral-800 transition"
              >
                Login
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}