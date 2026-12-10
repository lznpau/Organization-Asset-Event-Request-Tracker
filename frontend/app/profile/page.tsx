"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { User, ShieldCheck, Calendar, Package, Clock, ArrowRight } from "lucide-react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface ActivityItem {
  id: string;
  item: string;
  org: string;
  qty: number;
  date: string;
  status: string;
  requester: string;
  requesterEmail?: string;
  remarks?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("orgtrack_user");
    if (!raw) {
      router.replace("/login?redirect=/profile");
      return;
    }

    let userEmail = "";
    let userRole = "Member";
    try {
      const parsed = JSON.parse(raw);
      userEmail = parsed?.email || "";
      userRole = parsed?.role || "Member";
    } catch {
      userEmail = raw;
    }

    const loadProfileData = async () => {
      setEmail(userEmail);
      setRole(userRole);
      setCheckedAuth(true);

      try {
        const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const allRows: ActivityItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            item: data.item || "Asset Request",
            org: data.org || "",
            qty: data.qty || 1,
            date: data.date || "",
            status: data.status || "Pending",
            requester: data.requester || "",
            requesterEmail: data.requesterEmail || "",
            remarks: data.remarks || "",
          };
        });

        const lowerEmail = userEmail.toLowerCase();
        const emailPrefix = lowerEmail.split("@")[0];
        const isOfficer =
          userRole.toLowerCase().includes("officer") ||
          userRole.toLowerCase().includes("admin");

        const userRows = allRows.filter((row) => {
          if (row.requesterEmail && row.requesterEmail.toLowerCase() === lowerEmail) {
            return true;
          }
          if (emailPrefix && row.requester.toLowerCase().includes(emailPrefix)) {
            return true;
          }
          return false;
        });

        setActivities(userRows.length > 0 ? userRows : isOfficer ? allRows : []);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadProfileData, 0);
    return () => clearTimeout(timer);
  }, [router]);

  if (!checkedAuth) return null;

  const isAdmin =
    role.toLowerCase().includes("officer") ||
    role.toLowerCase().includes("admin") ||
    role.toLowerCase().includes("organizer") ||
    role.toLowerCase().includes("staff");

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="border border-neutral-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center">
              <User className="w-6 h-6 text-neutral-700" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-neutral-950 font-serif">
                {email || "OrgTrack User"}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAdmin ? "Organization Officer / Admin" : "Student Member"}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/requests/new"
            className="inline-flex items-center gap-2 bg-neutral-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-neutral-800 transition self-start sm:self-auto"
          >
            <span>New Request</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-neutral-950 font-serif">
              {isAdmin ? "Recent Organization Activity" : "My Request History"}
            </h2>
            <span className="text-xs text-neutral-500">
              {activities.length} {activities.length === 1 ? "record" : "records"}
            </span>
          </div>

          {loading ? (
            <div className="text-sm text-neutral-500 py-8 text-center">Loading activity...</div>
          ) : activities.length === 0 ? (
            <div className="border border-dashed border-neutral-200 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm text-neutral-600">No request activities found for your account yet.</p>
              <Link href="/catalog" className="inline-block text-xs font-medium underline text-neutral-900">
                Browse Equipment Catalog
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="border border-neutral-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-neutral-400" />
                      <span className="font-semibold text-sm text-neutral-950">
                        {act.item} (Qty {act.qty})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                      <span>{act.org}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Needed: {act.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Requester: {act.requester}
                      </span>
                    </div>
                    {act.remarks && (
                      <p className="text-xs text-neutral-500 pt-1">Remarks: {act.remarks}</p>
                    )}
                  </div>

                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border bg-neutral-50 text-neutral-800 border-neutral-200 self-start sm:self-center">
                    {act.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}