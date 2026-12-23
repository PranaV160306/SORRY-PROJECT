# Cardify💌

A personalized greeting card maker built with Python Flask, HTML, CSS and JavaScript. Choose an apology, birthday, love, proposal, congratulations, thank-you, anniversary or invitation card. Each opens a five-part animated story with a recipient, sender, optional letter and one of three color palettes.

## Run locally

Install Python 3.12 or another supported Python 3 version, then open a terminal in this folder.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000. On Windows, activate with `.venv\Scripts\activate`.

## Deploy to Vercel

1. Put the contents of this folder in a Git repository, or keep it as a subfolder of your repository.
2. In Vercel, add a new project and import the repository.
3. Set the **Root Directory** to this folder (`sorry-studio` if it is a subfolder). The root must contain `app.py` and `requirements.txt`.
4. Select the Flask preset if prompted. Leave build and output settings at their defaults.
5. Deploy. Open the resulting URL, create a card and use **Copy link** to share it.

You can also run `vercel` from this folder after installing the Vercel CLI and signing in. Use `vercel --prod` for a production deployment.

Vercel's Flask guide is at https://vercel.com/docs/frameworks/backend/flask.

## How it works

- The home page displays the full greeting collection. Choose a design to open its personalized creator at `/create`.
- The creator opens a personalized card at `/card`.
- Five chapters lead to a letter. Use Continue, Back, the progress indicators or arrow keys to navigate.
- The default letter is used if the creator leaves the letter blank.
- The page supports mobile screens and respects reduced-motion preferences.
- The card data is encoded in the URL. Anyone with the link can read it, and URLs may appear in browser history or hosting logs. Avoid sensitive information.
- No database, environment variables, external fonts or API keys are required.

## Tests

From this folder, after installing dependencies:

```sh
python -m unittest discover -s tests
```

## Files

- `app.py` — Flask routes and input handling
- `greetings.py` — greeting collection and chapter text
- `templates/` — creator and card pages
- `static/` — responsive styles and interactions
- `tests/` — route and rendering tests
- `vercel.json` — Vercel framework selection
