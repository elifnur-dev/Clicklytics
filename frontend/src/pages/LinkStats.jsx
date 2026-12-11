import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ClickCharts from "../components/ClickCharts";
import { getLinks, getLinkStats } from "../api";

export default function LinkStats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [days, setDays] = useState(7);
  const [stats, setStats] = useState(null);
  const [linkInfo, setLinkInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([getLinkStats(id, days), getLinks()])
      .then(([statsData, linksData]) => {
        if (!active) return;
        setStats(statsData);
        const matched = linksData.find((item) => String(item.id) === String(id));
        setLinkInfo(matched || null);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          navigate("/login");
          return;
        }
        setError(err.message || "İstatistikler yüklenemedi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, days, navigate]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
            ← Panele Dön
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Link İstatistikleri {linkInfo ? `(/${linkInfo.short_code})` : `#${id}`}
          </h1>
          {linkInfo && (
            <p className="mt-1 truncate text-sm text-slate-500 max-w-xl">
              {linkInfo.original_url}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setDays(7)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              days === 7
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Son 7 Gün
          </button>
          <button
            type="button"
            onClick={() => setDays(30)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              days === 30
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Son 30 Gün
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Grafikler yükleniyor...
        </div>
      ) : (
        stats && (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-sm text-slate-500">Toplam Tıklama</span>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {stats.total_clicks}
              </p>
            </div>
            <ClickCharts stats={stats} />
          </>
        )
      )}
    </main>
  );
}
