import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi import FastAPI, UploadFile
from fastapi.testclient import TestClient
from api.album import router, get_album_service
from core.config import config
from services.album_service import AlbumService, MAX_FILE_BYTES

PNG = b"\x89PNG\r\n\x1a\n" + b"example image payload"


class AlbumTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.service = AlbumService(self.temp.name)
        self.old_admin_key = config.admin_write_key
        config.admin_write_key = ""
        self.old_key = config.album_write_key
        config.album_write_key = "test-owner-key"
        app = FastAPI()
        app.include_router(router, prefix="/api/v1")
        app.dependency_overrides[get_album_service] = lambda: self.service
        self.client = TestClient(app)
        self.headers = {"X-Album-Key": "test-owner-key"}

    def tearDown(self):
        config.album_write_key = self.old_key
        config.admin_write_key = self.old_admin_key
        self.service.engine.dispose()
        self.temp.cleanup()

    def upload(self, mode="set", headers=None, photos=None, **overrides):
        data = {
            "title": "A small day",
            "caption": "Some memories",
            "date": "2026-11-30",
            "mode": mode,
            "alt_texts": '["First scene", "Second scene"]',
        }
        data.update(overrides)
        return self.client.post(
            "/api/v1/album",
            headers=headers if headers is not None else self.headers,
            data=data,
            files=photos
            if photos is not None
            else [
                ("files", ("../unsafe-name.png", PNG, "image/png")),
                ("files", ("second.png", PNG, "image/png")),
            ],
        )

    def test_public_read_owner_write_and_disabled_configuration(self):
        self.assertEqual(self.client.get("/api/v1/album").json(), [])
        self.assertEqual(self.upload(headers={}).status_code, 401)
        self.assertEqual(self.upload(headers={"X-Album-Key": "wrong"}).status_code, 401)
        self.assertEqual(
            self.client.get("/api/v1/album/owner", headers=self.headers).status_code,
            200,
        )
        config.album_write_key = ""
        self.assertEqual(self.upload().status_code, 503)
        self.assertEqual(self.client.get("/api/v1/album").status_code, 200)

    def test_carousel_persists_and_serves_image_publicly(self):
        response = self.upload()
        self.assertEqual(response.status_code, 201, response.text)
        entries = response.json()
        self.assertEqual(len(entries), 1)
        self.assertEqual(len(entries[0]["photos"]), 2)
        self.assertEqual(entries[0]["photos"][0]["alt"], "First scene")
        photo = self.client.get(entries[0]["photos"][0]["url"])
        self.assertEqual(photo.content, PNG)
        self.assertEqual(photo.headers["content-type"], "image/png")
        self.assertEqual(photo.headers["x-content-type-options"], "nosniff")
        reopened = AlbumService(self.temp.name)
        try:
            self.assertEqual(len(reopened.list_entries()), 1)
        finally:
            reopened.engine.dispose()
        self.assertFalse((Path(self.temp.name).parent / "unsafe-name.png").exists())

    def test_individual_entries_order_and_delete(self):
        entries = self.upload(mode="individual").json()
        self.assertEqual(len(entries), 2)
        self.assertTrue(all(len(entry["photos"]) == 1 for entry in entries))
        old = self.upload(date="2025-01-01").json()[0]
        self.assertEqual(self.client.get("/api/v1/album").json()[-1]["id"], old["id"])
        target = entries[0]
        self.assertEqual(
            self.client.delete(f"/api/v1/album/{target['id']}").status_code, 401
        )
        self.assertEqual(
            self.client.delete(
                f"/api/v1/album/{target['id']}", headers=self.headers
            ).status_code,
            204,
        )
        self.assertEqual(self.client.get(target["photos"][0]["url"]).status_code, 404)
        self.assertFalse((Path(self.temp.name) / target["id"]).exists())

    def test_invalid_input_is_atomic(self):
        bad = [
            ("files", ("one.png", PNG, "image/png")),
            ("files", ("bad.svg", b"<svg/>", "image/svg+xml")),
        ]
        self.assertEqual(self.upload(photos=bad).status_code, 422)
        self.assertEqual(self.service.list_entries(), [])
        self.assertEqual([p for p in Path(self.temp.name).iterdir() if p.is_dir()], [])
        self.assertEqual(self.upload(date="2026-02-30").status_code, 422)
        self.assertEqual(self.upload(alt_texts="[]").status_code, 422)
        self.assertEqual(self.upload(title="  ").status_code, 422)
        self.assertEqual(self.upload(mode="unknown").status_code, 422)
        self.assertEqual(self.client.get("/api/v1/album/missing").status_code, 404)

    def test_admin_metadata_edit(self):
        entry = self.upload().json()[0]
        payload = {
            "title": "Updated",
            "caption": "New caption",
            "date": "2025-01-01",
            "alt_texts": ["A", "B"],
        }
        url = f"/api/v1/album/{entry['id']}"
        self.assertEqual(self.client.patch(url, json=payload).status_code, 401)
        result = self.client.patch(
            url, headers={"X-Admin-Key": "test-owner-key"}, json=payload
        )
        self.assertEqual(result.status_code, 200, result.text)
        self.assertEqual(self.client.get(url).json()["photos"][0]["alt"], "A")

    def test_size_limit_rolls_back(self):
        large = UploadFile(
            filename="large.png", file=io.BytesIO(PNG + b"0" * MAX_FILE_BYTES)
        )
        with self.assertRaises(Exception) as failure:
            self.service.create(
                [large], "Large", "", "2026-11-30", "set", '["A photo"]'
            )
        self.assertEqual(failure.exception.status_code, 413)
        self.assertEqual(self.service.list_entries(), [])
        self.assertEqual([p for p in Path(self.temp.name).iterdir() if p.is_dir()], [])


if __name__ == "__main__":
    unittest.main()
