"""RS52: stamp every page's script and stylesheet URLs with a hash of the file, so browsers fetch the new code after a
deploy. Run after editing anything in web/:  python ops/stamp_assets.py
(tests/test_scout.py and tests/test_site.py fail until the stamps match the files.)
"""
import hashlib
import pathlib
import re

WEB = pathlib.Path(__file__).resolve().parent.parent / "web"
ASSETS = ("theme.js", "app.js", "homepage.js")
STYLES = ("fonts.css", "site.css")   # RS103: the same two stylesheets on every page
SECONDARY = {"evals.html": ("theme.js", "evals.js"), "404.html": ("theme.js",),
             "guides.html": ("theme.js", "guides.js")}  # RS84, RS104: loaded by absolute path

FILM = tuple(n + e for n in ("tour", "tour-mid", "tour-phone") for e in (".mp4", ".webp"))   # RS107: one stamp for the home film


def asset_hash(name):
    # line endings normalised, so a Windows checkout (CRLF) and CI (LF) agree
    text = (WEB / name).read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha256(text).hexdigest()[:10]


def film_hash():
    return hashlib.sha256(b"".join((WEB / n).read_bytes() for n in FILM)).hexdigest()[:10]


def stamp_film():
    """homepage.js picks the film's cut, so its stamp lives there; the first poster is in index.html."""
    for name, pat in (("homepage.js", r'(V="\?v=)[0-9a-f]+(")'), ("index.html", r'(poster="tour\.webp\?v=)[0-9a-f]+(")')):
        path = WEB / name
        text, n = re.subn(pat, r"\g<1>" + film_hash() + r"\g<2>", path.read_bytes().decode("utf-8"))
        if n != 1:
            raise SystemExit("expected the film stamp once in %s, found %d" % (name, n))
        path.write_bytes(text.encode("utf-8"))


def stamp(text, attr, prefix, name, where):
    text, n = re.subn(attr + r'="' + re.escape(prefix + name) + r'(\?v=[0-9a-f]+)?"',
                      '%s="%s%s?v=%s"' % (attr, prefix, name, asset_hash(name)), text)
    if n != 1:
        raise SystemExit("expected %s once in %s, found %d" % (name, where, n))
    return text


def main():
    stamp_film()   # first: it changes homepage.js, which is hashed next
    for page, scripts, prefix in [("index.html", ASSETS, "")] + [(p, s, "/") for p, s in SECONDARY.items()]:
        path = WEB / page
        text = path.read_text(encoding="utf-8")
        for s in scripts:
            text = stamp(text, "src", prefix, s, page)
        for s in STYLES:
            text = stamp(text, "href", prefix, s, page)
        path.write_text(text, encoding="utf-8", newline="")
    print("stamped", ", ".join(ASSETS + STYLES))


if __name__ == "__main__":
    main()
