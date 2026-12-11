import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PALETTE = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
];

function EmptyChart({ message }) {
  return (
    <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-400">
      {message}
    </div>
  );
}

export default function ClickCharts({ stats }) {
  const dailyLabels = stats.daily.map((d) => d.date.slice(5));
  const dailyValues = stats.daily.map((d) => d.clicks);

  const lineData = {
    labels: dailyLabels,
    datasets: [
      {
        label: "Günlük Tıklamalar",
        data: dailyValues,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.12)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const deviceEntries = Object.entries(stats.devices || {});
  const browserEntries = Object.entries(stats.browsers || {});
  const referrerEntries = Object.entries(stats.referrers || {});

  const deviceData = {
    labels: deviceEntries.map(([k]) => k),
    datasets: [
      {
        data: deviceEntries.map(([, v]) => v),
        backgroundColor: PALETTE.slice(0, deviceEntries.length),
      },
    ],
  };

  const browserData = {
    labels: browserEntries.map(([k]) => k),
    datasets: [
      {
        label: "Tıklama",
        data: browserEntries.map(([, v]) => v),
        backgroundColor: "#2563eb",
        borderRadius: 6,
      },
    ],
  };

  const referrerData = {
    labels: referrerEntries.map(([k]) => k),
    datasets: [
      {
        label: "Tıklama",
        data: referrerEntries.map(([, v]) => v),
        backgroundColor: "#10b981",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Günlük Tıklama Grafiği
        </h2>
        <div className="h-64">
          <Line
            data={lineData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: { precision: 0 },
                },
              },
            }}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Cihaz Dağılımı
          </h3>
          {deviceEntries.length === 0 ? (
            <EmptyChart message="Henüz cihaz verisi yok" />
          ) : (
            <div className="h-52">
              <Doughnut
                data={deviceData}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Tarayıcılar
          </h3>
          {browserEntries.length === 0 ? (
            <EmptyChart message="Henüz tarayıcı verisi yok" />
          ) : (
            <div className="h-52">
              <Bar
                data={browserData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                }}
              />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Trafik Kaynakları (Referrer)
          </h3>
          {referrerEntries.length === 0 ? (
            <EmptyChart message="Henüz kaynak verisi yok" />
          ) : (
            <div className="h-52">
              <Bar
                data={referrerData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
