"""Compare the archive's equilibrium temperatures with the physical law T = 278.3 K * S**0.25.

Data: NASA Exoplanet Archive, Planetary Systems Composite Parameters, downloaded February 2026.
pl_insol is the starlight received relative to Earth; pl_eqt is the equilibrium temperature in K.
"""
from pathlib import Path
import numpy as np
import pandas as pd

data = pd.read_csv(Path(__file__).parent / "exoplanets.csv")
S, T = data["pl_insol"].to_numpy(), data["pl_eqt"].to_numpy()

# Physics: absorbed starlight equals emitted heat, with zero albedo and even heat spread.
# At S = 1 (solar constant 1361 W/m2): T = (1361 / (4 * sigma)) ** 0.25
sigma = 5.670374e-8
T_earth = (1361 / (4 * sigma)) ** 0.25
law = T_earth * S ** 0.25
r2 = 1 - ((T - law) ** 2).sum() / ((T - T.mean()) ** 2).sum()

# Straight-line fit in log-log space: the slope is the exponent
exponent, intercept = np.polyfit(np.log10(S), np.log10(T), 1)

print(f"Planets: {len(data):,}")
print(f"Law: T = {T_earth:.1f} K * S^0.25, R2 = {r2:.3f}")
print(f"Fit: T = {10 ** intercept:.1f} K * S^{exponent:.3f}")
