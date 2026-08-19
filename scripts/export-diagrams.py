#!/usr/bin/env python3
"""Rasterize docs/diagrams/*.html SVGs to docs/screenshots/*.png via Playwright."""

from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "docs" / "diagrams"
OUT = ROOT / "docs" / "screenshots"
SCALE = 2


def export(src: Path, out: Path, scale: int = SCALE) -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(device_scale_factor=scale)
        page.goto(src.resolve().as_uri())
        page.wait_for_load_state("networkidle")
        page.evaluate("() => document.fonts.ready")
        page.locator("svg").first.screenshot(path=str(out), omit_background=True)
        browser.close()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(SRC.glob("*.html"))
    if not files:
        raise SystemExit(f"No diagrams in {SRC}")
    for src in files:
        out = OUT / f"{src.stem}.png"
        print(f"{src.name} → {out.relative_to(ROOT)}")
        export(src, out)


if __name__ == "__main__":
    main()
