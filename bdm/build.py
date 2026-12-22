"""Builds BDM's data.js from content/*.md. Run: python bdm/build.py"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from build_study import build

# Numbers 1-62 are the original questions and 101 onwards were added for topics around them.
build(HERE, "BDM", 40000)
