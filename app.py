"""A small, stateless personalized apology card studio."""
from flask import Flask, render_template, request

app = Flask(__name__)


def clean(value, limit, fallback=""):
    return " ".join((value or "").split())[:limit] or fallback


@app.get("/")
def studio():
    return render_template("studio.html")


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
    return render_template("card.html", details=details)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
