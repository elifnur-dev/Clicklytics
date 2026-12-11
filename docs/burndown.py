import csv
from collections import defaultdict
from pathlib import Path

import matplotlib.pyplot as plt

SPRINT_TOTALS = {1: 23, 2: 18}


def main():
    csv_path = Path(__file__).parent / "burndown.csv"
    if not csv_path.exists():
        print("burndown.csv bulunamadi.")
        return

    sprints = defaultdict(list)
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if not row.get("sprint") or not row.get("saat") or not row.get("kalan_puan"):
                continue
            sprint_num = int(row["sprint"])
            hour = float(row["saat"])
            remaining = float(row["kalan_puan"])
            sprints[sprint_num].append((hour, remaining))

    if not sprints:
        print("burndown.csv henuz veri icermiyor. Saatlik kayit ekledikten sonra tekrar calistirin.")
        return

    for sprint_num, points in sorted(sprints.items()):
        points.sort(key=lambda item: item[0])
        hours = [p[0] for p in points]
        remaining = [p[1] for p in points]

        total = SPRINT_TOTALS.get(sprint_num, remaining[0])
        max_hour = max(max(hours), 8)

        plt.figure(figsize=(8, 4.5))
        plt.plot([0, max_hour], [total, 0], linestyle="--", color="gray", label="Ideal")
        plt.plot(hours, remaining, marker="o", linewidth=2, color="#2563eb", label="Gerceklesen")
        plt.title(f"Clicklytics - Sprint {sprint_num} Burndown")
        plt.xlabel("Saat")
        plt.ylabel("Kalan Puan")
        plt.ylim(bottom=0)
        plt.grid(True, linestyle=":", alpha=0.6)
        plt.legend()
        plt.tight_layout()

        out_path = Path(__file__).parent / f"burndown-sprint-{sprint_num}.png"
        plt.savefig(out_path, dpi=150)
        plt.close()
        print(f"Grafik olusturuldu: {out_path}")


if __name__ == "__main__":
    main()
