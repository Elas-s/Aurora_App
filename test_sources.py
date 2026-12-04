# -----------------imports----------------

import sources
from sources import kp_to_factor, calculate_score, get_tips, find_best_hour, find_kp, simplify, get_light
from datetime import datetime

#---------------MonkeyPatch-------------

class FakeResponse:
    def __init__(self, answer):
        self.answer = answer

    def raise_for_status(self):
        pass                        # pretend: no error

    def json(self):
        return self.answer

#--------------------kp-----------------

def test_kp_to_factor():
    result = kp_to_factor(7)
    assert result == 1

def test_find_kp_uses_last_known_kp_when_noaa_has_a_gap():
    forecast = [
        {"time_tag": "2026-11-30T03:00:00", "kp": 2},
        {"time_tag": "2026-11-30T06:00:00", "kp": 1.33},
        # 🕳️ gap: no 09, 12, 15 or 18
        {"time_tag": "2026-11-30T21:00:00", "kp": 3},
    ]
    hour = datetime(2026, 11, 30, 19)       # 19:00 → its slot is 18:00 (missing!)
    assert find_kp(hour, forecast) == 1.33

#------------------score-----------------

def test_score_normal_night():
    result = calculate_score(80, 30, True, True)
    assert result == 39


def test_score_is_zero_when_fully_cloudy():
    result = calculate_score(80, 100, True, True)
    assert result == 0


def test_score_is_zero_when_not_dark():
    result = calculate_score(80, 30, False, True)
    assert result == 0

#----------------- hour---------------------

def test_best_hour_picks_highest_score():
    hour1 = {"time": "23:00", "score": 10}
    hour3 = {"time": "2:00", "score": 70}
    hour2 = {"time": "00:00", "score": 40}

    assert find_best_hour([hour1, hour2, hour3]) == hour3


def test_best_hour_of_empty_night_is_none():
    # in summer, it never gets dark, so get_tonight returns []
    assert find_best_hour([]) is None

#------------------tips---------------------

def test_storm_gusts_give_a_storm_tip():
    hour = {"time": "23:00", "score": 10, "gusts": 20, "snow": 0, "rain": 0}
    tips = get_tips(hour, False)
    assert "Storm" in tips[1]


def test_windy_gusts_give_a_car_door_tip():
    hour = {"time": "23:00", "score": 10, "gusts": 15, "snow": 0, "rain": 0}
    tips = get_tips(hour, False)
    assert "car" in tips[1]


#------------------- light --------------------------

def test_get_light_knows_day_twilight_and_night():
    assert get_light(10) == "day"
    assert get_light(-5) == "twilight"
    assert get_light(-20) == "night"

#------------------place (fake internet)-----------------

def test_find_place_returns_coordinates(monkeypatch):
    vik = FakeResponse({"results": [{"latitude": 63.4, "longitude": -19.0}]})

    def fake_get(url, params,timeout):
        return vik

    monkeypatch.setattr(sources.httpx, "get", fake_get)
    assert sources.find_place("Husavik") == (63.4, -19.0)

def test_find_place_unknown_returns_none(monkeypatch):
    wrong_place = FakeResponse({"results": []})
    def fake_wrong(url,params,timeout):
        return wrong_place

    monkeypatch.setattr(sources.httpx, "get", fake_wrong)
    assert sources.find_place("Narnia") is None

def test_find_place_knows_our_spots_without_internet(monkeypatch):
    def no_internet(url, params, timeout):
        raise AssertionError("find_place should not ask the internet for our spots!")

    monkeypatch.setattr(sources.httpx, "get", no_internet)
    assert sources.find_place("Gardskagi lighthouse") == (64.082, -22.690)

#------------------- name writing --------------------------

def test_simplify_removes_icelandic_letters():
    assert simplify("Goðafoss") == "godafoss"
    assert simplify("Þingvellir") == "thingvellir"