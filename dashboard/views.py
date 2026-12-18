from django.contrib import messages
from django.core.paginator import Paginator
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST

from . import api

TABS = {"publish": "Published", "draft": "Drafts", "thrash": "Trashed"}
SAVED_MESSAGES = {
    "publish": "Artikel sudah dipublikasikan.",
    "draft": "Artikel disimpan sebagai draft.",
}


def tab_url(status):
    return reverse("all-posts", query={"status": status})


def all_posts(request):
    active_status = request.GET.get("status")
    if active_status not in TABS:
        active_status = "publish"

    paginators = {status: Paginator(api.ArticleList(status), 10) for status in TABS}
    tabs = [
        {"status": status, "label": label, "count": paginators[status].count}
        for status, label in TABS.items()
    ]
    return render(request, "dashboard/all_posts.html", {
        "tabs": tabs,
        "active_status": active_status,
        "page_obj": paginators[active_status].get_page(request.GET.get("page")),
    })


def article_form(request, id=None):
    """Halaman Add New (tanpa id) dan Edit (dengan id)."""
    is_new = id is None
    errors = {}

    if request.method == "POST":
        article = {name: request.POST.get(name, "") for name in ("title", "content", "category", "status")}
        try:
            if is_new:
                api.create_article(article)
            else:
                api.update_article(id, article)
        except api.InvalidArticle as error:
            errors = error.errors
        except api.ApiUnavailable:
            # Form ditampilkan lagi supaya tulisan pengguna tidak hilang.
            errors = {"form": ["Artikel belum tersimpan karena layanan article tidak bisa dihubungi. Coba lagi sebentar lagi."]}
        else:
            messages.success(request, SAVED_MESSAGES.get(article["status"], "Artikel disimpan."))
            return redirect(tab_url(article["status"]))
    else:
        article = {} if is_new else api.get_article(id)

    return render(request, "dashboard/article_form.html", {
        "heading": "Add New" if is_new else "Edit Article",
        "article": article,
        "errors": errors,
    })


@require_POST
def thrash_post(request, id):
    article = api.get_article(id)
    try:
        api.update_article(id, {**article, "status": "thrash"})
    except api.InvalidArticle:
        # Bisa terjadi pada data yang dimasukkan langsung ke database.
        messages.error(request, f"“{article['title']}” belum memenuhi validasi. Perbaiki dulu lewat Edit.")
    else:
        messages.success(request, f"“{article['title']}” dipindahkan ke Trashed.")
    return redirect(tab_url(article["status"]))


def preview(request):
    paginator = Paginator(api.ArticleList("publish"), 5)
    return render(request, "dashboard/preview.html", {"page_obj": paginator.get_page(request.GET.get("page"))})
