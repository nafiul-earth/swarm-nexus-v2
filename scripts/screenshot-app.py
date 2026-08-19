#!/usr/bin/env python3
"""Capture viewport screenshots of the running SwarmNexus demo."""

from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "screenshots" / "app"
BASE = "http://localhost:3000"
VIEWPORT = {"width": 1440, "height": 900}

PAGES = [
    ("dashboard", "/"),
    ("today", "/today"),
    ("architecture", "/architecture"),
    ("partners", "/partners"),
    ("policy-packs", "/policy-packs"),
    ("physical", "/physical"),
    ("processes", "/processes"),
    ("cases", "/cases"),
    ("case-mesh", "/cases/case-missing-shipment-140m"),
    ("plan", "/plan"),
    ("knowledge", "/knowledge"),
    ("replay", "/replay"),
    ("trust-spine", "/trust-spine"),
    ("executive", "/executive"),
]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport=VIEWPORT, device_scale_factor=2)
        for slug, path in PAGES:
            url = f"{BASE}{path}"
            page.goto(url, wait_until="networkidle")
            page.wait_for_timeout(800)
            out = OUT / f"{slug}.png"
            page.screenshot(path=str(out), full_page=False)
            print(f"{path} → {out.relative_to(ROOT)}")
        browser.close()


if __name__ == "__main__":
    main()
