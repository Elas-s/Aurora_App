# 🌌 Northern Lights Tonight in Iceland

![tests](https://github.com/Elas-s/Aurora_App/actions/workflows/tests.yml/badge.svg) 

🌍 **Try it live:** [aurora.chayma.dev](https://aurora.chayma.dev/)

<p align="center">
  <img src="docs/screenshot.png" alt="The app on a phone" width="300">
</p>

> *Somewhere above Iceland tonight, the sky might start to dance.
> This little app tells you when to step outside, and where to stand.*


https://github.com/user-attachments/assets/2be2a6f6-fca9-4df9-80bc-9e5f0bc90364



---

## 💚 Why I built this

Seeing the northern lights is one of those moments people remember for the rest of their lives.
Green ribbons rolling over a black sky, the cold on your cheeks, everyone around you suddenly quiet.

But catching them is tricky. Most aurora apps give you a single number, the Kp index, and leave
you guessing. Standing in the dark in Iceland, what you really want to know is:

- 🌑 *Is it dark enough yet?*
- ☁️ *Will the clouds hide everything?*
- 🌕 *Is the moon too bright tonight?*
- 🌬️ *Is it even safe to drive out there?*

So I built an app that asks all of those questions for you. It listens to the sun, the clouds,
the moon and the wind, and turns them into one simple answer: **your chance of seeing the aurora,
hour by hour, tonight.**

---

## ✨ What it does for you

- 🕐 **Tonight, hour by hour.** Every dark hour gets a score from 0 to 100, and the app points you to the best one.
- 🔭 **A darker spot nearby.** I gathered 26 well-loved aurora spots around Iceland, from lighthouses on Reykjanes to the shores of Jökulsárlón. If one within 50 km scores higher than where you are, the app gently suggests it.
- 💬 **Kind, useful tips.** When to look up, wind warnings in m/s (Icelandic gusts can rip a car door open), snow and rain, a bright moon, and a reminder to dress warmer than you think. ☕🧣
- 🔎 **Search as you type.** Start typing a town (or one of the dark spots) and pick it from the list. No Icelandic keyboard needed: *thingvellir* finds Þingvellir.
- 🌦️ **A living sky.** The page looks like the sky outside right now: light by day, purple at twilight, starry at night. When it rains or snows, it rains or snows on the page too, and when the aurora is likely, green ribbons wave across the top.
- 🙅 **Honest answers.** If no hour tonight is worth going out for, the app says so, instead of pretending 6 pm with a score of 0 is the "best hour".
- 🌡️ **Right now.** The live aurora chance, clouds, darkness, moon, and real readings from the nearest weather station (in the API).

---

## 🛰️ Where the magic comes from

Five sources, each knowing one piece of the sky:

| Source | What it tells us |
|---|---|
| [NOAA SWPC](https://www.swpc.noaa.gov/) Kp index + 3-day forecast | How restless the sun's activity around Earth is, now and in the next days |
| [NOAA OVATION](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) aurora map | The aurora chance right above your head |
| [Open-Meteo](https://open-meteo.com/) | Clouds, wind gusts, snow and rain, and turning a place name into coordinates |
| [Icelandic Met Office](https://api.vedur.is/) | Live temperature and wind from the closest weather station |
| [astral](https://github.com/sffjunkie/astral) | Where the sun is, when true darkness begins, and how full the moon is |

No API keys, no sign-ups. Just open data, shared by people who love the sky too. 🙏

---

## 🧮 How the score works

Every piece of the sky becomes a number between 0 and 1, and I **multiply** them together:

```
score = aurora × clear sky × darkness × moon × 100
```

Multiplying works like nature does: if the sky is fully clouded, or the sun is still up,
it doesn't matter how strong the aurora is. You won't see it, and the score honestly says 0.
A bright moon keeps 70%, because it washes out the faint aurora but never the strong ones.

---

## 🔌 Endpoints

All API endpoints live under `/api`, so the page and the API share one address.

| Endpoint | What you get |
|---|---|
| `GET /api/` | A friendly "Aurora API is alive" |
| `GET /api/search?q=reyk` | Towns and dark spots in Iceland that match what you typed (3+ letters) |
| `GET /api/place?name=Vik` | Where a place in Iceland is (404 if it isn't in Iceland) |
| `GET /api/conditions?place=Vik` | The sky right now |
| `GET /api/tonight?place=Vik` | Every dark hour, the best one, a better spot nearby, tips, and what the sky looks like right now |

Once the server runs, open **`/docs`** to try them all in your browser.

<details>
<summary>🌠 A real night: <code>/api/tonight?place=Reykjanesbær</code> (shortened)</summary>

```json
{
  "hours": [
    {"time": "02:00", "cloud": 7, "kp": 2.33, "score": 43, "gusts": 14.6, "snow": 0, "rain": 0},
    {"time": "03:00", "cloud": 1, "kp": 2.67, "score": 53, "gusts": 15.9, "snow": 0, "rain": 0}
  ],
  "best": {"time": "03:00", "cloud": 1, "kp": 2.67, "score": 53, "gusts": 15.9, "snow": 0, "rain": 0},
  "best_spot": {
    "spot": {"name": "Grótta lighthouse", "region": "Capital area", "lat": 64.164, "lon": -22.022},
    "hour": {"time": "03:00", "cloud": 0, "kp": 2.67, "score": 53, "gusts": 16.7, "snow": 0, "rain": 0}
  },
  "tips": [
    "Tonight looks wonderful! Be outside around 03:00 and look up and north. 🌌",
    "Gusts of 15.9 m/s. Open your car door with both hands and be careful! 🚗",
    "Dress warmer than you think, and bring a hot drink. 🧣☕"
  ],
  "sky_now": {"light": "night", "weather": "clear"}
}
```
</details>

---

## 🚀 Run it yourself

**The easy way, with Docker** (one box with the page and the API inside):
```bash
docker run --rm -p 8000:8000 ghcr.io/elas-s/aurora_app:latest
```
Then open http://localhost:8000 🌌

**Build the box yourself:**
```bash
docker build -t aurora-app .
docker run --rm -p 8000:8000 aurora-app
```

**For development** (two terminals):
```bash
# 1. the API (Python 3.11+, uv)
uv sync
uv run fastapi dev main.py        # API docs at http://localhost:8000/docs

# 2. the page (Node 22)
cd frontend
npm install
npm run dev                       # open http://localhost:5173
```
Vite passes every `/api/...` request on to the API, so the page works the same on your laptop and online.

---

## 🧪 Tested with care

```bash
uv run pytest
```

Telling someone to drive out at 3 a.m. is a promise, so I wanted to be sure the app keeps it.

- **16 pytest tests** for the score, the Kp factor, the best hour, the wind tips, the cache, the place search, Icelandic letters and day/twilight/night
- The real APIs are **faked with monkeypatch**, so the tests run offline in a blink
- Edge cases a real night can bring: summer with no darkness at all, gusts of exactly 15 and 20 m/s, a place that doesn't exist
- One of these tests caught a real crash on empty search results. It's fixed now 🐛✅
- **GitHub Actions** runs every test on each push, and the green badge at the top shows it
- Only when the tests are green on `main` does a second job build the Docker image and publish it to GHCR, so a broken version never ships 🛡️

---

## 🗂️ How it's organised

```
aurora_app/
├── main.py           # the FastAPI endpoints under /api, and it hands out the built page
├── sources.py        # fetching the sky data, the score, the best hour, the tips, the sky right now
├── cache.py          # a small memory, so we don't ask the same question twice
├── spots.py          # 26 dark aurora spots around Iceland
├── test_sources.py   # tests for the logic
├── test_cache.py     # tests for the cache
├── frontend/         # the React + TypeScript page (Vite)
│   └── src/
│       ├── App.tsx         # the page: fetches /api/tonight and puts it all together
│       ├── SearchBox.tsx   # search as you type
│       ├── ScoreRing.tsx   # tonight's best chance, as a ring
│       ├── Timeline.tsx    # the night hour by hour, tap for details
│       ├── SpotCard.tsx    # a darker spot nearby, with a map link
│       └── SkyEffects.tsx  # rain, snow, aurora and shooting stars
├── Dockerfile        # 2 stages: Node builds the page, Python serves page + API
└── .github/workflows/tests.yml   # test on every push, then publish the image from main
```

---

## 💡 Choices I made, and why

- **Every file has one job.** Data, memory, logic and the web layer each live on their own.
- **Each source remembers its answer for as long as it makes sense.** The aurora map changes every few minutes, so 10 minutes. Clouds, 30 minutes. The list of weather stations, a day. Places don't move, so a week. This keeps the app fast and kind to the free APIs it depends on.
- **Ask once, share it.** The Kp forecast is fetched once per request and handed to everything that needs it.
- **No magic numbers.** Every limit has a name and a reason, like `WINDY_GUSTS = 15` and `STORM_GUSTS = 20`.
- **Wind in m/s.** Open-Meteo speaks km/h by default, but Icelandic forecasts use m/s, so that's what the tips use.
- **Tips for where you really are.** The advice is about your own place. A nearby spot is only a friendly suggestion when the sky there is better.
- **One box, one address.** FastAPI serves both the API and the built React page, so there's no CORS to worry about and only one container to run.
- **Built in stages.** Node is only needed to build the page, so it stays out of the final image. Smaller and safer.
- **Made for the night.** The page is dark by default, because people check it outside at night, and line icons with words keep it clear for visitors from everywhere.

---

## 🛣️ The road ahead

- [x] Listening to the sky: NOAA, Open-Meteo, the Icelandic Met Office, the sun and the moon
- [x] The API: score, hour by hour, best spot, tips, cache, tests, CI, Docker
- [x] A page in React + TypeScript: search, a score ring, the night hour by hour, a nearby dark spot, a living sky
- [x] Putting it online: one Docker image, published to GHCR by GitHub Actions, running on a Linux server
- [ ] Later: tests for the endpoints, a "right now" card on the page, a shared cache, and a memory of past nights

---

## 🛠️ Made with

Python 3.11 · FastAPI · httpx · astral · pytest · uv · React · TypeScript · Vite · lucide icons · Docker · GitHub Actions · GHCR

---

<p align="center">
Made with 💚 by <a href="https://github.com/Elas-s">Elas-s</a><br>
<i>Dress warm, look north, and be patient. The sky is worth it.</i> 🌌
</p>
