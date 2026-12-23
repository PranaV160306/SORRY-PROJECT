"""A small, stateless personalized apology card studio."""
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
    return render_template("card.html", details=details, kind=kind, greeting=GREETINGS[kind])


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
