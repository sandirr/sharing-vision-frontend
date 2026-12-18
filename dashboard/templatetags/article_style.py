from zlib import crc32

from django import template

register = template.Library()

CATEGORY_COLORS = ["bg-sun", "bg-mint", "bg-coral", "bg-sky", "bg-lilac", "bg-lime"]


@register.filter
def category_color(category):
    """Kategori yang sama selalu mendapat warna yang sama."""
    return CATEGORY_COLORS[crc32(category.lower().encode()) % len(CATEGORY_COLORS)]
