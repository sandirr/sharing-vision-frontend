import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

from django.test import SimpleTestCase, override_settings

ARTICLE = {
    "title": "Belajar Django dari awal",
    "content": "Isi artikel. " * 20,
    "category": "Python",
    "status": "publish",
}


class FakeBackend(BaseHTTPRequestHandler):
    """Backend tiruan di memori, supaya frontend bisa dites tanpa MySQL."""

    articles = {}

    def reply(self, status, body, total=0):
        self.send_response(status)
        self.send_header("X-Total-Count", str(total))
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_GET(self):
        path, _, query = self.path.partition("?")
        numbers = [int(part) for part in path.split("/")[2:]]
        if len(numbers) == 1:
            article = self.articles.get(numbers[0])
            return self.reply(200, article) if article else self.reply(404, {})
        limit, offset = numbers
        found = [a for a in self.articles.values() if a["status"] == query.removeprefix("status=")]
        self.reply(200, found[offset : offset + limit], total=len(found))

    def save(self):
        article = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if len(article["title"]) < 20:
            return self.reply(400, {"errors": {"title": ["Title terlalu pendek."]}})
        id = int(self.path.split("/")[2] or len(self.articles) + 1)
        self.articles[id] = {**article, "id": id}
        self.reply(200, {})

    do_POST = do_PUT = save

    def log_message(self, *args):
        pass


class DashboardTests(SimpleTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        server = HTTPServer(("127.0.0.1", 0), FakeBackend)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(server.shutdown)
        cls.enterClassContext(override_settings(API_URL=f"http://127.0.0.1:{server.server_port}"))

    def setUp(self):
        self.articles = FakeBackend.articles
        self.articles.clear()

    def add(self, **changes):
        id = len(self.articles) + 1
        self.articles[id] = {"id": id, **ARTICLE, **changes}
        return id

    def test_each_tab_only_lists_its_own_status(self):
        ids = {status: self.add(status=status) for status in ("publish", "draft", "thrash")}
        for status, id in ids.items():
            with self.subTest(status):
                page = self.client.get("/", {"status": status}).context["page_obj"]
                self.assertEqual([article["id"] for article in page], [id])

    def test_pagination_keeps_the_active_tab(self):
        for _ in range(11):
            self.add(status="draft")
        response = self.client.get("/?status=draft")
        self.assertEqual(len(response.context["page_obj"]), 10)
        self.assertContains(response, "?status=draft&amp;page=2")

    def test_empty_tab(self):
        self.assertContains(self.client.get("/"), "Belum ada artikel yang terbit")

    def test_add_new(self):
        response = self.client.post("/posts/new", {**ARTICLE, "status": "draft"})
        self.assertRedirects(response, "/?status=draft")
        self.assertEqual(self.articles[1]["status"], "draft")

    def test_rejected_form_shows_the_reason_and_keeps_the_text(self):
        response = self.client.post("/posts/new", {**ARTICLE, "title": "Pendek"})
        self.assertContains(response, "Title terlalu pendek.")
        self.assertContains(response, 'value="Pendek"')
        self.assertContains(response, ARTICLE["content"])

    def test_edit(self):
        id = self.add(status="draft")
        self.assertContains(self.client.get(f"/posts/{id}/edit"), ARTICLE["title"])
        self.client.post(f"/posts/{id}/edit", {**ARTICLE, "category": "Django"})
        self.assertEqual(self.articles[id], {"id": id, **ARTICLE, "category": "Django"})

    def test_missing_article(self):
        self.assertEqual(self.client.get("/posts/99/edit").status_code, 404)

    def test_thrash_moves_the_article(self):
        id = self.add()
        self.assertEqual(self.client.get(f"/posts/{id}/thrash").status_code, 405)
        self.assertRedirects(self.client.post(f"/posts/{id}/thrash"), "/?status=publish")
        self.assertEqual(self.articles[id], {"id": id, **ARTICLE, "status": "thrash"})

    def test_thrash_explains_when_the_backend_refuses(self):
        id = self.add(title="Pendek")
        response = self.client.post(f"/posts/{id}/thrash", follow=True)
        self.assertContains(response, "belum memenuhi validasi")

    def test_preview_paginates_published_articles(self):
        self.add(status="draft")
        for _ in range(6):
            self.add()
        self.assertEqual(len(self.client.get("/preview").context["page_obj"]), 5)
        self.assertEqual(len(self.client.get("/preview?page=2").context["page_obj"]), 1)


@override_settings(API_URL="http://127.0.0.1:1")  # tidak ada yang mendengarkan di sini
class BackendDownTests(SimpleTestCase):
    def test_pages_explain_the_problem(self):
        for url in ("/", "/preview", "/posts/1/edit"):
            with self.subTest(url):
                self.assertContains(self.client.get(url), "tidak bisa dihubungi", status_code=503)

    def test_form_keeps_the_text(self):
        response = self.client.post("/posts/new", ARTICLE)
        self.assertContains(response, "belum tersimpan")
        self.assertContains(response, ARTICLE["content"])
