"""What SAM opens outside itself: the link of a room or of SAM itself in another app, and a few fixed pages. Nothing else."""
import re
import urllib.parse

TEXT = "Listen to music with me, at the same second: "
APP = "I listen on SAM, a free music app: songs, live radio, podcasts and lyrics, and listening together with friends. "
WAYS = {
    "wa": "https://wa.me/?text={both}",
    "ig": "https://www.instagram.com/direct/inbox/",
    "fb": "https://www.facebook.com/sharer/sharer.php?u={link}",
    "tg": "https://t.me/share/url?url={link}&text={text}",
    "mail": "mailto:?subject=Listen%20with%20me%20in%20SAM&body={both}",
}

PAGES = {
    "shubham": "https://shubham.imutechz.in",
    "linkedin": "https://www.linkedin.com/in/shubham-mallick-engineer/",
    "insta": "https://www.instagram.com/imutechz/",
    "whatsapp": "https://wa.me/917047872316",
    "store": "https://imutechz.in",
    "orange": "https://theorange.imutechz.in",
    "build": "https://build.imutechz.in",
    "about": "https://build.imutechz.in/about",
    "hello": "mailto:support@imutechz.in",
    "code": "https://github.com/shubham001312",
}


def address(what):
    """"wa:https://sam.imutechz.in/s/j/ABC123" -> the address to open, or None."""
    way, _, link = what.partition(":")
    if way == "page":
        return PAGES.get(link)
    room = re.fullmatch(r"https://sam\.imutechz\.in/s/j/[A-Za-z0-9_-]{1,40}(\?[\w=&%.-]*)?", link)
    if way not in WAYS or not room and not re.fullmatch(r"https://sam\.imutechz\.in/(s/f/SAM[0-9A-F]{8}(\?[\w=&%+.-]*)?)?", link):
        return None
    words = TEXT if room else APP
    q = lambda t: urllib.parse.quote(t, safe="")
    return WAYS[way].format(link=q(link), text=q(words), both=q(words + link))
