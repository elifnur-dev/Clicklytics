import { Link } from "react-router-dom";

export default function TopLinks({ links }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          En Çok Tıklanan 5 Link
        </h2>
        <span className="text-xs font-medium text-slate-400">Top 5</span>
      </div>

      {links.length === 0 ? (
        <p className="text-sm text-slate-500">
          Henüz sıralanacak link yok. Yukarıdan ilk linkini kısalt!
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {links.map((item, idx) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <a
                    href={item.short_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-sm font-semibold text-blue-600 hover:underline"
                  >
                    /{item.short_code}
                  </a>
                  <p className="truncate text-xs text-slate-500 max-w-md">
                    {item.original_url}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {item.click_count} tıklama
                </span>
                <Link
                  to={`/links/${item.id}/stats`}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  Grafikler →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
