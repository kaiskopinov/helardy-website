#!/usr/bin/env python3
"""Generate local blog article pages + rewire blog.html from blog-raw/*.md.
No invented content: body text migrates verbatim from raw scrape."""
import json, re, html, os, glob, unicodedata

SITE = os.path.expanduser('~/workspace/helardy-web/site')
RAW = os.path.expanduser('~/workspace/helardy-web/blog-raw')
I18N = os.path.expanduser('~/workspace/helardy-web/blog-i18n')

# Every article is bilingual: original + translation embedded on the
# same page, EN/ES switch picks the block via html[lang] CSS.
GROUP_LABEL_EN = {'brunch': 'Brunch in Madrid', 'tartas': 'Cakes and celebrations',
                  'clases': 'Pastry classes', 'gelato': 'Artisan gelato',
                  'b2b': 'Trade and corporate', 'temporada': 'Seasonal'}
EARLY_LANG = ("<script>/* helardy early lang: set html lang from stored "
              "choice before CSS paints, no wrong-language flash */"
              "try{var l=localStorage.getItem('helardy-lang');"
              "if(l==='en'||l==='es')document.documentElement.lang=l;}"
              "catch(e){}</script>")
LANG_CSS = ('\n/* Bilingual article blocks: switch shows matching language */\n'
            'html[lang="es"] [data-article-lang="en"],'
            'html[lang="en"] [data-article-lang="es"]{display:none!important}\n')

GROUPS = [
    ('brunch', 'Brunch en Madrid', 'Guías de brunch, desayuno y panadería francesa en Madrid.',
     'https://helardymaisonbrunch.com/cdn/shop/files/HELARDY_ORIGINAL-54_copy_Large_9ac96d34-d7c5-4f45-9625-1bfc5618c106.jpg?width=400'),
    ('tartas', 'Tartas y celebraciones', 'Tartas de boda, cumpleaños, comunión, baby shower y tartas a domicilio.',
     'https://helardymaisonbrunch.com/cdn/shop/files/HELARDYIGFEBRERO26-30Large.jpg?width=400'),
    ('clases', 'Clases de repostería', 'Clases de cocina en español e inglés, privadas y en pareja.',
     'https://helardymaisonbrunch.com/cdn/shop/files/HELARDY_ORIGINAL-2_Large_03bf7a17-2ee8-47ce-85dc-5ada5a77ea4e.jpg?width=400'),
    ('gelato', 'Gelato artesano', 'Guías de helado artesano en Madrid.',
     'https://helardymaisonbrunch.com/cdn/shop/files/FOTOS_HELARDY_IG_MARZO_26-19_1_Large_f7ebdf36-d8e4-405a-8fcb-18a1104a06c5.jpg?width=400'),
    ('b2b', 'Hostelería y empresa', 'Pastelería para profesionales, coffee breaks y dulces de empresa.',
     'https://helardymaisonbrunch.com/cdn/shop/files/HELARDY_FEBRERO_26-11.jpg?width=400'),
    ('temporada', 'Temporada', 'Postres de temporada, Navidad y guías de roscón de Reyes.',
     'https://helardymaisonbrunch.com/cdn/shop/files/HELARDY_FEBRERO_26-61_Large_64aa098e-4f8a-4410-95f9-cbb40926310d.jpg?width=400'),
]
GROUP_LABEL = {g[0]: g[1] for g in GROUPS}

def group_of(slug):
    s = slug
    if any(k in s for k in ['roscon', 'navidad', 'christmas', 'temporada', 'seasonal']): return 'temporada'
    if any(k in s for k in ['clase', 'curso', 'cooking-class', 'cooking-classes']): return 'clases'
    if any(k in s for k in ['gelato', 'helado', 'heladeria']): return 'gelato'
    if any(k in s for k in ['hosteleria', 'hoteles', 'coffee-break', 'corporativ', 'reuniones', 'proveedor', 'refrigerados']): return 'b2b'
    if any(k in s for k in ['tarta', 'boda', 'wedding', 'baby-shower', 'cumpleanos', 'comunion', 'domicilio', 'eventos']): return 'tartas'
    return 'brunch'

EN_HINTS = ['best-', 'cooking', 'wedding', 'french', 'group-brunch', 'visitors', 'seasonal',
            'christmas', 'european', 'custom-', 'private-', 'spanish-', 'guide']
def lang_of(slug, title):
    if any(h in slug for h in EN_HINTS): return 'en'
    if re.search(r'\b(the|best|guide|classes|in madrid)\b', title.lower()): return 'en'
    return 'es'


LINK_MAP = [
    (r'https?://helardymaisonbrunch\.com/pages/menu\S*', '../carta.html'),
    (r'https?://helardymaisonbrunch\.com/pages/book-a-table\S*', '../reservar.html'),
    (r'https?://helardymaisonbrunch\.com/pages/eventos\S*', '../eventos.html'),
    (r'https?://helardymaisonbrunch\.com/pages/hosteleria\S*', '../hosteleria.html'),
    (r'https?://helardymaisonbrunch\.com/pages/pasteles-a-domicilio-madrid\S*', '../domicilio.html'),
    (r'https?://helardymaisonbrunch\.com/pages/blog\S*', '../blog.html'),
    (r'https?://helardymaisonbrunch\.com/pages/feedback\S*', '../feedback.html'),
    (r'https?://helardymaisonbrunch\.com/collections/\S*', '../tartas.html'),
    (r'https?://helardymaisonbrunch\.com/products/\S*', '../tartas.html'),
    (r'https?://helardymaisonbrunch\.com/pages/reservas\S*', '../reservar.html'),
    (r'https?://helardymaisonbrunch\.com/blogs/[^/]+/([a-z0-9-]+)\S*', r'\1.html'),
    (r'https?://helardymaisonbrunch\.com/?(?=[\s\)"\']|$)', '../index.html'),
]
def rewrite(url):
    for pat, rep in LINK_MAP:
        if re.match(pat, url):
            return re.sub(pat, rep, url, count=1)
    return url

def inline(text):
    # Source bug: [\[See the menu\]](url) and [\[label](url)\] rendered
    # literally. Normalise to plain markdown links before escaping.
    text = re.sub(r'\[\\\[([^\]]+?)\\\]\]\((https?://[^)\s]+)\)', r'[\1](\2)', text)
    text = re.sub(r'\[\\\[([^\]]+?)\]\((https?://[^)\s]+)\)\\\]', r'[\1](\2)', text)
    text = html.escape(text)
    # images then links (markdown, escaped brackets restored)
    text = re.sub(r'!\[([^\]]*)\]\((https?://[^)\s]+)\)',
                  r'<img src="\2" alt="\1" loading="lazy" decoding="async">', text)
    def link(m):
        label = m.group(1).replace('\\[', '').replace('\\]', '').strip()
        url = rewrite(html.unescape(m.group(2)))
        ext = ' target="_blank" rel="noopener"' if url.startswith('http') else ''
        return f'<a href="{html.escape(url, quote=True)}"{ext}>{label}</a>'
    text = re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', link, text)
    text = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'(?<!\*)\*([^*\n]+)\*(?!\*)', r'<em>\1</em>', text)
    text = text.replace('\\[', '[').replace('\\]', ']')
    return text

def md_to_html(md):
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para:
            joined = ' '.join(para).strip()
            if joined:
                m = re.fullmatch(r'\*\*([^*]{3,90})\*\*', joined)
                if m and not re.search(r'[.!?]$', m.group(1).strip()):
                    out.append(f'<h2>{inline(m.group(1))}</h2>')
                else:
                    out.append(f'<p>{inline(joined)}</p>')
            para = []
        if lst:
            out.append('</' + lst + '>'); lst = None
    for line in md.splitlines():
        s = line.strip()
        if not s:
            flush(); continue
        m = re.match(r'^(#{1,4})\s+(.*)', s)
        if m:
            flush(); lvl = min(len(m.group(1)) + 1, 4)
            out.append(f'<h{lvl}>{inline(m.group(2))}</h{lvl}>'); continue
        if re.fullmatch(r'(-{3,}|\*{3,})', s):
            flush(); out.append('<hr>'); continue
        if s.startswith('> '):
            flush(); out.append(f'<blockquote>{inline(s[2:])}</blockquote>'); continue
        m = re.match(r'^[-*]\s+(.*)', s)
        if m:
            if para: flush()
            if lst != 'ul':
                if lst: out.append('</' + lst + '>')
                out.append('<ul>'); lst = 'ul'
            out.append(f'<li>{inline(m.group(1))}</li>'); continue
        m = re.match(r'^\d+[.)]\s+(.*)', s)
        if m:
            if para: flush()
            if lst != 'ol':
                if lst: out.append('</' + lst + '>')
                out.append('<ol>'); lst = 'ol'
            out.append(f'<li>{inline(m.group(1))}</li>'); continue
        if re.fullmatch(r'!\[[^\]]*\]\(https?://[^)]+\)', s):
            flush(); out.append(f'<figure>{inline(s)}</figure>'); continue
        para.append(s)
    flush()
    return '\n'.join(out)

DATE_RE = re.compile(r'^(\d{1,2} de \w+ de \d{4}|\d{1,2} \w+ \d{4}|\w+ \d{1,2}, \d{4})$')
MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio',
             'agosto','septiembre','octubre','noviembre','diciembre']
MONTHS_EN = ['January','February','March','April','May','June','July',
             'August','September','October','November','December']

def fmt_date(date, lang):
    """Localise a dateline date string to lang; pass through if unknown."""
    if not date: return None
    m = re.match(r'^(\d{1,2}) de (\w+) de (\d{4})$', date)
    if m and m.group(2).lower() in MONTHS_ES:
        d, mo, y = int(m.group(1)), MONTHS_ES.index(m.group(2).lower()), m.group(3)
    else:
        m = re.match(r'^(\d{1,2}) (\w+) (\d{4})$', date) or \
            re.match(r'^(\w+) (\d{1,2}), (\d{4})$', date)
        if not m: return date
        g = m.groups()
        if g[1] in MONTHS_EN: d, mo, y = int(g[0]), MONTHS_EN.index(g[1]), g[2]
        elif g[0] in MONTHS_EN: d, mo, y = int(g[1]), MONTHS_EN.index(g[0]), g[2]
        else: return date
    return (f'{d} de {MONTHS_ES[mo]} de {y}' if lang == 'es'
            else f'{d} {MONTHS_EN[mo]} {y}')

def extract_body(md):
    title = None; date = None; hero = None; hero_alt = ''
    body = []
    for l in md.splitlines():
        s = l.strip()
        if title is None and s.startswith('# '):
            title = s[2:].strip(); continue
        if title and date is None and DATE_RE.match(s):
            date = s; continue
        im = re.fullmatch(r'!\[([^\]]*)\]\((https?://[^)]+)\)', s)
        if hero is None and im:
            hero, hero_alt = im.group(2), im.group(1); continue
        body.append(l)
    md_body = '\n'.join(body).strip()
    # drop leading bold repeat of title
    if md_body.startswith('**') and title and title[:25] in md_body[:200]:
        md_body = re.sub(r'^\*\*[^*]+\*\*\s*\n', '', md_body, count=1)
    return title, date, hero, hero_alt, md_body

def parse_raw(path):
    txt = open(path).read()
    m = re.match(r'---\n(\{.*?\})\n---\n\n(.*)', txt, re.S)
    meta, md = json.loads(m.group(1)), m.group(2)
    title, date, hero, hero_alt, md_body = extract_body(md)
    meta.update(title_h1=title, date=date, hero=hero, hero_alt=hero_alt, md=md_body)
    return meta

def parse_translation(slug):
    """blog-i18n/<slug>.<en|es>.md -> version dict, or None."""
    files = glob.glob(f'{I18N}/{slug}.*.md')
    if not files: return None
    path = files[0]
    lang = re.search(r'\.(en|es)\.md$', path).group(1)
    txt = open(path).read()
    m = re.match(r'---\n(.*?)\n---\n(.*)', txt, re.S)
    fm, md = (m.group(1), m.group(2)) if m else ('', txt)
    def fm_val(key):
        mm = re.search(rf'^{key}:\s*(".*")\s*$', fm, re.M)
        if mm:
            try: return json.loads(mm.group(1))
            except Exception: return mm.group(1).strip('"')
        mm = re.search(rf'^{key}:\s*(.+)$', fm, re.M)
        return mm.group(1).strip() if mm else None
    title, date, hero, hero_alt, md_body = extract_body(md)
    return {'lang': lang, 'title_h1': title or fm_val('title'), 'date': date,
            'hero': hero, 'hero_alt': hero_alt, 'md': md_body,
            'meta_title': fm_val('title'), 'meta_desc': fm_val('meta_description')}

HEADER = '''<div class="topbar">
  <div class="announce">Helardy Maison Brunch · Conde de Peñalver 29 · Salamanca · Reserva tu mesa</div>
  <header class="site-header">
    <nav class="nav-left" aria-label="Principal">
      <a href="../carta.html">Carta</a>
      <a href="../tartas.html">Tartas</a>
      <a href="../eventos.html">Eventos</a>
      <a href="../clases.html">Clases</a>
      <a href="../hosteleria.html">Hostelería</a>
    </nav>
    <a class="logo-slot" href="../index.html" aria-label="Helardy Maison Brunch">
      <img class="logo-img" src="https://cartahelardy.shop/assets/logo-helardy-DZAiepRK.svg" alt="Helardy Maison Brunch">
    </a>
    <div class="nav-right">
      <div class="lang-switch" role="group" aria-label="Idioma / Language"><button type="button" data-lang="es">ES</button><button type="button" data-lang="en">EN</button></div>
      <a class="header-book" href="../reservar.html">Reservar mesa</a>
    </div>
  </header>
</div>'''

FOOTER = '''<footer class="site-footer">
  <div class="wrap">
    <img class="footer-logo" src="https://cartahelardy.shop/assets/logo-helardy-DZAiepRK.svg" alt="Helardy Maison Brunch" loading="lazy" decoding="async">
    <div class="footer-grid">
      <nav class="footer-nav" aria-label="Pie de página">
        <a href="../carta.html">Carta</a><a href="../tartas.html">Tartas</a>
        <a href="../eventos.html">Eventos</a><a href="../clases.html">Clases</a><a href="../hosteleria.html">Hostelería</a>
        <a href="../visitanos.html">Visítanos</a><a href="../reservar.html">Reservar</a>
        <a href="../blog.html">Blog</a><a href="../feedback.html">Tu opinión</a>
        <a href="../legal.html">Legal</a>
      </nav>
      <p>Calle del Conde de Peñalver 29 · 28006 Madrid<br>
      <a href="tel:+34650629771">+34 650 62 97 71</a> ·
      <a href="https://instagram.com/helardy_maisonbrunch">@helardy_maisonbrunch</a></p>
    </div>
    <p class="footer-meta">Helardy Maison Brunch · Obrador propio · Brunch 7 días</p>
  </div>
</footer>
<a class="sticky-book" href="../reservar.html">Reservar mesa</a>
<script src="../components.js"></script>
<script src="../i18n-blog.js" defer></script>
<script src="../i18n.js" defer></script>
<script src="../menu.js" defer></script>'''

def esc(s): return html.escape(s or '', quote=True)

def dual_title(v):
    """h1/h3 inner: both language titles, CSS shows the active one."""
    return (f'<span data-article-lang="es" lang="es">{esc(v["es"]["title_h1"])}</span>'
            f'<span data-article-lang="en" lang="en">{esc(v["en"]["title_h1"])}</span>')

def article_page(a, related):
    v = a['versions']  # {'es': {...}, 'en': {...}}
    hero = (a['hero'] or a.get('og_image') or a.get('sitemap_image') or '')
    hero = hero.replace('http://', 'https://')
    if 'width=' in hero: hero = re.sub(r'width=\d+', 'width=1600', hero)
    def dateline(lang):
        label = GROUP_LABEL[a['group']] if lang == 'es' else GROUP_LABEL_EN[a['group']]
        date = fmt_date(v[lang].get('date') or a['date'], lang)
        return ' · '.join(x for x in [label, date, 'Salamanca · Madrid'] if x)
    meta = {lang: {'title': v[lang]['meta_title'], 'desc': v[lang]['meta_desc']}
            for lang in ('es', 'en')}
    meta_json = json.dumps(meta, ensure_ascii=False).replace('</', '<\\/')
    rel = '\n'.join(
        f'<article class="blog-card" data-group="{r["group"]}"><div>'
        f'<p class="blog-card-meta">{esc(GROUP_LABEL[r["group"]])}</p>'
        f'<h3 data-no-i18n>{dual_title(r["versions"])}</h3>'
        f'<a class="blog-card-link" href="{r["slug"]}.html">Leer artículo <span aria-hidden="true">→</span></a>'
        f'</div></article>' for r in related)
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
{EARLY_LANG}
<title>{esc(meta["es"]["title"])}</title>
<meta name="description" content="{esc(meta["es"]["desc"])}">
<meta property="og:title" content="{esc(meta["es"]["title"])}">
<meta property="og:description" content="{esc(meta["es"]["desc"])}">
<meta property="og:image" content="{esc(hero)}">
<meta property="og:type" content="article">
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg?v=2">
<link rel="icon" type="image/png" sizes="32x32" href="../assets/favicon-32.png?v=2">
<link rel="icon" type="image/png" sizes="16x16" href="../assets/favicon-16.png?v=2">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/apple-touch-icon.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../components.css">
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="../pages.css">
<link rel="stylesheet" href="../blog.css">
<link rel="stylesheet" href="../article.css">
<link rel="stylesheet" href="../menu.css">
</head>
<body class="page-blog page-article">
{HEADER}
<main>
  <article class="article">
    <header class="article-head">
      <div class="wrap">
        <p class="eyebrow">El blog de Helardy</p>
        <h1 data-no-i18n>{dual_title(v)}</h1>
        <p class="blog-dateline"><span data-no-i18n><span data-article-lang="es" lang="es">{esc(dateline("es"))}</span><span data-article-lang="en" lang="en">{esc(dateline("en"))}</span></span><span><a href="../blog.html">← Todos los artículos</a></span></p>
      </div>
    </header>
    <figure class="article-hero"><img src="{esc(hero)}" alt="{esc(v["es"]["hero_alt"] or v["es"]["title_h1"])}" fetchpriority="high" decoding="async"></figure>
    <div class="wrap article-body" data-article-lang="es" lang="es" data-no-i18n>
{md_to_html(v["es"]["md"])}
    </div>
    <div class="wrap article-body" data-article-lang="en" lang="en" data-no-i18n>
{md_to_html(v["en"]["md"])}
    </div>
    <aside class="article-cta wrap">
      <h2>Ven a probarlo</h2>
      <p>Brunch, tartas y gelato de obrador propio en Conde de Peñalver 29, Salamanca.</p>
      <p class="article-cta-links"><a class="blog-card-link" href="../reservar.html">Reservar mesa →</a>
      <a class="blog-card-link" href="../carta.html">Ver la carta →</a>
      <a class="blog-card-link" href="../tartas.html">Tartas por encargo →</a></p>
    </aside>
    <section class="wrap article-related">
      <p class="eyebrow">Sigue leyendo</p>
      <div class="blog-grid">
{rel}
      </div>
    </section>
  </article>
</main>
<script type="application/json" id="article-meta">{meta_json}</script>
<script>
/* Meta title/description follow the EN/ES switch (both directions). */
(function () {{
  var meta = JSON.parse(document.getElementById('article-meta').textContent);
  function applyMeta(lang) {{
    var m = meta[lang] || meta.es;
    document.title = m.title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', m.desc);
    var og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', m.title);
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', m.desc);
  }}
  applyMeta(document.documentElement.lang);
  document.addEventListener('helardy:lang', function (e) {{ applyMeta(e.detail.lang); }});
  document.addEventListener('DOMContentLoaded', function () {{
    setTimeout(function () {{ applyMeta(document.documentElement.lang); }}, 0);
  }});
}})();
</script>
{FOOTER}
</body>
</html>
'''

def main():
    files = sorted(glob.glob(f'{RAW}/*.md'))
    arts = []
    for f in files:
        a = parse_raw(f)
        a['group'] = group_of(a['slug'])
        a['lang'] = lang_of(a['slug'], a['title_h1'] or '')
        # Bilingual versions: original + translation, same page.
        orig = {'lang': a['lang'], 'title_h1': a['title_h1'], 'date': a['date'],
                'hero_alt': a['hero_alt'], 'md': a['md'],
                'meta_title': re.sub(r'\s+', ' ', (a.get('title') or a['title_h1'] or '')).strip(),
                'meta_desc': (a.get('description') or a.get('og:description') or '').strip()}
        trans = parse_translation(a['slug'])
        assert trans, f"missing translation for {a['slug']}"
        assert trans['lang'] != a['lang'], f"translation same lang {a['slug']}"
        if not trans['meta_title']: trans['meta_title'] = trans['title_h1']
        if not trans['meta_desc']: trans['meta_desc'] = orig['meta_desc']
        a['versions'] = {a['lang']: orig, trans['lang']: trans}
        arts.append(a)
    os.makedirs(f'{SITE}/blog', exist_ok=True)
    for a in arts:
        related = [r for r in arts if r['group'] == a['group'] and r['slug'] != a['slug']][:3]
        open(f"{SITE}/blog/{a['slug']}.html", 'w').write(article_page(a, related))
    json.dump([{**{k: a.get(k) for k in ['slug','blog','group','lang','title_h1','date','description','hero','url','lastmod']},
                'title_es': a['versions']['es']['title_h1'],
                'title_en': a['versions']['en']['title_h1']} for a in arts],
              open(f'{RAW}/articles.json', 'w'), indent=1, ensure_ascii=False)
    # ---- bilingual block CSS (blog.css loads on index + articles) ----
    css = open(f'{SITE}/blog.css').read()
    css = re.sub(r'\n/\* Bilingual article blocks.*?\}\n', '\n', css, flags=re.S)
    open(f'{SITE}/blog.css', 'w').write(css.rstrip() + '\n' + LANG_CSS)
    # ---- title dictionary merge into i18n-blog.js (ES -> EN only:
    # walker translates Spanish strings to English; EN-original titles
    # as keys would wrongly show Spanish in EN mode, dual spans cover
    # those). Lane title maps cross-checked against version titles.
    lane_titles = {}
    for name in ['lane1-titles.json', 'lane2-titles.json', 'lane3-titles.json']:
        lane_titles.update(json.load(open(f'{I18N}/{name}')))
    title_dict = {}
    for a in arts:
        es_t, en_t = a['versions']['es']['title_h1'], a['versions']['en']['title_h1']
        title_dict[es_t] = en_t
        # lane map sanity: original title maps to translated title/meta
        mapped = lane_titles.get(a['title_h1'])
        if mapped:
            assert mapped in (a['versions'][('en' if a['lang'] == 'es' else 'es')]['title_h1'],
                              a['versions'][('en' if a['lang'] == 'es' else 'es')]['meta_title']), a['slug']
    dict_js = ('\n/* Bilingual blog titles ES->EN (build-blog.py, idempotent block). */\n'
               '(function () {\n  window.HELARDY_I18N = window.HELARDY_I18N || {};\n'
               '  Object.assign(window.HELARDY_I18N, '
               + json.dumps(title_dict, ensure_ascii=False, indent=2) + ');\n})();\n')
    i18n_js = open(f'{SITE}/i18n-blog.js').read()
    i18n_js = re.sub(r'\n/\* Bilingual blog titles.*?\}\)\(\);\n', '\n', i18n_js, flags=re.S)
    open(f'{SITE}/i18n-blog.js', 'w').write(i18n_js.rstrip() + '\n' + dict_js)
    # ---- rewire blog.html index ----
    idx = open(f'{SITE}/blog.html').read()
    total = len(arts)
    idx = idx.replace('<span>20 temas</span>', f'<span>{total} artículos</span>')
    if 'helardy early lang' not in idx:
        idx = idx.replace('<meta name="viewport" content="width=device-width, initial-scale=1.0">',
                          '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' + EARLY_LANG, 1)
    start = idx.index('      <section class="blog-group"')
    end = idx.index('      <p class="blog-empty"')
    sections = []
    n = 0
    for gid, label, gdesc, gimg in GROUPS:
        group_arts = sorted([a for a in arts if a['group'] == gid],
                            key=lambda a: a.get('lastmod') or '', reverse=True)
        cards = []
        for a in group_arts:
            n += 1
            featured = ' blog-card--featured' if n == 1 else ''
            img = ''
            if n == 1:
                hero = re.sub(r'width=\d+', 'width=800', (a['hero'] or '').replace('http://', 'https://'))
                img = f'\n            <img src="{esc(hero)}" alt="{esc(a["versions"]["es"]["hero_alt"] or a["versions"]["es"]["title_h1"])}" loading="lazy" decoding="async">'
            # Search matches both languages: es title + en title + slug + group labels.
            search = ' '.join([a['versions']['es']['title_h1'] or '',
                               a['versions']['en']['title_h1'] or '',
                               a['slug'].replace('-', ' '),
                               label, GROUP_LABEL_EN[gid]]).lower()
            cards.append(f'''          <article class="blog-card{featured}" data-title="{esc(search)}" data-group="{gid}">
            <span class="blog-num" aria-hidden="true">{n:02d}</span>
            <div>
            <p class="blog-card-meta">{esc(label)}</p>
            <h3 data-no-i18n>{dual_title(a["versions"])}</h3>
            <a class="blog-card-link" href="blog/{a['slug']}.html">Leer artículo <span aria-hidden="true">→</span></a>
            </div>{img}
          </article>''')
        sections.append(f'''      <section class="blog-group" data-group="{gid}" aria-label="{esc(label)}">
        <div class="blog-group-head">
          <img src="{gimg}" alt="{esc(label)} en Helardy" loading="lazy" decoding="async">
          <div><p class="eyebrow">{esc(label)}</p><p class="blog-group-desc">{esc(gdesc)}</p></div>
        </div>
        <div class="blog-grid">
{chr(10).join(cards)}
        </div>
      </section>''')
    idx = idx[:start] + '\n'.join(sections) + '\n' + idx[end:]
    idx = re.sub(r'<!-- BLOG INDEX.*?-->', '<!-- BLOG INDEX — all articles bilingual local (21 Dec 2026). Cards link site/blog/<slug>.html. -->', idx, flags=re.S)
    open(f'{SITE}/blog.html', 'w').write(idx)
    from collections import Counter
    print('articles', total, Counter(a['lang'] for a in arts), Counter(a['group'] for a in arts),
          'title dict', len(title_dict))

if __name__ == '__main__':
    main()
