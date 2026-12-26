"""Run with: python -m unittest discover pipeline"""

import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).parent))
import colearn  # noqa: E402


def seg(start, text):
    return {"start": start, "end": start + 5, "text": text}


class Checks(unittest.TestCase):
    def test_mentions_match_plurals_and_hyphens(self):
        segments = [seg(1, "a nearest-neighbor method"), seg(9, "Nearest neighbors vote"), seg(20, "other")]
        self.assertEqual(colearn.find_mentions("Nearest Neighbors", segments), [1, 9])

    def test_main_moment_skips_an_early_aside(self):
        self.assertEqual(colearn.main_moment([10, 1000, 1030, 1100]), 1000)
        self.assertIsNone(colearn.main_moment([]))

    def test_flags(self):
        self.assertEqual(colearn.flags_for([], 6000), ["not-in-transcript"])
        self.assertEqual(colearn.flags_for([5900], 6000), ["single-mention", "closing-remarks-only"])
        self.assertEqual(colearn.flags_for([100, 5900], 6000), [])

    def test_mishearing_flags_only_the_rarer_term(self):
        mentions = {"Normal Networks": [1], "Neural Networks": [2, 3]}
        terms = list(mentions)
        self.assertTrue(colearn.sounds_like("Normal Networks", terms, mentions))
        self.assertFalse(colearn.sounds_like("Neural Networks", terms, mentions))


class EndToEnd(unittest.TestCase):
    def test_stages_with_a_stub_model(self):
        def chat(model, messages, format, options):
            self.assertEqual(options["num_ctx"], colearn.NUM_CTX)
            if format is None:
                content = "An explanation."
            elif "concepts" in format["properties"]:
                content = json.dumps({"concepts": ["Gradient Descent"]})
            else:
                content = json.dumps({"question": "Q?", "options": list("abcd"), "correctAnswer": 1})
            return {"message": {"content": content}}

        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.dict(sys.modules, ollama=types.SimpleNamespace(chat=chat)), \
                mock.patch.object(colearn, "WORK", Path(tmp)), \
                mock.patch.object(colearn, "APP_DATA", Path(tmp) / "out.json"):
            colearn.save(Path(tmp) / "segments.json", [
                seg(0, "gradient descent"), seg(700, "gradient descent"), seg(710, "gradient descent"),
            ])
            colearn.extract()
            colearn.draft()
            colearn.check()
            (item,) = colearn.load(Path(tmp) / "out.json")
        self.assertEqual((item["id"], item["time"], item["flags"]), ("gradient-descent", 700, []))
        self.assertEqual(set(item["explanations"]), {"simple", "standard", "advanced"})


if __name__ == "__main__":
    unittest.main()
