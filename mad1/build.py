"""Turns content/*.md into data.js. Run after editing any content file:  python build.py"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from build_study import build

# The left-out numbers are machine-learning questions filed under MAD1 by mistake. They belong to MLP.
build(HERE, "MAD1", 10000, [198, 329, 297, 348, 349, 350, 351, 352, 353, 354])
