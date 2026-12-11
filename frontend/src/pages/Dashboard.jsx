import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopLinks from "../components/TopLinks";
import { createLink, deleteLink, getLinks, getTopLinks } from "../api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState([]);
  const [topLinks, setTopLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [allLinks, top] = await Promise.all([getLinks(), getTopLinks()]);
      setLinks(allLinks);
      setTopLinks(top);
    } catch (err) {
      if (err.status === 401) {
        navigate("/login");
        return;
      }
      setError(err.message || "Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
    const handleFocus = () => loadData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createLink(url.trim());
      setUrl("");
      await loadData();
    } catch (err) {
      if (err.status === 401) {
        navigate("/login");
        return;
      }
      setError(err.message || "Link kısaltılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteLink(id);
      await loadData();
    } catch (err) {
      setError(err.message || "Link silinemedi.");
    }
  };

  const handleCopy = async (shortUrl, id) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Yeni Link Kısalt</h1>
        <p className="mt-1 text-sm text-slate-500">
          Uzun adresini yapıştır, 7 karakterlik kısa link ve anlık analitik kazan.
        </p>

        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://ornek.com/uzun-adres"
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Kısaltılıyor..." : "Kısalt"}
          </button>
        </form>
      </section>

      <TopLinks links={topLinks} />

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Linklerim</h2>
          <button
            type="button"
            onClick={loadData}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Yenile
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Yükleniyor...</p>
        ) : links.length === 0 ? (
          <p className="text-sm text-slate-500">
            Henüz kısaltılmış linkin yok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Kısa Link</th>
                  <th className="py-2 pr-4">Hedef URL</th>
                  <th className="py-2 pr-4 text-right">Tıklama</th>
                  <th className="py-2 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <tr
                    key={link.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={link.short_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono font-semibold text-blue-600 hover:underline"
                        >
                          {link.short_code}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(link.short_url, link.id)}
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100"
                        >
                          {copiedId === link.id ? "Kopyalandı" : "Kopyala"}
                        </button>
                      </div>
                    </td>
                    <td className="max-w-xs truncate py-3 pr-4 text-slate-700">
                      {link.original_url}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold text-slate-800">
                      {link.click_count}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/links/${link.id}/stats`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                        >
                          İstatistikler
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(link.id)}
                          className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
