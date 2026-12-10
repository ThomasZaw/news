#!/usr/bin/env python3
"""DEV ONLY. Write realistic sample data files so the site can be previewed with no network.

The GitHub workflow makes the real files from public feeds every 15 minutes. This script writes the same
files, in the same shape, from fixed sample stories (the prototype's 9 Dec 2026 headlines, plus a few US local
stories that the news filter must drop). Times are relative to now, so "2h ago" stays true.

    python scripts/dev_sample_data.py          # writes data/*.json (all listed in .gitignore)

The headlines go through the real tagging filter in scripts/fetch_feeds.py, so live.json shows what the
filter keeps and drops.
"""
import json, math, os, sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(__file__))
import fetch_feeds as ff  # noqa: E402

NOW = datetime.now(timezone.utc)
YGN = timezone(timedelta(hours=6, minutes=30))


def iso(h):
    return (NOW - timedelta(hours=h)).isoformat(timespec="seconds")


# title, source, topic, hours ago, outlets, has photo
RAW = [
    ("UN officials urge Security Council action and ICC referral after Myanmar genocide ruling", "DVB", "myanmar", 14, 9, True),
    ("Thailand traces Myanmar mine owners after river study flags 17 sites", "The Star", "myanmar", 10, 2, True),
    ("Sri Lanka issues red alert as Bay of Bengal deep depression heads toward cyclone", "EconomyNext", "weather", 8, 3, True),
    ("Myanmar kyat steadies as central bank holds reference rate at 2,100", "The Irrawaddy", "myanmar", 6, 2, False),
    ("Flood waters recede in Ayeyarwady towns after week of heavy rain", "Myanmar Now", "weather", 5, 2, True),
    ("Yangon fire services warn of electrical fires as cool season begins", "Global New Light of Myanmar", "myanmar", 3, 1, False),
    ("Mandalay rice traders report higher prices ahead of harvest", "BNI", "myanmar", 9, 1, False),
    ("Myanmar national team named for ASEAN Championship opener", "Myanmar Now", "myanmar", 12, 1, True),
    ("Shan State farmers turn to coffee as poppy prices fall", "Shan News", "myanmar", 16, 1, True),
    ("Japan protests US demands to fund nuclear reactors and mineral projects, FT reports", "CNA", "business", 9, 3, True),
    ("Asian shares edge higher as investors wait for US inflation data", "CNBC", "business", 4, 4, False),
    ("Houthis hit Saudi Arabia's Kingdom Tower, 13 injuries reported", "DW", "world", 7, 3, True),
    ("Thailand and Cambodia agree to reopen border crossings", "Al Jazeera", "world", 11, 5, True),
    ("Bangladesh election commission sets February poll date", "BBC", "world", 13, 4, False),
    ("Australia v New Zealand: first men's Test, day one", "The Guardian", "sports", 9, 1, True),
    ("Thai league leaders extend winning run to eight games", "Google News", "sports", 15, 1, False),
    ("Improve your iPad experience with these simple settings", "Engadget", "tech", 14, 1, True),
    ("Undersea cable repair restores internet speeds across Southeast Asia", "The Verge", "tech", 6, 2, True),
    ("မိုးလေဝသ ဌာနမှ ဘင်္ဂလားပင်လယ်အော် မုန်တိုင်း သတိပေး", "BBC News မြန်မာ", "burmese", 4, 1, True),
    ("ရန်ကုန်တွင် ရွှေဈေး ဆက်လက်မြင့်တက်", "ဧရာဝတီ", "burmese", 7, 1, False),
    ("မန္တလေး ဆန်ဈေး မြင့်တက်လာ", "Myanmar Now မြန်မာ", "burmese", 9, 1, False),
    # US local stories that the old feed let in. The filter must drop all of these.
    ("Mercy Hospital in Springfield wins state patient safety award", "Google News", "myanmar", 5, 1, False),
    ("Ohio State beats Michigan in college football rivalry game", "CBS Sports", "sports", 6, 1, False),
    ("Film premiere draws crowds to downtown Atlanta theater", "Google News", "world", 7, 1, False),
    ("Travis County commissioners approve new school budget", "Google News", "myanmar", 8, 1, False),
    ("Burma Road Cafe opens second location in Fresno, Calif.", "Google News", "myanmar", 4, 1, False),
]


def live():
    rows = []
    for k, (t, src, topic, h, n, pic) in enumerate(RAW):
        r = {"title": t, "url": f"https://example.org/story/{k}", "source": src, "topic": topic, "published": iso(h), "n": n}
        if pic:
            r["img"] = f"https://example.org/photo/{k}.jpg"
        if topic == "weather":
            r["mm"] = bool(ff.MMONLY.search(t)) or src in ("Myanmar Now",)
        rows.append(r)
    kept = ff.tag_items(rows) if hasattr(ff, "tag_items") else rows  # tag_items arrives in T5
    for i in kept:
        if i["topic"] == "myanmar" or (i["topic"] == "weather" and i.get("mm")):
            i["sub"] = "weather" if i["topic"] == "weather" else ff.sub_of(i["title"])
    return {"updated": NOW.isoformat(timespec="seconds"), "alerts": [], "items": kept}


def hours_local(n):
    start = (NOW.astimezone(YGN)).replace(minute=0, second=0, microsecond=0) - timedelta(hours=2)
    return [(start + timedelta(hours=i)).strftime("%Y-%m-%dT%H:%M") for i in range(n)]


def city_weather(base, wet=False):
    hrs = hours_local(170)
    hour = lambda s: int(s[11:13])
    temp = [round(base - 4 + 6 * math.sin((hour(s) - 9) / 24 * 2 * math.pi), 1) for s in hrs]
    days = [(NOW.astimezone(YGN) + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(7)]
    now_local = NOW.astimezone(YGN)
    return {
        "current": {"time": now_local.strftime("%Y-%m-%dT%H:00"), "temperature_2m": base, "relative_humidity_2m": 68,
                    "apparent_temperature": base + 2, "precipitation": 0, "weather_code": 63 if wet else 2,
                    "wind_speed_10m": 12, "wind_gusts_10m": 22, "is_day": 1 if 6 <= now_local.hour < 18 else 0},
        "hourly": {"time": hrs, "temperature_2m": temp, "relative_humidity_2m": [68] * len(hrs),
                   "precipitation_probability": [60 if wet else 0] * len(hrs), "weather_code": [63 if wet else 2] * len(hrs)},
        "daily": {"time": days, "weather_code": [2, 3, 61, 2, 1, 2, 3], "temperature_2m_max": [base + 4, base + 3, base + 2, base + 3, base + 4, base + 4, base + 3],
                  "temperature_2m_min": [base - 6] * 7, "precipitation_probability_max": [60 if wet else 0, 10, 40, 5, 0, 0, 10],
                  "uv_index_max": [8] * 7, "wind_gusts_10m_max": [30] * 7, "precipitation_sum": [12 if wet else 0, 0, 4, 0, 0, 0, 0],
                  "apparent_temperature_max": [base + 6] * 7},
    }


def weather():
    base = {"Yangon": 27, "Mandalay": 26, "Naypyitaw": 26, "Hpa-An": 28, "Mawlamyine": 28, "Pathein": 27, "Bago": 27,
            "Taunggyi": 18, "Sittwe": 27, "Myitkyina": 21, "Monywa": 26, "Kawthaung": 29}
    return {"updated": (NOW - timedelta(minutes=7)).isoformat(timespec="seconds"), "cities": {c: city_weather(t) for c, t in base.items()}}


def stations():
    t = (NOW - timedelta(minutes=7)).isoformat(timespec="minutes")
    return {"updated": NOW.isoformat(timespec="seconds"), "source": "Myanmar Department of Meteorology and Hydrology, via Ogimet",
            "stations": [{"id": "48097", "name": "Yangon (Kaba-Aye)", "lat": 16.9, "lon": 96.183, "time": t, "temp": 27, "rh": 70, "wind": 9, "storm": False},
                         {"id": "48042", "name": "Mandalay", "lat": 21.983, "lon": 96.1, "time": t, "temp": 26, "rh": 55, "wind": 6, "storm": False}]}


def quake(id_, mag, lat, lon, h, place, src="USGS"):
    return {"type": "Feature", "id": id_, "properties": {"mag": mag, "place": place, "time": int((NOW - timedelta(hours=h)).timestamp() * 1000),
                                                         "url": "https://earthquake.usgs.gov/earthquakes/eventpage/" + id_, "src": src, "srcs": [src]},
            "geometry": {"type": "Point", "coordinates": [lon, lat, 10]}}


def quakes():
    return {"features": [quake("us1", 3.0, 19.68, 96.2, 2, "6 km S of Pyinmana, Myanmar"),
                         quake("us2", 4.1, 24.1, 94.4, 30, "Myanmar-India border region"),
                         quake("us3", 3.6, 22.1, 95.9, 70, "central Myanmar"),
                         quake("us4", 4.6, 3.9, 95.9, 20, "northern Sumatra, Indonesia")]}


def enso():
    weeks = []
    for k, v in enumerate([1.9, 2.1, 2.4, 2.7, 3.0, 3.2, 3.4, 3.5]):
        weeks.append({"week": (NOW - timedelta(weeks=7 - k)).strftime("%Y-%m-%d"), "n12": v, "n3": v, "n34": v, "n4": v - .5})
    return {"updated": NOW.isoformat(timespec="seconds"), "weeks": weeks, "status": "El Niño Advisory",
            "synopsis": "El Niño is expected to continue through the northern spring.", "issued": "4 December 2026"}


def dmh():
    now = NOW.astimezone(YGN)
    old = (now - timedelta(days=12)).strftime("%Y-%m-%d %H:%M")
    return {"checked": now.strftime("%Y-%m-%d %H:%M"), "items": [
        {"kind": "Cyclone", "title": "Nothing to report", "body": "", "issued": old, "active": False, "url": "https://www.moezala.gov.mm/en/cyclone-warning"},
        {"kind": "Heavy rainfall", "title": "Heavy rainfall warning", "body": "Heavy rain in Ayeyarwady Region.", "issued": old, "active": False, "url": "https://www.moezala.gov.mm/en/heavy-rainfall-warning"}]}


def outlook():
    """Today's real shape: a storm far away (near the Maldives), a low chance in the Bay of Bengal, no tsunami threat."""
    iso = lambda t: t.isoformat(timespec="minutes")
    return {"checked": iso(NOW), "cyclone": {"src": "IMD", "url": "https://rsmcnewdelhi.imd.gov.in/", "kind": "outlook", "issued": iso(NOW - timedelta(hours=3)), "ok": iso(NOW),
                                            "bob": ["NIL", "NIL", "LOW", "LOW", "NIL", "NIL", "NIL"],
                                            "system": {"title": "Severe Cyclonic Storm Kaani over West Equatorial Indian Ocean", "cat": "Severe Cyclonic Storm", "name": "Kaani",
                                                       "lat": 1.5, "lon": 76.5, "km": 2613, "near": "Kawthaung", "bob": False}},
            "tsunami": {"src": "INCOIS", "ok": iso(NOW), "events": [], "myanmar": {"status": "Threat Level 0", "comment": "No impact expected, no flooding, no currents.",
                                                                                   "by": "DMH", "time": iso(NOW - timedelta(hours=20)), "threat": False}}}


def risk():
    names = ["Rakhine", "Chin", "Kachin", "Sagaing", "Shan", "Kayah", "Kayin", "Mon", "Tanintharyi", "Ayeyarwady", "Yangon", "Bago", "Magway", "Mandalay"]
    out = {n: {"level": 0, "why": []} for n in names}
    for n, why in (("Kachin", "Heavy rain forecast, 55 mm in a day"), ("Shan", "62 fire hotspots seen by satellite"),
                   ("Ayeyarwady", "Reported: Flood waters recede in Ayeyarwady towns"), ("Yangon", "Thunderstorm reported at Yangon weather station")):
        out[n] = {"level": 1, "why": [why]}
    return {"updated": (NOW - timedelta(minutes=7)).isoformat(timespec="seconds"), "regions": out}


def prices():
    return {"cbm": [["USD", 2100.0], ["EUR", 2450.5], ["SGD", 1620.0], ["THB", 61.2], ["CNY", 291.0]], "cbm_date": NOW.strftime("%-d %b %Y"),
            "gold_usd_oz": 2650, "gold_when": "Dec 9", "gold_kyattha": 2930000.0, "brent": "73.10", "brent_when": "Dec 9",
            "updated": NOW.isoformat(timespec="seconds")}


def hotspots():
    return {"date": NOW.strftime("%Y-%m-%d"), "points": [[21.0 + k * .05, 97.5 + k * .03, True] for k in range(12)]}


def markets():
    it = {"S&P 500": ("6,120.4", 0.4), "Dow Jones": ("44,210.1", 0.2), "Nasdaq": ("20,050.7", 0.6), "Brent crude": ("$73.10", -0.8),
          "Gold": ("$2,650", 0.3), "Bitcoin": ("$98,400", 1.2)}
    return {"updated": NOW.isoformat(timespec="seconds"), "items": {k: {"value": v, "change": c, "when": "Dec 9"} for k, (v, c) in it.items()}}


def gpm():
    return {"layer": "IMERG_Precipitation_Rate_30min", "time": (NOW - timedelta(hours=1)).strftime("%Y-%m-%dT%H:00:00Z")}


def version():
    return {"v": "dev"}


FILES = {"markets.json": markets, "gpm.json": gpm, "version.json": version, "live.json": live, "weather.json": weather, "stations.json": stations, "quakes.json": quakes, "enso.json": enso,
         "dmh.json": dmh, "outlook.json": outlook, "risk.json": risk, "prices.json": prices, "hotspots.json": hotspots}

if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    for name, fn in FILES.items():
        with open(os.path.join("data", name), "w", encoding="utf-8") as f:
            json.dump(fn(), f, ensure_ascii=False, indent=1)
    print("wrote sample", ", ".join(FILES))
