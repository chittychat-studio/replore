"""RS52: stamp every page's script and stylesheet URLs with a hash of the file, so browsers fetch the new code after a
deploy. Run after editing anything in web/:  python ops/stamp_assets.py
(tests/test_scout.py and tests/test_site.py fail until the stamps match the files.)
"""
import hashlib
import pathlib
import re

WEB = pathlib.Path(__file__).resolve().parent.parent / "web"
ASSETS = ("theme.js", "pro-core.js", "auth.js", "app.js", "homepage.js")
STYLES = ("fonts.css", "site.css")   # RS103: the same two stylesheets on every page
SECONDARY = {"evals.html": ("theme.js", "evals.js"), "404.html": ("theme.js",),
             "pro.html": ("theme.js", "pro-core.js", "pro.js", "auth.js", "playbooks.js")}  # RS84, RS90, RS97: loaded by absolute path


def asset_hash(name):
    # line endings normalised, so a Windows checkout (CRLF) and CI (LF) agree
    text = (WEB / name).read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha256(text).hexdigest()[:10]


def stamp(text, attr, prefix, name, where):
    text, n = re.subn(attr + r'="' + re.escape(prefix + name) + r'(\?v=[0-9a-f]+)?"',
                      '%s="%s%s?v=%s"' % (attr, prefix, name, asset_hash(name)), text)
    if n != 1:
        raise SystemExit("expected %s once in %s, found %d" % (name, where, n))
    return text


def main():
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
