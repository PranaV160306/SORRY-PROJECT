"""A small, stateless personalized apology card studio."""
from datetime import date, time

from flask import Flask, render_template, request

from greetings import GREETINGS

app = Flask(__name__)


def clean(value, limit, fallback=""):
    return " ".join((value or "").split())[:limit] or fallback


@app.get("/")
def studio():
    return render_template("studio.html", greetings=GREETINGS)


@app.get("/create")
def create():
    selected = request.args.get("type", "birthday")
    if selected not in GREETINGS:
        selected = "birthday"
    return render_template("create.html", greetings=GREETINGS, selected=selected)


def event_date(value):
    try:
        return date.fromisoformat(value).strftime("%A, %B %d, %Y")
    except (TypeError, ValueError):
        return ""


def event_time(value):
    try:
        return time.fromisoformat(value).strftime("%I:%M %p").lstrip("0")
    except (TypeError, ValueError):
        return ""


@app.get("/card")
def card():
    details = {
        "recipient": clean(request.args.get("to"), 40, "you"),
        "sender": clean(request.args.get("from"), 40, "Someone who cares"),
        "message": (request.args.get("message") or "").strip()[:600],
        "mood": request.args.get("mood", "rose"),
    }
    if details["mood"] not in {"rose", "lavender", "dawn"}:
        details["mood"] = "rose"
    kind = request.args.get("type", "apology")
    if kind not in GREETINGS:
        kind = "apology"
    event = {
        "name": clean(request.args.get("event_name"), 80),
        "date": event_date(request.args.get("event_date")),
        "time": event_time(request.args.get("event_time")),
        "venue": clean(request.args.get("event_venue"), 160),
    }
    return render_template("card.html", details=details, kind=kind, greeting=GREETINGS[kind], event=event, preview=request.args.get("preview") == "1")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
