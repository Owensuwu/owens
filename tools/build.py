#!/usr/bin/env python3
"""python3 tools/build.py contenido.odt   ->  regenera data.js (aleyas, reseñas, cine, playlists, biblioteca)"""
import zipfile, re, json, sys, os
from xml.etree import ElementTree as ET
T = '{urn:oasis:names:tc:opendocument:xmlns:text:1.0}'
SRC = sys.argv[1] if len(sys.argv) > 1 else 'contenido.odt'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data.js')

def txt(e):
    o = [e.text or '']
    for c in e:
        o.append(' ' * int(c.get(T + 'c', 1)) if c.tag == T + 's' else '\t' if c.tag == T + 'tab' else ' ' if c.tag == T + 'line-break' else txt(c))
        o.append(c.tail or '')
    return ''.join(o)

root = ET.fromstring(zipfile.ZipFile(SRC).read('content.xml'))
P = [s for e in root.iter() if e.tag in (T + 'p', T + 'h') for s in [txt(e).strip()] if s]

def find(f, s=0):
    return next(i for i in range(s, len(P)) if f(P[i]))

i_ay = find(lambda p: p.startswith('10 aleyas'))
i_r1 = find(lambda p: p.startswith('RESE') and 'Fundamentals' in p, i_ay)
i_r2 = find(lambda p: p.startswith('Rese') and 'Rieu' in p, i_r1)
i_po = find(lambda p: p.startswith('LA COLECCION'), i_r2)
i_r3 = find(lambda p: p.startswith('Introducci'), i_po)
i_r4 = find(lambda p: p.startswith('##') and 'Subculture' in p, i_r3)
i_r5 = find(lambda p: p.startswith('##') and 'Phenomenology' in p, i_r4)
i_pl = find(lambda p: p.startswith('MIS PLAYLIST'), i_r5)
i_mv = find(lambda p: p.startswith('MIS PELIS'), i_pl)

# ---- biblioteca (listado tipo eza) ----
lib, cat = [], None
for l in P[:i_ay]:
    m = re.match(r"^/home/.+/Books/?(.*):$", l)
    if m: cat = m.group(1) or 'raiz'; continue
    if l.startswith('.rw-'):
        a = l.split(None, 7)
        n = a[-1].strip().strip("'\"")
        lib.append({'c': cat, 'n': n, 's': a[1]})

# ---- aleyas ----
ayat, blk = [], []
for p in P[i_ay + 1:i_r1]:
    if re.match(r'^\d\d\. ', p) and blk: ayat.append(blk); blk = []
    blk.append(p)
ayat.append(blk)
def mk(b):
    k_es = next(i for i, x in enumerate(b) if x.startswith('Espa'))
    k_re = next(i for i, x in enumerate(b) if x.startswith('Mi rese'))
    return {'t': re.sub(r'^\d+\.\s*', '', b[0]), 'n': b[0][:2], 'ar_name': b[1], 'ref': b[2],
            'ar': ' '.join(b[4:k_es]) if k_es > 4 else b[3], 'es': ' '.join(b[k_es + 1:k_re]), 'rev': b[k_re + 1:]}
ayat = [mk(b) for b in ayat]

# El ODT traía el campo "Árabe" en PERSA (farsi): se sustituye por el árabe coránico (rasm simple, sin tashkeel). VERIFICAR en tanzil.net / quran.com
AR = [('النساء','١٣٥','يا أيها الذين آمنوا كونوا قوامين بالقسط شهداء لله ولو على أنفسكم أو الوالدين والأقربين إن يكن غنيا أو فقيرا فالله أولى بهما فلا تتبعوا الهوى أن تعدلوا وإن تلووا أو تعرضوا فإن الله كان بما تعملون خبيرا'),
 ('المائدة','٨','يا أيها الذين آمنوا كونوا قوامين لله شهداء بالقسط ولا يجرمنكم شنآن قوم على ألا تعدلوا اعدلوا هو أقرب للتقوى واتقوا الله إن الله خبير بما تعملون'),
 ('الإسراء','٣٦','ولا تقف ما ليس لك به علم إن السمع والبصر والفؤاد كل أولئك كان عنه مسؤولا'),
 ('آل عمران','١٩٠','إن في خلق السماوات والأرض واختلاف الليل والنهار لآيات لأولي الألباب'),
 ('العنكبوت','٦٩','والذين جاهدوا فينا لنهدينهم سبلنا وإن الله لمع المحسنين'),
 ('البقرة','١٥٣','يا أيها الذين آمنوا استعينوا بالصبر والصلاة إن الله مع الصابرين'),
 ('الزمر','٥٣','قل يا عبادي الذين أسرفوا على أنفسهم لا تقنطوا من رحمة الله إن الله يغفر الذنوب جميعا إنه هو الغفور الرحيم'),
 ('الرعد','٢٨','الذين آمنوا وتطمئن قلوبهم بذكر الله ألا بذكر الله تطمئن القلوب'),
 ('البقرة','٢٧٤','الذين ينفقون أموالهم بالليل والنهار سرا وعلانية فلهم أجرهم عند ربهم ولا خوف عليهم ولا هم يحزنون'),
 ('الفرقان','٦٣','وعباد الرحمن الذين يمشون على الأرض هونا وإذا خاطبهم الجاهلون قالوا سلاما')]
for a, (n, v, t) in zip(ayat, AR): a['ar_name'] = 'سورة ' + n; a['ar_v'] = v; a['ar'] = t

# ---- reseñas ----
junk = re.compile(r'^[\w\-\.]+\.(txt|pdf)$')
def body(a, b): return [x for x in P[a:b] if not junk.match(x)]
reviews = [
    {'id': 'mutahhari', 'book': 'Fundamentals of Islamic Thought: God, Man and the Universe', 'author': 'Murtadha Mutahhari', 'head': P[i_r1 + 2], 'tag': 'islam / materialismo', 'body': body(i_r1 + 3, i_r2)},
    {'id': 'rieu', 'book': 'A Mathematical Approach to Marxian Value Theory (2022)', 'author': 'Dong-Min Rieu', 'head': P[i_r2 + 2], 'tag': 'economía política', 'body': body(i_r2 + 3, i_po)},
    {'id': 'faure', 'book': 'Introducción a la ciencia planetaria: la perspectiva geológica', 'author': 'Gunter Faure & Teresa Mensing', 'head': '', 'tag': 'geología', 'body': body(i_r3 + 1, i_r4)},
    {'id': 'hebdige', 'book': 'Subculture: The Meaning of Style', 'author': 'Dick Hebdige', 'head': '', 'tag': 'cultura / semiótica', 'body': body(i_r4 + 1, i_r5)},
    {'id': 'hegel', 'book': 'The Phenomenology of Spirit (trad. Terry Pinkard)', 'author': 'G. W. F. Hegel', 'head': '', 'tag': 'hegel', 'body': body(i_r5 + 1, i_pl)},
]

# ---- playlists ----
pl = P[i_pl + 1:i_mv]
playlists = [{'n': pl[i].title(), 'u': pl[i + 1]} for i in range(0, len(pl) - 1, 2) if pl[i + 1].startswith('http')]

# ---- cine ----
IMG = {'Assassination': 'jesse-james', 'Will Be Blood': 'there-will-be-blood', 'Country': 'no-country', 'Stalker': 'stalker',
       'mood': 'in-the-mood-for-love', 'Deadwood': 'deadwood', 'True Detective': 'true-detective', 'Mr. Robot': 'mr-robot',
       'Twin Peaks': 'twin-peaks', 'saul': 'better-call-saul'}
films, series = [], []
cur = films
for i in range(i_mv + 1, len(P)):
    p = P[i]
    if p.startswith('MIS 5 series'): cur = series; continue
    m = re.match(r'^\d\.\s*(.+)$', p)
    if m:
        t = m.group(1).strip()
        d = P[i + 1] if i + 1 < len(P) and len(P[i + 1]) > 100 else ''
        slug = next(v for k, v in IMG.items() if k.lower() in t.lower())
        cur.append({'t': t[:1].upper() + t[1:], 'd': d, 'img': 'img/cine/%s.jpg' % slug})

# ---- imágenes ----
try:
    from PIL import Image
    up = os.path.join(os.path.dirname(SRC) or '.', '')
    src = {'jesse-james': 'The_Assassination_of_Jesse_James_by_the_Coward_Robert_Ford', 'there-will-be-blood': 'There_Will_Be_Blood',
           'no-country': 'No_Country_for_Old_Men', 'stalker': 'Stalker', 'in-the-mood-for-love': 'inthemoodforlove',
           'deadwood': 'Deadwood', 'true-detective': 'True_Detective', 'mr-robot': 'Mr__Robot', 'twin-peaks': 'Twin_Peaks',
           'better-call-saul': 'better_call_saul'}
    base = os.path.dirname(OUT); os.makedirs(base + '/img/cine', exist_ok=True); os.makedirs(base + '/img/pinturas', exist_ok=True)
    def rs(f, o, w, q):
        if not os.path.exists(f): return
        im = Image.open(f).convert('RGB'); im.thumbnail((w, w * 3)); im.save(o, quality=q, optimize=True, progressive=True)
    for s, f in src.items(): rs(up + f + '.jpg', '%s/img/cine/%s.jpg' % (base, s), 440, 82)
    # fondo "old web": reducido + paleta de 48 colores con dithering (como un GIF de 1999)
    bg = Image.open(up + 'Background.jpg').convert('RGB'); bg.thumbnail((960, 960))
    bg.quantize(48, dither=Image.FLOYDSTEINBERG).save(base + '/img/fondo.png', optimize=True)
    rs(up + 'Background.jpg', base + '/img/pinturas/p01.jpg', 1400, 78)
except ImportError:
    print('sin Pillow: redimensiona las imágenes a mano')

posters = [  # 5 elegidas (archivo original en tu colección -> img/posters/)
 {'t': 'Battleship Potemkin', 'y': 1925, 'src': 'B/Battleship Potemkin.jpg', 'f': 'img/posters/potemkin.jpg'},
 {'t': 'Modern Times', 'y': 1936, 'src': 'Extra/03. Charles Chaplin/Modern Times (1936).jpg', 'f': 'img/posters/modern-times.jpg'},
 {'t': 'Un chien andalou', 'y': 1929, 'src': 'Extra/04. Classic/1929. Luis Bunuel - Un chien andalou/lf.jpeg', 'f': 'img/posters/un-chien-andalou.jpg'},
 {'t': 'Confessions of a Nazi Spy', 'y': 1939, 'src': 'Extra/04. Classic/1939. Anatole Litvak - Confessions of a Nazi Spy/1195024.jpg', 'f': 'img/posters/nazi-spy.jpg'},
 {'t': 'The Wrath of God', 'y': 1972, 'src': 'Extra/04. Classic/1972. Ralph Nelson - The Wrath of God/518708.jpg', 'f': 'img/posters/wrath-of-god.jpg'}]
paintings = [{'t': 'sin título (el fondo)', 'f': 'img/pinturas/p01.jpg'}] + [{'t': 'pintura %02d' % i, 'f': 'img/pinturas/p%02d.jpg' % i} for i in range(2, 6)]
cfg = {}
open(OUT, 'w', encoding='utf-8').write('window.DATA=' + json.dumps(
    {'config': cfg, 'ayat': ayat, 'reviews': reviews, 'playlists': playlists, 'posters': posters, 'paintings': paintings, 'films': films, 'series': series, 'library': lib},
    ensure_ascii=False, separators=(',', ':')) + ';')
print('aleyas', len(ayat), '| reseñas', len(reviews), [len(r['body']) for r in reviews], '| playlists', len(playlists),
      '| pelis', len(films), '| series', len(series), '| libros', len(lib))
import zipfile, re, json, sys, os
