"""Builds GenAI's data.js from content/*.md. Run: python genai/build.py"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from build_study import build

# Numbers 1-169 are the original questions and 201 onwards were split out of them.
build(HERE, "GenAI", 30000)
