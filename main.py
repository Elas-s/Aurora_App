from fastapi import FastAPI, HTTPException, APIRouter
from sources import (find_best_hour, find_best_spot, find_place, get_conditions,
                     get_kp_forecast, get_moon_phase, get_tips, get_tonight, moon_is_bright,
                     BETTER_SPOT_MARGIN, get_dark_window, get_sun_elevation, is_dark, search_places,
                     get_light, get_weather, get_weather_now)
from spots import DARK_SPOTS
from fastapi.middleware.cors import CORSMiddleware

from pathlib import Path
from fastapi.staticfiles import StaticFiles

MIN_SEARCH_LETTERS = 3  # fewer letters give random places worldwide

app = FastAPI()

api = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET"],
)


@api.get("/")
def home():
    return {"message": "Aurora API is alive"}


@api.get("/place")
def get_place(name: str):
    coordinates = find_place(name)
    if coordinates is None:
        raise HTTPException(
            status_code=404,
            detail=f"Couldn't find {name} in Iceland. Please try a place in Iceland, like Reykjavik or Akureyri."
        )
    lat, lon = coordinates
    return {"name": name, "lat": lat, "lon": lon}


@api.get("/search")
def search(q: str):
    """Suggest towns in Iceland while someone is typing."""
    if len(q) < MIN_SEARCH_LETTERS:
        return []
    return search_places(q)


@api.get("/conditions")
def conditions(place: str):
    coordinates = find_place(place)
    if coordinates is None:
        raise HTTPException(status_code=404, detail=f"Couldn't find {place} in Iceland.")
    lat, lon = coordinates
    return get_conditions(lat, lon)


@api.get("/tonight")
def tonight(place: str):
    coordinates = find_place(place)
    if coordinates is None:
        raise HTTPException(status_code=404, detail=f"Couldn't find {place} in Iceland.")
    lat, lon = coordinates
    forecast = get_kp_forecast()
    hours = get_tonight(lat, lon, forecast)
    spot, spot_hour = find_best_spot(lat, lon, DARK_SPOTS, forecast)
    bright_moon = moon_is_bright(get_moon_phase())

    best = find_best_hour(hours)
    if best is None:
        tips = []  # summer: no dark hours, nothing to advise
    else:
        tips = get_tips(best, bright_moon)
        if spot_hour is not None and spot_hour["score"] >= best["score"] + BETTER_SPOT_MARGIN:
            tips.append(
                f"🔭 Even better: {spot['name']} at {spot_hour['time']} "
                f"(score {spot_hour['score']})."
            )
    window = get_dark_window(lat, lon)
    sun = get_sun_elevation(lat, lon)
    dark_now = is_dark(sun)
    dark_from = None if window is None else window[0].strftime("%H:%M")

    return {
        "hours": hours,
        "best": best,
        "best_spot": {"spot": spot, "hour": spot_hour},
        "tips": tips,
        "dark_now": dark_now,
        "dark_from": dark_from,
        "sky_now": {"light": get_light(sun), "weather": get_weather_now(get_weather(lat, lon))},
    }

app.include_router(api)  # plug the /api group into the app

#  The built React page (only exists inside Docker, not on the laptop)
PAGE = Path(__file__).parent / "static"
if PAGE.exists():
    app.mount("/", StaticFiles(directory=PAGE, html=True), name="page")