export const mockUser = {
  id: 1,
  email: "demo@clicklytics.dev",
};

export const initialMockLinks = [
  {
    id: 1,
    short_code: "a7Kx2Qp",
    short_url: "http://localhost:8000/a7Kx2Qp",
    original_url: "https://fastapi.tiangolo.com/tutorial/",
    click_count: 42,
    created_at: "2026-12-11T09:30:00Z",
  },
  {
    id: 2,
    short_code: "m9Lp4Zr",
    short_url: "http://localhost:8000/m9Lp4Zr",
    original_url: "https://react.dev/learn",
    click_count: 28,
    created_at: "2026-12-11T10:15:00Z",
  },
  {
    id: 3,
    short_code: "x3Bn8Vt",
    short_url: "http://localhost:8000/x3Bn8Vt",
    original_url: "https://tailwindcss.com/docs",
    click_count: 15,
    created_at: "2026-12-11T11:00:00Z",
  },
];

export function buildMockStats(linkId, days = 7) {
  const today = new Date();
  const daily = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    daily.push({
      date: dateStr,
      clicks: i % 2 === 0 ? (i % 5) + 2 : 0,
    });
  }
  const totalClicks = daily.reduce((sum, item) => sum + item.clicks, 0);
  return {
    link_id: Number(linkId),
    total_clicks: totalClicks,
    daily,
    devices: { mobile: 18, desktop: 14, tablet: 3 },
    browsers: { Chrome: 20, Safari: 10, Firefox: 5 },
    referrers: { "instagram.com": 14, direct: 16, "google.com": 5 },
  };
}
