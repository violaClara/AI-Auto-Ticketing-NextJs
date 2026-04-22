"use client";

import { FormEvent, useMemo, useState } from "react";

type TicketResponse = {
  ticket_id: string;
  timestamp: string;
  complaint: string;
  client_name?: string | null;
  ai_result: {
    category: string;
    priority: string;
    target_division: string;
    reason: string;
  };
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const GOOGLE_SHEET_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL ?? "";

export default function Home() {
  const [clientName, setClientName] = useState("");
  const [complaint, setComplaint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TicketResponse | null>(null);

  const canSubmit = useMemo(() => complaint.trim().length >= 5, [complaint]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/tickets/route`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          complaint: complaint.trim(),
          client_name: clientName.trim() || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.detail || "Failed to classify ticket");
      }
      setResult(data as TicketResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  function onClear() {
    setClientName("");
    setComplaint("");
    setError("");
    setResult(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Corporate Service Desk
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
                AI-Powered IT Helpdesk Router
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Klasifikasi tiket keluhan otomatis untuk operasional IT: kategori,
                prioritas, dan divisi tujuan langsung tersimpan ke Google Spreadsheet.
              </p>
            </div>
            <div className="space-y-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <p className="font-medium">System Status</p>
                <p>Ready for ticket routing</p>
              </div>
              {GOOGLE_SHEET_URL ? (
                <a
                  href={GOOGLE_SHEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Open Google Spreadsheet
                </a>
              ) : null}
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Input Ticket</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                Internal Use
              </span>
            </div>

            <form className="space-y-5" onSubmit={onSubmit}>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Nama Klien (opsional)</span>
                <input
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  placeholder="Contoh: PT Maju Jaya"
                />
              </label>

              <label className="block text-sm">
                <span className="font-medium text-slate-700">Keluhan</span>
                <textarea
                  className="mt-1.5 h-44 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
                  value={complaint}
                  onChange={(event) => setComplaint(event.target.value)}
                  placeholder="Contoh: Internet kantor mati total dari pagi, semua staff tidak bisa akses sistem."
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Gunakan deskripsi yang jelas agar AI lebih akurat.
                </p>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                  type="submit"
                  disabled={!canSubmit || loading}
                >
                  {loading ? "Processing..." : "Route Ticket"}
                </button>
                <button
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="button"
                  onClick={onClear}
                  disabled={loading}
                >
                  Clear Input
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Routing Result</h2>
            <p className="mt-1 text-sm text-slate-600">
              Hasil klasifikasi AI dan status penyimpanan ke Google Sheet.
            </p>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            {result ? (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <p className="text-slate-500">Ticket ID</p>
                  <p className="font-semibold text-slate-900">{result.ticket_id}</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-xs text-slate-500">Kategori</p>
                    <p className="mt-1 font-semibold">{result.ai_result.category}</p>
                  </div>
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-xs text-slate-500">Prioritas</p>
                    <p className="mt-1 font-semibold">{result.ai_result.priority}</p>
                  </div>
                  <div className="rounded-lg bg-white p-3">
                    <p className="text-xs text-slate-500">Divisi Tujuan</p>
                    <p className="mt-1 font-semibold">{result.ai_result.target_division}</p>
                  </div>
                </div>
                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">Alasan AI</p>
                  <p className="mt-1 text-slate-700">{result.ai_result.reason}</p>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
                Belum ada hasil. Isi form lalu tekan &quot;Route Ticket&quot;.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
