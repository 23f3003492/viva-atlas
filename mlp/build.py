"""Builds MLP's data.js from content/*.md. Run: python mlp/build.py"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from build_study import build

# Numbers 1-1046 are the original questions and 2001-2090 the later community reports.
# Left out: 62 and 366 (no question was asked), 205, 476 and 796 (notes, not questions).
build(HERE, "MLP", 0, [62, 205, 366, 476, 796])
