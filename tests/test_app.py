import unittest
from app import app


class CardTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_studio(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Explore the collection", response.data)

    def test_personalized_card(self):
        response = self.client.get("/card", query_string={
            "to": "Alex", "from": "Sam", "message": "I am sorry.\nI will listen.", "mood": "lavender"
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"theme-lavender", response.data)
        self.assertIn(b"Alex", response.data)
        self.assertIn(b"Sam", response.data)
        self.assertEqual(response.data.count(b"data-scene="), 5)

    def test_defaults_and_escaping(self):
        response = self.client.get("/card", query_string={"to": "<script>alert(1)</script>", "mood": "other"})
        self.assertIn(b"&lt;script&gt;", response.data)
        self.assertNotIn(b"<script>alert", response.data)
        self.assertIn(b"theme-rose", response.data)
        self.assertEqual(self.client.get("/card").status_code, 200)

    def test_assets(self):
        for path in ("/static/style.css", "/static/app.js"):
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200)

class GreetingCollectionTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_collection_and_greeting_stories(self):
        from greetings import GREETINGS
        home = self.client.get("/").get_data(as_text=True)
        self.assertEqual(home.count('class="home-card"'), len(GREETINGS))
        self.assertGreaterEqual(len(GREETINGS), 6)
        for key, greeting in GREETINGS.items():
            with self.subTest(kind=key):
                selected = self.client.get("/create", query_string={"type": key}).get_data(as_text=True)
                self.assertIn(f'name="type" value="{key}"', selected)
                self.assertIn(f'/create?type={key}', home)
                response = self.client.get("/card", query_string={"type": key, "to": "Alex", "from": "Sam"})
                page = response.get_data(as_text=True)
                self.assertEqual(response.status_code, 200)
                self.assertIn(f'data-kind="{key}"', page)
                self.assertEqual(page.count("data-scene="), 5)
                self.assertIn("Alex", page)
                if key != "apology":
                    self.assertIn(greeting["letter"], page)

    def test_invitation_event_details(self):
        creator = self.client.get("/create?type=invitation").get_data(as_text=True)
        self.assertIn('name="event_date"', creator)
        page = self.client.get("/card", query_string={
            "type": "invitation", "event_name": "Garden Party",
            "event_date": "2027-06-12", "event_time": "18:30",
            "event_venue": "Garden Hall",
        }).get_data(as_text=True)
        for text in ("Garden Party", "June 12, 2027", "6:30 PM", "Garden Hall"):
            self.assertIn(text, page)

    def test_shared_card_is_view_only(self):
        shared = self.client.get("/card?type=birthday").get_data(as_text=True)
        preview = self.client.get("/card?type=birthday&preview=1").get_data(as_text=True)
        self.assertNotIn('id="share"', shared)
        self.assertNotIn('<a ', shared)
        self.assertNotIn("Create a card", shared)
        self.assertIn('id="share"', preview)
        creator = self.client.get("/create").get_data(as_text=True)
        self.assertIn('name="preview" value="1"', creator)

    def test_unknown_greeting_falls_back(self):
        page = self.client.get("/card?type=unknown").get_data(as_text=True)
        self.assertIn('data-kind="apology"', page)


if __name__ == "__main__":
    unittest.main()
