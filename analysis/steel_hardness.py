"""Plot the Rockwell A hardness readings of the carburized AISI 1018 specimens."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

# Five readings (HRA) per specimen, carburized at 900 °C
READINGS = {
    6: [51.32, 51.18, 51.78, 53.05, 55.52],
    12: [52.85, 51.70, 50.32, 55.70, 57.62],
    24: [53.25, 55.82, 57.28, 57.02, 54.35],
}
hours = list(READINGS)
means = [sum(v) / len(v) for v in READINGS.values()]

fig, ax = plt.subplots(figsize=(7.6, 5.4))
for i, (h, values) in enumerate(READINGS.items()):
    ax.scatter([h] * len(values), values, s=42, color="tab:blue", alpha=0.65, edgecolor="black",
               linewidth=0.6, zorder=3, label="Individual reading" if i == 0 else None)
ax.plot(hours, means, "--D", color="tab:red", markeredgecolor="black", markersize=8, linewidth=1.4,
        zorder=4, label="Average of five readings")
for h, m in zip(hours, means):
    ax.annotate(f"{m:.1f}", (h, m), xytext=(10, -15), textcoords="offset points", color="tab:red", fontweight="bold")
    print(f"{h:>2} h: {m:.2f} HRA")
ax.set(title="Surface hardness of AISI 1018 steel after carburizing at 900 °C",
       xlabel="Carburizing time (h)", ylabel="Rockwell hardness (HRA)", xlim=(3, 27), ylim=(49.5, 58.5), xticks=hours)
ax.grid(alpha=0.3)
ax.legend(loc="upper left")
fig.tight_layout()
fig.savefig(Path(__file__).parent.parent / "img/steel-hardness.png", dpi=160)
