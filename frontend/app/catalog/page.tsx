"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Plus, Search, Package, X, CheckCircle2, XCircle } from "lucide-react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  available: boolean;
}

const STARTER_ITEMS: Omit<EquipmentItem, "id">[] = [
  { name: "HD Multimedia Projector", category: "Audio-Visual", quantity: 3, available: true },
  { name: "Portable PA Sound System", category: "Audio-Visual", quantity: 2, available: true },
  { name: "Wireless Dual Microphone Set", category: "Audio-Visual", quantity: 4, available: true },
  { name: "Folding Event Tables (6ft)", category: "Event Furniture", quantity: 10, available: true },
  { name: "Monobloc Chairs (Set of 20)", category: "Event Furniture", quantity: 5, available: false },
];

export default function CatalogPage() {
  const router = useRouter();
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("student");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Add Equipment Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Audio-Visual");
  const [newQty, setNewQty] = useState(1);
  const [newAvailable, setNewAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("orgtrack_user");
    let detectedRole = "student";
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        detectedRole = String(parsed?.role || "").toLowerCase();
      } catch {
        detectedRole = rawUser.toLowerCase();
      }
    }

    const loadCatalog = async () => {
      setIsLoggedIn(Boolean(rawUser));
      setRole(detectedRole);
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, "equipment"));
        if (snap.empty) {
          const seeded: EquipmentItem[] = [];
          for (const starter of STARTER_ITEMS) {
            const ref = await addDoc(collection(db, "equipment"), {
              ...starter,
              createdAt: serverTimestamp(),
            });
            seeded.push({ id: ref.id, ...starter });
          }
          setItems(seeded);
        } else {
          const rows: EquipmentItem[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: data.name || "",
              category: data.category || "General",
              quantity: Number(data.quantity) || 1,
              available: data.available !== false,
            };
          });
          setItems(rows);
        }
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadCatalog, 0);
    return () => clearTimeout(timer);
  }, []);

  const isAdmin =
    role.includes("admin") ||
    role.includes("organizer") ||
    role.includes("officer") ||
    role.includes("staff");

  const handleToggleAvailability = async (item: EquipmentItem) => {
    if (!isAdmin) return;
    const nextAvailable = !item.available;
    await updateDoc(doc(db, "equipment", item.id), { available: nextAvailable });
    setItems((prev) =>
      prev.map((eq) => (eq.id === item.id ? { ...eq, available: nextAvailable } : eq))
    );
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newName.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: newName.trim(),
        category: newCategory.trim() || "General",
        quantity: Number(newQty) || 1,
        available: newAvailable,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, "equipment"), payload);
      setItems((prev) => [{ id: ref.id, ...payload }, ...prev]);
      setNewName("");
      setNewQty(1);
      setNewAvailable(true);
      setShowAddModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestClick = (itemName: string) => {
    const target = `/requests/new?item=${encodeURIComponent(itemName)}`;
    if (!isLoggedIn) {
      router.push(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    router.push(target);
  };

  const filtered = items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
              Equipment & Asset Catalog
            </h1>
            <p className="text-neutral-500 mt-1 text-sm sm:text-base">
              Check real-time availability before submitting an organization request.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-neutral-900 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-neutral-800 transition self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Equipment</span>
            </button>
          )}
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search equipment or category..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-sm text-neutral-500">Loading catalog...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="border border-neutral-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-neutral-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        item.available
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {item.available ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Available
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Unavailable
                        </>
                      )}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-neutral-950">{item.name}</h2>

                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Package className="w-4 h-4 text-neutral-400" />
                    <span>Total Units: {item.quantity}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!item.available}
                    onClick={() => handleRequestClick(item.name)}
                    className="flex-1 bg-neutral-900 text-white text-xs font-medium py-2.5 px-3 rounded-lg hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed transition"
                  >
                    {item.available ? "Request Item" : "Currently Unavailable"}
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item)}
                      className="px-3 py-2.5 text-xs font-medium border border-neutral-200 rounded-lg text-neutral-700 hover:bg-neutral-50 transition"
                    >
                      {item.available ? "Set Unavailable" : "Set Available"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-neutral-200 rounded-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold font-serif text-neutral-950">Add New Equipment</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-neutral-500 hover:text-neutral-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEquipment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-700">Equipment Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., DSLR Camera Kit"
                  className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-neutral-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-neutral-900"
                  >
                    <option value="Audio-Visual">Audio-Visual</option>
                    <option value="Event Furniture">Event Furniture</option>
                    <option value="Documentation">Documentation</option>
                    <option value="Venue & Logistics">Venue & Logistics</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-neutral-700">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newQty}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newAvailable}
                  onChange={(e) => setNewAvailable(e.target.checked)}
                  className="rounded border-neutral-300"
                />
                <span>Available for borrowing immediately</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium border border-neutral-200 rounded-lg text-neutral-700 hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Equipment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}