import Link from "next/link";
import { Boxes, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      {/* Navbar */}
      <header className="w-full border-b border-neutral-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand / Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-lg">
            <Boxes className="w-6 h-6 text-neutral-900" />
            <span>Tracker</span>
          </Link>

          {/* Navigation Links + Login */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-700">
            <Link href="/" className="text-neutral-950 font-semibold">
              Home
            </Link>
            <Link href="/catalog" className="hover:text-neutral-950 transition">
              Catalog
            </Link>
            <Link href="/requests" className="hover:text-neutral-950 transition">
              Requests
            </Link>
            <Link
              href="/login"
              className="bg-neutral-900 text-white px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition"
            >
              Login
            </Link>
          </nav>

          {/* Mobile Menu Icon */}
          <div className="md:hidden">
            <Link
              href="/login"
              className="bg-neutral-900 text-white text-sm px-4 py-2 rounded-lg"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-3xl mx-auto text-center space-y-6 -mt-12">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-neutral-950 font-serif">
            Organization Asset &amp; Event Request Tracker
          </h1>

          <p className="text-base sm:text-lg text-neutral-500 max-w-2xl mx-auto leading-relaxed">
            Your centralized platform for borrowing organization equipment,
            reserving event slots, and tracking approval requests across SorSU
            student organizations.
          </p>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/requests/new"
              className="inline-flex items-center gap-2 bg-neutral-900 text-white text-sm font-medium px-6 py-3.5 rounded-lg hover:bg-neutral-800 transition"
            >
              <span>Submit Request</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/catalog"
              className="inline-flex items-center justify-center bg-white text-neutral-900 text-sm font-medium px-6 py-3.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition"
            >
              Browse Assets
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}