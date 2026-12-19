import json
import tempfile
import unittest
from pathlib import Path

from scripts.generate_panchang import archive_expired_year


class RollingArchiveTests(unittest.TestCase):
    def test_2027_archives_1940_and_keeps_other_years_active(self):
        with tempfile.TemporaryDirectory() as tmp:
            active = {
                "1940-01-01": {"value": "old"},
                "1940-12-31": {"value": "last"},
                "1941-01-01": {"value": "keep"},
                "2026-12-31": {"value": "keep"},
                "2027-01-01": {"value": "new"},
            }
            count = archive_expired_year(active, "penang", 2027, tmp)
            archive_file = Path(tmp) / "1940" / "panchang_penang.json"
            self.assertEqual(count, 2)
            self.assertEqual(json.loads(archive_file.read_text()), {
                "1940-01-01": {"value": "old"},
                "1940-12-31": {"value": "last"},
            })
            self.assertNotIn("1940-01-01", active)
            self.assertIn("1941-01-01", active)
            self.assertIn("2026-12-31", active)
            self.assertIn("2027-01-01", active)

    def test_archive_merge_is_idempotent_and_preserves_existing_archive(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive_file = Path(tmp) / "1940" / "panchang_penang.json"
            archive_file.parent.mkdir(parents=True)
            archive_file.write_text(json.dumps({"1940-01-01": {"value": "existing"}}))
            active = {"1940-01-02": {"value": "new"}}
            self.assertEqual(archive_expired_year(active, "penang", 2027, tmp), 1)
            self.assertEqual(archive_expired_year(active, "penang", 2027, tmp), 0)
            self.assertEqual(json.loads(archive_file.read_text()), {
                "1940-01-01": {"value": "existing"},
                "1940-01-02": {"value": "new"},
            })

    def test_2028_archives_1941_not_1940(self):
        with tempfile.TemporaryDirectory() as tmp:
            active = {
                "1941-03-01": {"value": "archive"},
                "1942-03-01": {"value": "keep"},
            }
            self.assertEqual(archive_expired_year(active, "penang", 2028, tmp), 1)
            self.assertTrue((Path(tmp) / "1941" / "panchang_penang.json").exists())
            self.assertIn("1942-03-01", active)


if __name__ == "__main__":
    unittest.main()
