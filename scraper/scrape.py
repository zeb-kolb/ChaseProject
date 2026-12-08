import os
import re
import sys
import time
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

import requests
from bs4 import BeautifulSoup
from supabase import create_client

LOCATION = "chase"
DAYS_AHEAD = 14
TZ = ZoneInfo("America/New_York")
HEADERS = {"User-Agent": "my-menu-search/0.1 (contact: you@example.com)"}

def parse_start(label, day):
    m = re.search(r"\((\d{1,2})(?::(\d\d))?\s*(am|pm)", label, re.I)
    if not m:
        return None
    h, mins, ap = int(m[1]), int(m[2] or 0), m[3].lower()
    h = h % 12 + (12 if ap == "pm" else 0)
    return datetime(day.year, day.month, day.day, h, mins, tzinfo=TZ).isoformat()

def parse_day(html, day):
    soup = BeautifulSoup(html, "html.parser")
    items, occ = {}, {}
    for btn in soup.select("button.c-tabs-nav__link"):
        label = btn.get_text(" ", strip=True)
        panel = soup.find(id=btn.get("aria-controls"))
        if not panel:
            continue
        starts = parse_start(label, day)
        for st in panel.select(".menu-station"):
            sb = st.select_one("button.toggle-menu-station-data")
            station = sb.get_text(strip=True) if sb else ""
            for a in st.select("li.menu-item-li a.show-nutrition"):
                rid = int(a["data-recipe"])
                cls = a.get("class", [])
                items[rid] = {
                    "recipe_id": rid,
                    "name": a.get_text(strip=True),
                    "allergens": sorted(c[len("allergen-"):] for c in cls if c.startswith("allergen-")),
                    "diet_tags": sorted(c[len("prop-"):] for c in cls if c.startswith("prop-")),
                }
                key = (rid, LOCATION, day.isoformat(), label, station)
                occ[key] = {
                    "recipe_id": rid, "location": LOCATION,
                    "serve_date": day.isoformat(), "meal": label,
                    "starts_at": starts, "station": station,
                }
    return list(items.values()), list(occ.values())

def main():
    sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])
    today = datetime.now(TZ).date()
    total = 0
    for i in range(DAYS_AHEAD + 1):
        day = today + timedelta(days=i)
        r = requests.get(f"https://dining.unc.edu/locations/{LOCATION}/",
                         params={"date": day.isoformat()}, headers=HEADERS, timeout=30)
        r.raise_for_status()
        items, occ = parse_day(r.text, day)
        if not occ:
            print(f"{day}: no items parsed, skipping (not deleting old data)")
            continue
        sb.table("items").upsert(items).execute()
        sb.table("occurrences").delete().eq("location", LOCATION) \
            .eq("serve_date", day.isoformat()).execute()
        sb.table("occurrences").insert(occ).execute()
        total += len(occ)
        print(f"{day}: {len(items)} items, {len(occ)} servings")
        time.sleep(3)  # be polite
    if total == 0:
        sys.exit("Parsed zero servings across all days; site may have changed or blocked us")

if __name__ == "__main__":
    main()