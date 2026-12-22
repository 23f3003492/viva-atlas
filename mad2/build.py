"""Turns content/*.md into data.js. Run after editing any content file:  python build.py"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from build_study import build

build(HERE, "MAD2", 20000)
