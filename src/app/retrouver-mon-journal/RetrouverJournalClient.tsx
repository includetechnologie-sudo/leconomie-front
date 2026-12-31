"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MOBILE_MONEY_COUNTRIES, type CountryOption } from "@/components/payment/PaymentMethodSelector";

export default function RetrouverJournalClient() {
  const router = useRouter();
  const [country, setCountry] = useState<CountryOption>(MOBILE_MONEY_COUNTRIES[0]);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!phone) { setError("Veuillez renseigner votre numéro."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/journal/retrouver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `${country.dial}${phone}` }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/mon-compte#achats");
      } else {
        setError(data.error || "Numéro introuvable.");
      }
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-sm w-full p-8">
        <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4">
          <svg width="22" height="22" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <h1 className="font-serif text-xl font-bold mb-1">Retrouver mon journal</h1>
        <p className="text-sm text-gray-500 mb-6">
          Entrez le numéro utilisé lors de votre achat pour retrouver vos journaux déjà payés.
        </p>

        <div className="relative mb-4">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-200">
            <button
              type="button"
              onClick={() => setCountryOpen(!countryOpen)}
              className="flex items-center gap-1 px-3 py-2.5 bg-gray-50 border-r border-gray-200 text-sm hover:bg-gray-100 transition shrink-0"
            >
              <span className="text-base">{country.flag}</span>
              <span className="text-gray-600 font-medium">+{country.dial}</span>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-gray-400">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="6XX XX XX XX"
              className="flex-1 px-3 py-2.5 text-sm focus:outline-none min-w-0"
              autoFocus
            />
          </div>
          {countryOpen && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {MOBILE_MONEY_COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => { setCountry(c); setCountryOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-red-50 transition text-left ${
                    c.code === country.code ? "bg-red-50 text-red-600 font-medium" : "text-gray-700"
                  }`}
                >
                  <span className="text-base">{c.flag}</span>
                  <span className="flex-1">{c.name}</span>
                  <span className="text-gray-400 text-xs">+{c.dial}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-red-600 text-xs mb-3">{error}</p>}

        <button onClick={handleSubmit} disabled={loading}
          className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition text-sm disabled:opacity-60">
          {loading ? "Recherche…" : "Retrouver mon journal"}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4">
          Pas encore de journal acheté ? <Link href="/magazine?tab=quotidien" className="text-red-600 hover:underline">Lire le numéro du jour</Link>
        </p>
      </div>
    </div>
  );
}
