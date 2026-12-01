import sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import FastAPI
from fastapi.testclient import TestClient
from api.content import ContentStore, public_router, admin_router, get_content_store
from core.config import config


class ContentTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.store = ContentStore(self.temp.name)
        self.old = config.admin_write_key
        config.admin_write_key = "admin-test-key"
        app = FastAPI()
        app.include_router(public_router, prefix="/api/v1")
        app.include_router(admin_router, prefix="/api/v1")
        app.dependency_overrides[get_content_store] = lambda: self.store
        self.client = TestClient(app)
        self.headers = {"X-Admin-Key": "admin-test-key"}

    def tearDown(self):
        config.admin_write_key = self.old
        self.temp.cleanup()

    def test_private_drafts_and_public_publishing(self):
        self.assertEqual(self.client.get("/api/v1/admin/content").status_code, 401)
        doc = self.client.get("/api/v1/admin/content", headers=self.headers).json()
        doc["journal"].append(
            dict(
                slug="a-draft",
                title="Draft",
                date="2026-11-30",
                excerpt="Private",
                body="Secret draft text",
                draft=True,
            )
        )
        result = self.client.put(
            "/api/v1/admin/content", headers=self.headers, json=doc
        )
        self.assertEqual(result.status_code, 200, result.text)
        self.assertNotIn("Secret draft text", self.client.get("/api/v1/content").text)
        doc = result.json()
        doc["journal"][-1]["draft"] = False
        doc["todos"][0]["done"] = True
        doc["home"] = "# New home"
        result = self.client.put(
            "/api/v1/admin/content", headers=self.headers, json=doc
        )
        self.assertEqual(result.status_code, 200)
        public = self.client.get("/api/v1/content").json()
        self.assertIn("Secret draft text", str(public))
        self.assertTrue(public["todos"][0]["done"])
        self.assertEqual(public["home"], "# New home")
        self.assertEqual(ContentStore(self.temp.name).read()["home"], "# New home")

    def test_read_only_conflicts_and_validation(self):
        doc = self.store.read()
        self.assertEqual(self.client.put("/api/v1/content", json=doc).status_code, 405)
        self.assertEqual(
            self.client.put("/api/v1/admin/content", json=doc).status_code, 401
        )
        self.assertEqual(
            self.client.put(
                "/api/v1/admin/content", headers=self.headers, json=doc
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.put(
                "/api/v1/admin/content", headers=self.headers, json=doc
            ).status_code,
            409,
        )
        doc = self.store.read()
        doc["journal"].append(doc["journal"][0])
        self.assertEqual(
            self.client.put(
                "/api/v1/admin/content", headers=self.headers, json=doc
            ).status_code,
            422,
        )


if __name__ == "__main__":
    unittest.main()
