from html.parser import HTMLParser
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
        self.text = []
        self.document_language = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        self.elements.append((tag, attributes))
        if tag == "html":
            self.document_language = attributes.get("lang")

    def handle_data(self, data):
        self.text.append(data)


class PortfolioSiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.parser = SiteParser()
        cls.parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))

    def attributes_for(self, tag):
        return [attrs for name, attrs in self.parser.elements if name == tag]

    def test_page_is_an_english_single_page_portfolio(self):
        self.assertEqual(self.parser.document_language, "en")
        section_ids = {attrs.get("id") for attrs in self.attributes_for("section")}
        self.assertTrue({"work", "experience", "education", "contact"}.issubset(section_ids))

        navigation_targets = {
            attrs.get("href")
            for attrs in self.attributes_for("a")
            if attrs.get("href", "").startswith("#")
        }
        self.assertTrue({"#work", "#experience", "#education", "#contact"}.issubset(navigation_targets))

    def test_featured_projects_link_to_the_curated_repositories(self):
        expected = {
            "https://github.com/Nonbangkok/Codite",
            "https://github.com/Nonbangkok/Rubix",
            "https://github.com/Nonbangkok/OJ",
            "https://github.com/Nonbangkok/Panos",
            "https://github.com/Nonbangkok/Zekr",
        }
        links = {attrs.get("href") for attrs in self.attributes_for("a")}
        self.assertTrue(expected.issubset(links))

    def test_contact_links_and_music_control_are_accessible(self):
        links = {attrs.get("href") for attrs in self.attributes_for("a")}
        self.assertIn("mailto:nonbangkokgamer@gmail.com", links)
        self.assertIn("https://github.com/Nonbangkok", links)
        self.assertIn("https://www.linkedin.com/in/kittitouch-thipmontha-262696420/", links)
        self.assertIn("https://www.instagram.com/nonbangkokth", links)

        music_buttons = [
            attrs
            for attrs in self.attributes_for("button")
            if attrs.get("data-youtube-id") == "fvAXHczp2lU"
        ]
        self.assertEqual(len(music_buttons), 1)
        self.assertEqual(music_buttons[0].get("aria-pressed"), "false")

        music_players = [
            attrs
            for attrs in self.attributes_for("div")
            if "music-player" in attrs.get("class", "").split()
        ]
        self.assertEqual(music_players[0].get("aria-hidden"), "true")

    def test_identity_strip_uses_cp_at_chula(self):
        visible_text = " ".join(" ".join(self.parser.text).split())
        self.assertIn("CP @ Chula", visible_text)
        self.assertNotIn("CE @ Chula", visible_text)

    def test_profile_frame_exposes_a_keyboard_accessible_drag_interaction(self):
        profile_frames = [
            attrs
            for attrs in self.attributes_for("div")
            if attrs.get("data-profile-interaction") == "drag"
        ]
        self.assertEqual(len(profile_frames), 1)
        self.assertEqual(profile_frames[0].get("tabindex"), "0")
        self.assertEqual(profile_frames[0].get("role"), "button")
        self.assertEqual(profile_frames[0].get("aria-pressed"), "false")

    def test_local_assets_exist_and_images_have_alt_text(self):
        for tag, attr_name in (("img", "src"), ("link", "href"), ("script", "src")):
            for attrs in self.attributes_for(tag):
                target = attrs.get(attr_name, "")
                if not target or target.startswith(("http", "#", "mailto:", "data:")):
                    continue
                self.assertTrue((ROOT / target).is_file(), target)

        for attrs in self.attributes_for("img"):
            self.assertTrue(attrs.get("alt", "").strip())


if __name__ == "__main__":
    unittest.main()
