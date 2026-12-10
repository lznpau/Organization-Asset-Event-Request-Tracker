"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Search, MapPin, Package, ArrowRight } from "lucide-react";

type AssetStatus = "Available" | "Reserved/In Use" | "Under Maintenance";

interface CatalogItem {
  id: string;
  name: string;
  category: "Equipment" | "Event Slot";
  quantity: number;
  location: string;
  status: AssetStatus;
}

const INITIAL_ASSETS: CatalogItem[] = [
  {
    id: "1",
    name: "Portable PA Speaker Set",
    category: "Equipment",
    quantity: 2,
    location: "CICT Student Council Room",
    status: "Available",
  },
  {
    id: "2",
    name: "Wireless Handheld Microphones (Pair)",
    category: "Equipment",
    quantity: 1,
    location: "CICT Student Council Room",
    status: "Reserved/In Use",
  },
  {
    id: "5",
    name: "8-Channel Audio Mixer",
    category: "Equipment",
    quantity: 1,
    location: "Tech Booth",
    status: "Under Maintenance",
  },
];

function StatusBadge({ status }: { status: AssetStatus }) {
  const styles: Record<AssetStatus, string> = {
    Available: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Reserved/In Use": "bg-amber-50 text-amber-700 border-amber-200",
    "Under Maintenance": "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AssetStatus>("All");

  const filteredItems = INITIAL_ASSETS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
              Asset &amp; Event Catalog
            </h1>
            <p className="text-neutral-500 mt-1 text-sm sm:text-base">
              Browse available organization equipment, event slots, quantities, and locations.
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

        {/* Search & Status Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search equipment, event slot, or location..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | AssetStatus)}
            className="px-4 py-2.5 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Reserved/In Use">Reserved/In Use</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="border border-neutral-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-neutral-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    {item.category}
                  </span>
                  <StatusBadge status={item.status} />
                </div>

                <h2 className="text-lg font-semibold text-neutral-950">{item.name}</h2>

                <div className="space-y-1.5 text-sm text-neutral-600">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-neutral-400" />
                    <span>Quantity: {item.quantity}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-neutral-400" />
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                <span className="text-xs text-neutral-400">ID #{item.id}</span>
                <Link
                  href={`/requests/new?item=${encodeURIComponent(item.name)}`}
                  className="text-sm font-medium text-neutral-900 hover:underline inline-flex items-center gap-1"
                >
                  <span>Request</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 border border-dashed border-neutral-200 rounded-xl text-sm text-neutral-500">
            No matching assets or event slots found.
          </div>
        )}
      </main>
    </div>
  );
}