# -*- coding: utf-8 -*-
"""Genera el diagrama entidad-relacion desde la base MySQL/MariaDB activa.

Lee tablas, columnas, indices y claves foraneas de information_schema y dibuja
el diagrama ER en database/ER_Diagrama_upg_fis_academico.png.

Uso: python database/generar_er_mysql.py [--port 3307] [--db upg_fis_academico]
"""
import argparse
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
MYSQL_DEFAULT = r'C:/xampp/mysql/bin/mysql.exe'
OUT_DEFAULT = os.path.join(HERE, 'ER_Diagrama_upg_fis_academico.png')
FONT_DIR_DEFAULT = r'C:/Users/PAPAs/AppData/Local/Programs/Python/Python313/Lib/site-packages/matplotlib/mpl-data/fonts/ttf'

W, H = 3200, 2168
CARD_W, HEAD_H, ROW_H, PAD_B = 500, 54, 42, 8

LUA = {
    'roles': (60, 190), 'usuarios': (60, 470), 'pagos': (60, 1420),
    'matriculas': (750, 190), 'notas': (750, 850), 'asistencia': (750, 1420),
    'periodos': (1440, 190), 'cursos': (1440, 640),
    'programas': (2130, 190), 'plan_estudios': (2130, 510), 'tickets': (2130, 900),
    'auditoria': (2130, 1420), 'parametros': (2130, 1850),
}

COL = {
    'bg': (255, 255, 255),
    'header': (11, 107, 79),
    'title': (11, 63, 47),
    'ink': (31, 41, 55),
    'muted': (86, 101, 115),
    'cream': (253, 248, 238),
    'line': (232, 220, 198),
    'edge': (122, 46, 46),
    'dot': (180, 35, 24),
    'pk': (199, 123, 26),
    'fk': (29, 111, 184),
    'uq': (100, 116, 139),
    'fklabel': (47, 94, 158),
    'legend_bg': (244, 248, 245),
}


def q(mysql_exe, port, db, user, sql):
    cmd = [mysql_exe, '-h', '127.0.0.1', '-P', str(port), '-u', user,
           '--default-character-set=utf8mb4', '-N', '-B', db, '-e', sql]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip())
    rows = []
    for ln in r.stdout.splitlines():
        if ln.strip():
            rows.append(ln.split('\t'))
    return rows


def load_meta(mysql_exe, port, db, user):
    tables = q(mysql_exe, port, db, user,
               "SELECT TABLE_NAME FROM information_schema.TABLES "
               "WHERE TABLE_SCHEMA='%s' AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME;" % db)
    names = [r[0] for r in tables]
    cols = {}
    for r in q(mysql_exe, port, db, user,
               "SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, COLUMN_KEY FROM information_schema.COLUMNS "
               "WHERE TABLE_SCHEMA='%s' ORDER BY TABLE_NAME, ORDINAL_POSITION;" % db):
        cols.setdefault(r[0], []).append({'name': r[1], 'type': r[2], 'key': r[3]})
    fks = {}
    fk_list = []
    for r in q(mysql_exe, port, db, user,
               "SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME "
               "FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA='%s' "
               "AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME, ORDINAL_POSITION;" % db):
        fks.setdefault(r[0], set()).add(r[1])
        fk_list.append((r[0], r[1], r[2], r[3]))
    uniques = {}
    for r in q(mysql_exe, port, db, user,
               "SELECT TABLE_NAME, INDEX_NAME, COLUMN_NAME FROM information_schema.STATISTICS "
               "WHERE TABLE_SCHEMA='%s' AND NON_UNIQUE=0 AND INDEX_NAME<>'PRIMARY' "
               "ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;" % db):
        uniques.setdefault((r[0], r[1]), []).append(r[2])
    single_uq = {}
    composite_uq = []
    for (t, idx), cs in uniques.items():
        if len(cs) == 1:
            single_uq.setdefault(t, set()).add(cs[0])
        else:
            composite_uq.append((t, idx, cs))
    meta = q(mysql_exe, port, db, user, "SELECT VERSION();")
    version = meta[0][0] if meta else ''
    engine = q(mysql_exe, port, db, user,
               "SELECT ENGINE, TABLE_COLLATION FROM information_schema.TABLES "
               "WHERE TABLE_SCHEMA='%s' LIMIT 1;" % db)
    eng = engine[0][0] if engine else ''
    coll = engine[0][1] if engine else ''
    return {'names': names, 'cols': cols, 'fks': fks, 'fk_list': fk_list,
            'single_uq': single_uq, 'composite_uq': composite_uq,
            'version': version, 'engine': eng, 'collation': coll}


def font(name, size):
    path = find_font(name)
    return ImageFont.truetype(path, size)


def find_font(name):
    cands = [
        os.path.join(FONT_DIR_DEFAULT, name),
        os.path.join(r'C:/Windows/Fonts', name),
    ]
    for p in cands:
        if os.path.isfile(p):
            return p
    return name


def short_type(t):
    if t.lower().startswith('enum'):
        return 'enum'
    return t


def boxes(meta):
    out = {}
    for t, (x, y) in LUA.items():
        n = len(meta['cols'].get(t, []))
        out[t] = (x, y, x + CARD_W, y + HEAD_H + n * ROW_H + PAD_B)
    return out


def draw_badge(d, x, y, text, color, fnt):
    tw = d.textlength(text, font=fnt)
    w = int(tw + 16)
    d.rounded_rectangle((x - w, y - 13, x, y + 13), radius=5, fill=color)
    d.text((x - w / 2, y), text, font=fnt, fill='white', anchor='mm')
    return w


def draw_tables(d, meta, box, fhead, fr, fi, ftype, fbadge):
    for t in meta['names']:
        if t not in box:
            continue
        x0, y0, x1, y1 = box[t]
        d.rounded_rectangle((x0, y0, x1, y1), radius=14, fill='white', outline=COL['header'], width=3)
        d.rounded_rectangle((x0, y0, x1, y0 + HEAD_H), radius=14, fill=COL['header'])
        d.rectangle((x0, y0 + HEAD_H - 14, x1, y0 + HEAD_H), fill=COL['header'])
        d.text(((x0 + x1) / 2, y0 + HEAD_H / 2), t, font=fhead, fill='white', anchor='mm')
        for i, c in enumerate(meta['cols'][t]):
            ry = y0 + HEAD_H + i * ROW_H
            if i < len(meta['cols'][t]) - 1:
                d.line((x0 + 10, ry + ROW_H, x1 - 10, ry + ROW_H), fill=COL['line'], width=1)
            cy = ry + ROW_H / 2
            d.text((x0 + 22, cy), c['name'], font=fr, fill=COL['ink'], anchor='lm')
            tx = x1 - 18
            tt = short_type(c['type'])
            d.text((tx, cy), tt, font=ftype, fill=COL['muted'], anchor='rm')
            bx = tx - d.textlength(tt, font=ftype) - 12
            if c['name'] in meta['fks'].get(t, set()):
                bx -= draw_badge(d, bx, cy, 'FK', COL['fk'], fbadge) + 6
            if c['key'] == 'PRI':
                bx -= draw_badge(d, bx, cy, 'PK', COL['pk'], fbadge) + 6
            elif c['key'] == 'UNI' or c['name'] in meta['single_uq'].get(t, set()):
                bx -= draw_badge(d, bx, cy, 'UQ', COL['uq'], fbadge) + 6
    fnote = font('DejaVuSans-Oblique.ttf', 18)
    for t, idx, cs in meta['composite_uq']:
        if t in box:
            x0, y0, x1, y1 = box[t]
            note = 'UQ compuesta %s: (%s)' % (idx, ', '.join(cs))
            d.text((x0 + 6, y1 + 14), note, font=fnote, fill=COL['muted'], anchor='lm')


EDGES = [
    ('usuarios', 'rol_id', 'roles', 'id', (310, 336), (310, 470)),
    ('matriculas', 'usuario_codigo', 'usuarios', 'codigo', (750, 470), (560, 540)),
    ('matriculas', 'periodo_id', 'periodos', 'id', (1250, 260), (1440, 260)),
    ('matriculas', 'curso_codigo', 'cursos', 'codigo', (1250, 455), (1440, 700)),
    ('notas', 'usuario_codigo', 'usuarios', 'codigo', (750, 980), (560, 720)),
    ('asistencia', 'usuario_codigo', 'usuarios', 'codigo', (750, 1520), (560, 840)),
    ('pagos', 'usuario_codigo', 'usuarios', 'codigo', (190, 1420), (190, 868)),
    ('notas', 'curso_codigo', 'cursos', 'codigo', (1250, 1040), (1440, 820)),
    ('asistencia', 'curso_codigo', 'cursos', 'codigo', (1250, 1560), (1440, 940)),
    ('plan_estudios', 'programa_id', 'programas', 'id', (2380, 510), (2380, 378)),
    ('cursos', 'ciclo', 'plan_estudios', 'id', (1940, 760), (2130, 700)),
]

# Posiciones de etiquetas por arista: (1, N, nombre FK)
EDGE_LABELS = [
    ((322, 342, 'lm'), (322, 454, 'lm'), (322, 403, 'lm')),
    ((568, 524, 'lm'), (740, 456, 'rm'), (650, 486, 'mm')),
    ((1262, 246, 'lm'), (1428, 246, 'rm'), (1345, 288, 'mm')),
    ((1452, 688, 'lm'), (1262, 448, 'lm'), (1340, 560, 'mm')),
    ((572, 712, 'lm'), (738, 994, 'rm'), (655, 832, 'mm')),
    ((572, 832, 'lm'), (738, 1516, 'rm'), (650, 1140, 'mm')),
    ((202, 876, 'lm'), (202, 1400, 'lm'), (202, 1135, 'lm')),
    ((1452, 812, 'lm'), (1262, 1046, 'lm'), (1345, 908, 'mm')),
    ((1452, 932, 'lm'), (1262, 1566, 'lm'), (1345, 1228, 'mm')),
    ((2392, 386, 'lm'), (2392, 496, 'lm'), (2392, 446, 'lm')),
    ((2142, 692, 'lm'), (1952, 756, 'lm'), (2035, 712, 'mm')),
]


def draw_edges(d, meta, box, fi, fnum):
    fkl = [e for e in meta['fk_list']]
    actual = {(c[0], c[1], c[2], c[3]) for c in fkl}
    for (child, ccol, parent, pcol, cpt, ppt), labs in zip(EDGES, EDGE_LABELS):
        key = (child, ccol, parent, pcol)
        if key not in actual:
            continue
        d.line((cpt[0], cpt[1], ppt[0], ppt[1]), fill=COL['edge'], width=3)
        for p in (cpt, ppt):
            d.ellipse((p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7), fill=COL['dot'], outline='white', width=2)
        l1, ln, lf = labs
        d.text((l1[0], l1[1]), '1', font=fnum, fill=COL['dot'], anchor=l1[2])
        d.text((ln[0], ln[1]), 'N', font=fnum, fill=COL['dot'], anchor=ln[2])
        d.text((lf[0], lf[1]), ccol, font=fi, fill=COL['fklabel'], anchor=lf[2])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mysql', default=MYSQL_DEFAULT)
    ap.add_argument('--port', default='3307')
    ap.add_argument('--user', default='root')
    ap.add_argument('--db', default='upg_fis_academico')
    ap.add_argument('--out', default=OUT_DEFAULT)
    args = ap.parse_args()
    meta = load_meta(args.mysql, args.port, args.db, args.user)
    if set(meta['names']) != set(LUA):
        raise SystemExit('Las tablas de %s no coinciden con el diseno esperado: %s' % (args.db, meta['names']))
    print('Tablas: %d | FKs: %d | UQ compuestas: %d | %s' % (
        len(meta['names']), len(meta['fk_list']), len(meta['composite_uq']), meta['version']))

    img = Image.new('RGB', (W, H), COL['bg'])
    d = ImageDraw.Draw(img)
    box = boxes(meta)

    ft = font('DejaVuSans-Bold.ttf', 46)
    fsub = font('DejaVuSans.ttf', 24)
    ffoot = font('DejaVuSans.ttf', 22)
    fhead = font('DejaVuSans-Bold.ttf', 26)
    fr = font('DejaVuSans.ttf', 24)
    fi = font('DejaVuSans-Oblique.ttf', 21)
    ftype = font('DejaVuSans.ttf', 19)
    fbadge = font('DejaVuSans-Bold.ttf', 16)
    fnum = font('DejaVuSans-Bold.ttf', 24)
    fleg = font('DejaVuSans.ttf', 22)
    flegb = font('DejaVuSans-Bold.ttf', 26)

    d.text((W / 2, 62), 'Base de datos \u00ab%s\u00bb \u2014 Modelo entidad-relaci\u00f3n (%d tablas)' % (args.db, len(meta['names'])),
           font=ft, fill=COL['title'], anchor='mm')
    d.text((W / 2, 122), 'Ingenier\u00eda inversa desde MySQL/MariaDB %s \u00b7 information_schema \u00b7 motor %s \u00b7 %s' % (
        meta['version'].split('-')[0], meta['engine'], meta['collation']),
        font=fsub, fill=COL['muted'], anchor='mm')

    draw_edges(d, meta, box, fi, fnum)
    draw_tables(d, meta, box, fhead, fr, fi, ftype, fbadge)

    # Nota de entidades independientes
    d.text((2110, 872), 'Entidades independientes (sin clave for\u00e1nea)', font=fi, fill=COL['muted'], anchor='lm')

    # Leyenda
    lx0, ly0, lx1, ly1 = 2700, 180, 3185, 760
    d.rounded_rectangle((lx0, ly0, lx1, ly1), radius=14, fill=COL['legend_bg'], outline=COL['header'], width=2)
    d.text((lx0 + 26, ly0 + 42), 'Leyenda', font=flegb, fill=COL['title'], anchor='lm')
    y = ly0 + 96
    for badge, col, txt in [('PK', COL['pk'], 'Clave primaria'), ('FK', COL['fk'], 'Clave for\u00e1nea'), ('UQ', COL['uq'], 'Valor \u00fanico')]:
        bx = lx0 + 86
        tw = d.textlength(badge, font=fbadge)
        w = int(tw + 16)
        d.rounded_rectangle((bx - w / 2, y - 13, bx + w / 2, y + 13), radius=5, fill=col)
        d.text((bx, y), badge, font=fbadge, fill='white', anchor='mm')
        d.text((lx0 + 116, y), txt, font=fleg, fill=COL['ink'], anchor='lm')
        y += 44
    d.line((lx0 + 32, y, lx0 + 96, y), fill=COL['edge'], width=3)
    d.ellipse((lx0 + 25, y - 7, lx0 + 39, y + 7), fill=COL['dot'])
    d.ellipse((lx0 + 89, y - 7, lx0 + 103, y + 7), fill=COL['dot'])
    d.text((lx0 + 22, y - 18), '1', font=fnum, fill=COL['dot'], anchor='lm')
    d.text((lx0 + 98, y - 18), 'N', font=fnum, fill=COL['dot'], anchor='lm')
    d.text((lx0 + 116, y), 'Uno a muchos (1:N)', font=fleg, fill=COL['ink'], anchor='lm')
    y += 52
    det = [
        '%d tablas \u00b7 %d claves for\u00e1neas' % (len(meta['names']), len(meta['fk_list'])),
        '%d claves primarias (una por tabla)' % len(meta['names']),
        'Integridad referencial: RESTRICT',
        'Fuente: information_schema de MySQL',
        'Script: database/generar_er_mysql.py',
    ]
    for t in det:
        d.text((lx0 + 28, y), t, font=fleg if len(t) < 34 else font('DejaVuSans.ttf', 19), fill=COL['ink'] if t[0].isdigit() else COL['muted'], anchor='lm')
        y += 38

    # Pie
    d.text((W / 2, 2098),
           'Diagrama generado autom\u00e1ticamente desde la base de datos activa (information_schema.COLUMNS, STATISTICS, KEY_COLUMN_USAGE y REFERENTIAL_CONSTRAINTS). El detalle de atributos, tipos y reglas de negocio (RN-01 a RN-07) se presenta en las secciones 7 y 8 del documento.',
           font=ffoot, fill=COL['muted'], anchor='mm')

    img.save(args.out, 'PNG', optimize=True)
    print('OK ->', args.out, img.size)


if __name__ == '__main__':
    main()
