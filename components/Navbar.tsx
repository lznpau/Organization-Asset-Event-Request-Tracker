"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Boxes } from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const loggedIn = Boolean(localStorage.getItem("orgtrack_user"));
    const id = setTimeout(() => setIsLoggedIn(loggedIn), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("orgtrack_user");
    setIsLoggedIn(false);
    router.push("/login");
  };

  return (
    <header className="w-full border-b border-neutral-100 bg-white">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-lg text-neutral-900">
          <Boxes className="w-6 h-6 text-neutral-900" />
          <span>Tracker</span>
        </Link>

        <nav className="flex items-center gap-6 md:gap-8 text-sm font-medium text-neutral-700">
          <Link href="/" className="hidden md:inline hover:text-neutral-950 transition">
            Home
          </Link>
          <Link href="/catalog" className="hidden md:inline hover:text-neutral-950 transition">
            Catalog
          </Link>
          <Link href="/requests" className="hidden md:inline hover:text-neutral-950 transition">
            Requests
          </Link>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              className="bg-neutral-900 text-white px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="bg-neutral-900 text-white px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}