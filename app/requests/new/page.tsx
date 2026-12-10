"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Upload, FileText, ArrowLeft, CheckCircle2, X } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";

const AVAILABLE_ITEMS = [
  "Portable PA Speaker Set",
  "HD Multimedia Projector",
  "Wireless Handheld Microphones (Pair)",
  "Multi-Purpose Seminar Hall",
  "8-Channel Audio Mixer",
];

function RequestFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedItem = searchParams.get("item") || "";

  const [checkedAuth, setCheckedAuth] = useState(false);
  const [requesterName, setRequesterName] = useState("");
  const [organization, setOrganization] = useState("");
  const [selectedAsset, setSelectedAsset] = useState(preselectedItem);
  const [quantity, setQuantity] = useState(1);
  const [neededDate, setNeededDate] = useState("");
  const [neededTime, setNeededTime] = useState("");
  const [purpose, setPurpose] = useState("");

  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("orgtrack_user");
    if (!user) {
      router.replace(
        "/login?redirect=" +
          encodeURIComponent(window.location.pathname + window.location.search)
      );
      return;
    }
    const id = setTimeout(() => setCheckedAuth(true), 0);
    return () => clearTimeout(id);
  }, [router]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!checkedAuth) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setProofFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProofFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let proofUrl = "";
      if (proofFile) {
        const fileRef = ref(storage, `proofs/${Date.now()}-${proofFile.name}`);
        await uploadBytes(fileRef, proofFile);
        proofUrl = await getDownloadURL(fileRef);
      }

      await addDoc(collection(db, "requests"), {
        requester: requesterName,
        org: organization,
        item: selectedAsset,
        qty: Number(quantity),
        date: neededDate,
        time: neededTime,
        purpose,
        hasProof: Boolean(proofFile),
        proofUrl,
        proofName: proofFile?.name || "",
        status: "Pending",
        remarks: "",
        createdAt: serverTimestamp(),
      });

      setSubmitted(true);
      setTimeout(() => {
        router.push("/requests");
      }, 1000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10 space-y-8">
      <div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
          Submit Asset / Event Request
        </h1>
        <p className="text-neutral-500 mt-1 text-sm sm:text-base">
          Fill out the request details and attach your signed request letter or soft copy.
        </p>
      </div>

      {submitted ? (
        <div className="border border-emerald-200 bg-emerald-50 text-emerald-900 rounded-xl p-6 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold">Request saved to database!</p>
            <p className="text-sm text-emerald-700">Redirecting to Request Tracker...</p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Requester Full Name *</label>
              <input
                type="text"
                required
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz"
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Student Organization *</label>
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g., CICT Student Council"
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Asset or Event Slot *</label>
              <select
                required
                value={selectedAsset}
                onChange={(e) => setSelectedAsset(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-neutral-900"
              >
                <option value="">Select equipment or event slot...</option>
                {AVAILABLE_ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Quantity *</label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Needed Date *</label>
              <input
                type="date"
                required
                value={neededDate}
                onChange={(e) => setNeededDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-800">Needed Time / Schedule *</label>
              <input
                type="text"
                required
                value={neededTime}
                onChange={(e) => setNeededTime(e.target.value)}
                placeholder="e.g., 8:00 AM - 12:00 PM"
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-neutral-800">Purpose / Event Details *</label>
            <textarea
              rows={3}
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Briefly describe the activity or event where the item will be used..."
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-800 block">
              Signed Letter / Request Slip (Image or PDF)
            </label>

            {!proofFile ? (
              <label className="border-2 border-dashed border-neutral-200 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-neutral-400 transition">
                <Upload className="w-6 h-6 text-neutral-400 mb-2" />
                <span className="text-sm font-medium text-neutral-700">
                  Click to upload photo or PDF
                </span>
                <span className="text-xs text-neutral-400 mt-1">PNG, JPG, or PDF up to 10MB</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="border border-neutral-200 rounded-xl p-4 space-y-3 bg-neutral-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-neutral-800 truncate">
                    <FileText className="w-4 h-4 text-neutral-500 shrink-0" />
                    <span className="truncate">{proofFile.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearFile}
                    className="text-neutral-500 hover:text-rose-600 p-1"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {previewUrl && proofFile.type.startsWith("image/") && (
                  <img
                    src={previewUrl}
                    alt="Request proof preview"
                    className="max-h-64 rounded-lg border border-neutral-200 object-contain bg-white mx-auto"
                  />
                )}

                {previewUrl && proofFile.type === "application/pdf" && (
                  <iframe
                    src={previewUrl}
                    title="PDF Proof Preview"
                    className="w-full h-64 rounded-lg border border-neutral-200 bg-white"
                  />
                )}
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Link
              href="/catalog"
              className="px-5 py-2.5 text-sm font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="bg-neutral-900 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-neutral-800 transition disabled:opacity-50"
            >
              {saving ? "Saving..." : "Submit Request"}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

export default function NewRequestPage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />
      <Suspense
        fallback={<div className="p-10 text-center text-sm text-neutral-500">Loading form...</div>}
      >
        <RequestFormContent />
      </Suspense>
    </div>
  );
}