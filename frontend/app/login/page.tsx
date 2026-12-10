"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Boxes, ArrowRight } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/requests";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Member" | "Officer">("Officer");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("orgtrack_user", JSON.stringify({ email, role }));
    router.push(redirectTo);
  };

  return (
    <div className="w-full max-w-md border border-neutral-200 rounded-xl p-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 mx-auto">
          <Boxes className="w-5 h-5 text-neutral-900" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 font-serif">
          Sign in to OrgTrack
        </h1>
        <p className="text-sm text-neutral-500">
          Sign in to submit, review, or track equipment and event requests.
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-neutral-800">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "Member" | "Officer")}
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="Officer">Organization Officer / Admin</option>
            <option value="Member">Student Member / Requester</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-neutral-800">Email or Student ID</label>
          <input
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g., officer@sorsu.edu.ph"
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-neutral-800">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 bg-neutral-900 text-white text-sm font-medium px-5 py-3 rounded-lg hover:bg-neutral-800 transition"
        >
          <span>Sign In</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <Suspense fallback={<div className="text-sm text-neutral-500">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}