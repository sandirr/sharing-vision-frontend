"""Semua komunikasi dengan backend ada di file ini."""

import json
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from django.conf import settings
from django.http import Http404


class ApiUnavailable(Exception):
    """Backend mati, terlalu lama menjawab, atau jawabannya tidak bisa dibaca."""


class InvalidArticle(Exception):
    """Backend menolak isi article. `errors` berisi daftar pesan per kolom."""

    def __init__(self, errors):
        self.errors = errors


def call(method, path, data=None):
    request = Request(
        settings.API_URL + path,
        method=method,
        data=None if data is None else json.dumps(data).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=5) as response:
            return json.load(response), response.headers
    except HTTPError as error:
        if error.code == 404:
            raise Http404("Article tidak ditemukan.") from error
        if error.code == 400:
            raise InvalidArticle(json.load(error).get("errors", {})) from error
        raise ApiUnavailable from error
    except (OSError, ValueError) as error:
        raise ApiUnavailable from error


def get_article(id):
    article, _ = call("GET", f"/article/{id}")
    return article


def create_article(article):
    call("POST", "/article/", article)


def update_article(id, article):
    call("PUT", f"/article/{id}", article)


class ArticleList:
    """Article dengan satu status. Paginator menghitung dan memotongnya lewat API."""

    def __init__(self, status):
        self.status = status

    def fetch(self, limit, offset):
        return call("GET", f"/article/{limit}/{offset}?status={self.status}")

    def count(self):
        _, headers = self.fetch(0, 0)
        return int(headers["X-Total-Count"])

    def __getitem__(self, part):
        articles, _ = self.fetch(part.stop - part.start, part.start)
        return articles
