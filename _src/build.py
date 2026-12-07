#!/usr/bin/env python3
"""Builds the static Toju Health website.

Edit the page bodies in _src/pages/*.html (and this file for the shared
header, footer and page titles), then run:  python3 _src/build.py
The generated .html files at the repository root are what Vercel serves.

Legal pages: the policy text in _src/legal/*.main.html is copied verbatim
from the published v2.0 documents. Do not edit it here without legal review.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_src"
SITE = "https://toju.health"
APP = "https://app.toju.health"
EMAIL = "abolaji@toju.health"
LINKEDIN = "https://www.linkedin.com/company/toju-health/"
INSTAGRAM = "https://www.instagram.com/tojuhealth/"

PAGES = {
    # slug: (file name, title, description, body source)
    "index": ("index.html",
              "Toju Health | Connected care for individuals and families",
              "Organize health records, manage personal health information and coordinate care with loved ones across borders. Discover Toju Health and join our beta.",
              "pages/home.html"),
    "product": ("product.html",
                "Product | Toju Health",
                "Keep medical records, prescriptions and test results in one timeline you own, share access with trusted family, and keep an Emergency Card ready.",
                "pages/product.html"),
    "partners": ("partners.html",
                 "Partners | Toju Health",
                 "Toju Health is exploring pilot collaborations with clinics, nonprofits, home-care providers and insurers to help people keep accessible health histories.",
                 "pages/partners.html"),
    "about": ("about.html",
              "About | Toju Health",
              "Toju Health is building a better-connected healthcare future for Africa, starting with health records that individuals and families own.",
              "pages/about.html"),
    "trust": ("trust.html",
              "Trust and privacy | Toju Health",
              "How Toju Health handles your health information: profile ownership, consent, family access, optional AI help, where data is stored and how access is protected.",
              "pages/trust.html"),
    "contact": ("contact.html",
                "Contact | Toju Health",
                "Contact Toju Health about the beta, partnerships, privacy requests or our vision.",
                "pages/contact.html"),
    "privacy": ("privacy.html",
                "Privacy Policy — Toju Health",
                "How Toju Health collects, uses, stores and protects personal and health information.",
                "legal/privacy.main.html"),
    "terms": ("terms.html",
              "Terms of Use — Toju Health",
              "The terms that govern your use of the Toju Health platform during beta.",
              "legal/terms.main.html"),
}

LOGO = ('<svg viewBox="0 0 40 40" width="{s}" height="{s}" aria-hidden="true">'
        '<rect width="40" height="40" rx="9" fill="#163A47"/>'
        '<path d="M12 15.5H28M20 15.5V29M15 29H25" stroke="#E8C468" stroke-width="3.2" stroke-linecap="round"/></svg>')


ICONS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-records" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></g></symbol>
<symbol id="i-people" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.6 3.2-5.5 6-5.5s5.2 1.9 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.3.2 4 1.9 4.5 4.6"/></g></symbol>
<symbol id="i-key" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></g></symbol>
<symbol id="i-timeline" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 4v16"/><circle cx="6" cy="7" r="1.8"/><circle cx="6" cy="17" r="1.8"/><path d="M11 7h9M11 12h6M11 17h9"/></g></symbol>
<symbol id="i-scan" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M8 10h8M8 14h5"/></g></symbol>
<symbol id="i-profile" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="11" r="2.4"/><path d="M5.8 16.5c.7-1.6 1.8-2.4 3.2-2.4s2.5.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/></g></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M12 9v6M9 12h6"/></g></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></g></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs></svg>
"""

NAV = [("product", "/product", "Product"), ("partners", "/partners", "Partners"), ("about", "/about", "About")]

ORG = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Toju Health",
    "url": SITE,
    "logo": SITE + "/assets/toju-logo-512.png",
    "email": EMAIL,
    "address": {"@type": "PostalAddress", "addressLocality": "Toronto", "addressRegion": "ON", "addressCountry": "CA"},
    "description": "Health information management and family care coordination platform.",
    "sameAs": [LINKEDIN, INSTAGRAM],
}


def head(slug, title, desc):
    url = SITE + ("/" if slug == "index" else "/" + slug)
    org = ""
    if slug == "index":
        org = '<script type="application/ld+json">' + json.dumps(ORG) + "</script>\n"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Toju Health">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/assets/toju-og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#193C32">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/toju-logo-64.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
{org}</head>
<body class="page-{slug}">
<a class="skip" href="#main">Skip to content</a>
"""


def header(slug):
    cur = ' aria-current="page"'
    links = "\n".join(
        f'      <a href="{href}"{cur if s == slug else ""}>{label}</a>'
        for s, href, label in NAV)
    return ICONS + f"""<header class="nav">
  <div class="wrap nav__inner">
    <a href="/" class="logo" aria-label="Toju Health home">{LOGO.format(s=34)}<span class="logo__word">Toju <span>Health</span></span></a>
    <nav class="nav__menu" id="navMenu" aria-label="Main">
{links}
      <a href="{APP}" class="nav__signin">Sign in</a>
      <a href="/#waitlist" class="btn btn--primary nav__join">Join the beta</a>
    </nav>
    <button class="nav__toggle" id="navToggle" aria-label="Menu" aria-expanded="false" aria-controls="navMenu"><span></span><span></span><span></span></button>
  </div>
</header>
"""


def footer():
    return f"""<footer class="footer">
  <div class="wrap footer__grid">
    <div class="footer__brand">
      <a href="/" class="logo logo--light" aria-label="Toju Health home">{LOGO.format(s=32)}<span class="logo__word">Toju <span>Health</span></span></a>
      <p>Building a more connected and accessible healthcare future.</p>
      <p class="footer__small">Toju is inspired by the Yoruba concept of caring for or looking after someone.</p>
    </div>
    <nav class="footer__col" aria-label="Company">
      <h2>Company</h2>
      <a href="/product">Product</a>
      <a href="/partners">Partners</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
    </nav>
    <nav class="footer__col" aria-label="Trust">
      <h2>Trust</h2>
      <a href="/trust">Trust and privacy</a>
      <a href="/privacy">Privacy policy</a>
      <a href="/terms">Terms of use</a>
    </nav>
    <div class="footer__col">
      <h2>Get in touch</h2>
      <a href="mailto:{EMAIL}">{EMAIL}</a>
      <span>Toronto, Canada</span>
      <a href="{APP}">Sign in to Toju</a>
      <a href="{LINKEDIN}">LinkedIn</a>
      <a href="{INSTAGRAM}">Instagram</a>
    </div>
  </div>
  <div class="wrap footer__base">
    <span>© <span id="year">2026</span> Toju Health</span>
    <span>Toju organizes health information. It does not provide medical advice or emergency services.</span>
  </div>
</footer>
<script src="/script.js" defer></script>
</body>
</html>
"""


def build():
    for slug, (fname, title, desc, src) in PAGES.items():
        body = (SRC / src).read_text()
        if src.startswith("legal/"):
            body = f'<main id="main" class="wrap legal">{body}</main>\n'
        body = body.replace("{{APP}}", APP).replace("{{EMAIL}}", EMAIL)
        (ROOT / fname).write_text(head(slug, title, desc) + header(slug) + body + footer())
        print("built", fname)

    urls = ["", "product", "partners", "about", "trust", "contact", "privacy", "terms"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"  <url><loc>{SITE}/{u}</loc></url>" for u in urls]
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")


if __name__ == "__main__":
    build()
