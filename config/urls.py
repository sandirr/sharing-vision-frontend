from django.urls import path

from dashboard import views

urlpatterns = [
    path("", views.all_posts, name="all-posts"),
    path("posts/new", views.article_form, name="add-new"),
    path("posts/<int:id>/edit", views.article_form, name="edit-post"),
    path("posts/<int:id>/thrash", views.thrash_post, name="thrash-post"),
    path("preview", views.preview, name="preview"),
]
