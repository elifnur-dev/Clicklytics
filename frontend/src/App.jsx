import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { checkHealth, getLinks, USE_MOCK } from "./api";

function SkeletonDashboard() {
  const [health, setHealth] = useState("kontrol ediliyor...");
  const [links, setLinks] = useState([]);

  useEffect(() => {
    checkHealth().then((data) => setHealth(data.status));
    getLinks().then(setLinks);
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clicklytics İskeleti</h1>
          <p className="mt-1 text-sm text-slate-600">
            Veri modu:{" "}
            <span className="font-semibold">
              {USE_MOCK ? "Mock Veri (VITE_USE_MOCK=true)" : "Gerçek API"}
            </span>
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            health === "ok"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          API /health: {health}
        </span>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Örnek Linkler</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-4">Kısa Kod</th>
                <th className="py-2 pr-4">Hedef URL</th>
                <th className="py-2 text-right">Tıklama</th>
              </tr>
            </thead>
            <tbody>
              {links.map((link) => (
                <tr key={link.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-mono text-blue-600">{link.short_code}</td>
                  <td className="py-3 pr-4 text-slate-700">{link.original_url}</td>
                  <td className="py-3 text-right font-semibold">{link.click_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <Routes>
          <Route path="*" element={<SkeletonDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
