"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Search,
  Calendar,
  User,
  FileText,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type RequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Needs Revision"
  | "Released/In Use"
  | "Returned/Completed";

interface AssetRequest {
  id: string;
  requester: string;
  org: string;
  item: string;
  qty: number;
  date: string;
  status: RequestStatus;
  hasProof: boolean;
  proofUrl: string;
  remarks: string;
}

interface CheckResult {
  summary: string;
  flags: string[];
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const styles: Record<RequestStatus, string> = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-rose-50 text-rose-700 border-rose-200",
    "Needs Revision": "bg-orange-50 text-orange-700 border-orange-200",
    "Released/In Use": "bg-sky-50 text-sky-700 border-sky-200",
    "Returned/Completed": "bg-neutral-100 text-neutral-700 border-neutral-200",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status}
    </span>
  );
}

function RequestAiCheckButton({
  payload,
}: {
  payload: {
    equipment: string;
    organization: string;
    date: string;
    returnDate?: string;
    quantity: number | string;
    purpose?: string;
    remarks?: string;
  };
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/check-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={handleCheck}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50 disabled:opacity-50 transition"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>{loading ? "Checking..." : "AI Summary & Completeness Check"}</span>
      </button>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {result && (
        <div className="border border-neutral-200 rounded-xl p-3.5 bg-neutral-50 space-y-2 text-xs">
          <p className="font-medium text-neutral-900">Admin Summary: {result.summary}</p>
          {result.flags.length === 0 ? (
            <p className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>No missing or risky details flagged.</span>
            </p>
          ) : (
            <ul className="space-y-1 text-amber-800">
              {result.flags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function RequestsPage() {
  const router = useRouter();
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [role, setRole] = useState<string>("student");
  const [requests, setRequests] = useState<AssetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | RequestStatus>("All");
  const [remarkInput, setRemarkInput] = useState<Record<string, string>>({});

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const rows: AssetRequest[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          requester: data.requester || "",
          org: data.org || "",
          item: data.item || "",
          qty: data.qty || 1,
          date: data.date || "",
          status: data.status || "Pending",
          hasProof: Boolean(data.hasProof),
          proofUrl: data.proofUrl || "",
          remarks: data.remarks || "",
        };
      });
      setRequests(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem("orgtrack_user");
    if (!user) {
      router.replace(
        "/login?redirect=" +
          encodeURIComponent(window.location.pathname + window.location.search)
      );
      return;
    }

    let detectedRole = "student";
    try {
      const parsed = JSON.parse(user);
      const rawRole =
        parsed?.role || parsed?.userType || parsed?.accountType || parsed?.type || "";
      if (rawRole) {
        detectedRole = String(rawRole).toLowerCase();
      }
    } catch {
      detectedRole = String(user).toLowerCase();
    }

    const timer = setTimeout(() => {
      setRole(detectedRole);
      setCheckedAuth(true);
      fetchRequests();
    }, 0);
    return () => clearTimeout(timer);
  }, [router]);

  if (!checkedAuth) return null;

  const isAdmin =
    role.includes("admin") ||
    role.includes("organizer") ||
    role.includes("officer") ||
    role.includes("staff");

  const updateStatus = async (id: string, nextStatus: RequestStatus) => {
    if (!isAdmin) return;
    const current = requests.find((r) => r.id === id);
    const finalRemark = remarkInput[id]?.trim() || current?.remarks || "";

    await updateDoc(doc(db, "requests", id), {
      status: nextStatus,
      remarks: finalRemark,
    });

    setRequests((prev) =>
      prev.map((req) =>
        req.id === id ? { ...req, status: nextStatus, remarks: finalRemark } : req
      )
    );
  };

  const filtered = requests.filter((req) => {
    const matchesSearch =
      req.requester.toLowerCase().includes(search.toLowerCase()) ||
      req.item.toLowerCase().includes(search.toLowerCase()) ||
      req.org.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
              Request Tracker
            </h1>
            <p className="text-neutral-500 mt-1 text-sm sm:text-base">
              Review submitted requests, verify attached letters, and update release or return status.
            </p>
          </div>

          <Link
            href="/requests/new"
            className="inline-flex items-center gap-2 bg-neutral-900 text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition self-start sm:self-auto"
          >
            <span>New Request</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requester, organization, or asset..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | RequestStatus)}
            className="px-4 py-2.5 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Needs Revision">Needs Revision</option>
            <option value="Released/In Use">Released/In Use</option>
            <option value="Returned/Completed">Returned/Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-sm text-neutral-500">Loading requests...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((req) => (
              <div
                key={req.id}
                className="border border-neutral-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-neutral-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Qty {req.qty}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>

                  <h2 className="text-lg font-semibold text-neutral-950">{req.item}</h2>

                  <div className="space-y-1.5 text-sm text-neutral-600">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-neutral-400" />
                      <span>
                        {req.requester} ({req.org})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-neutral-400" />
                      <span>Needed: {req.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-neutral-400" />
                      {req.proofUrl ? (
                        <a
                          href={req.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline text-neutral-900"
                        >
                          View Proof File
                        </a>
                      ) : (
                        <span>Proof: {req.hasProof ? "Attached" : "Missing"}</span>
                      )}
                    </div>
                  </div>

                  {req.remarks && (
                    <p className="text-xs text-neutral-500 bg-neutral-50 border border-neutral-100 rounded-lg p-2.5">
                      Remarks: {req.remarks}
                    </p>
                  )}

                  <RequestAiCheckButton
                    payload={{
                      equipment: req.item,
                      organization: req.org,
                      date: req.date,
                      quantity: req.qty,
                      remarks:
                        remarkInput[req.id]?.trim() ||
                        req.remarks ||
                        `Proof ${req.hasProof || req.proofUrl ? "attached" : "missing"}`,
                    }}
                  />
                </div>

                {isAdmin && (
                  <div className="pt-3 border-t border-neutral-100 space-y-2.5">
                    <input
                      type="text"
                      value={remarkInput[req.id] || ""}
                      onChange={(e) =>
                        setRemarkInput((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Optional remark..."
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
                    />

                    <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, "Approved")}
                        className="px-2.5 py-1.5 rounded-md bg-neutral-900 text-white hover:bg-neutral-800"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, "Needs Revision")}
                        className="px-2.5 py-1.5 rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                      >
                        Revise
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, "Rejected")}
                        className="px-2.5 py-1.5 rounded-md border border-neutral-200 text-rose-700 hover:bg-rose-50"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, "Released/In Use")}
                        className="px-2.5 py-1.5 rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                      >
                        Release
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, "Returned/Completed")}
                        className="px-2.5 py-1.5 rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                      >
                        Return
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 border border-dashed border-neutral-200 rounded-xl text-sm text-neutral-500">
            No matching requests found.
          </div>
        )}
      </main>
    </div>
  );
}