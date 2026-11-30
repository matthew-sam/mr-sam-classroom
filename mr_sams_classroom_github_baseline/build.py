#!/usr/bin/env python3
"""Bundle source index.html and its ordered local CSS / JS into standalone files.

Run from project folder: python build.py
Edit the source files, not dist/ output. The Google Sites embed is one HTML document.
"""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"

def build():
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    # Read files in the exact order they appear in index.html.
    css_paths = re.findall(r'<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>', html)
    js_paths = re.findall(r'<script\s+src="([^"]+)"\s*>\s*</script>', html)
    assert css_paths and js_paths, 'Missing linked styles or scripts in index.html'
    for asset in css_paths + js_paths:
        if not (ROOT / asset).is_file():
            raise FileNotFoundError(f'Missing source file: {asset}')
    styles = '\n'.join((ROOT / path).read_text(encoding='utf-8') for path in css_paths)
    scripts = '\n'.join((ROOT / path).read_text(encoding='utf-8') for path in js_paths)
    html = re.sub(r'<link\b(?=[^>]*\brel="stylesheet")[^>]*>', '', html)
    html = re.sub(r'<script\s+src="[^"]+"\s*>\s*</script>', '', html)
    html = html.replace('</head>', '<style>\n'+styles+'\n</style>\n</head>', 1)
    html = html.replace('</body>', '<script>\n'+scripts+'\n</script>\n</body>', 1)
    teacher = html
    # Build student-only version without altering math, settings, or questions.
    pattern = r"teacher\s*=\s*qs\.has\('teacher'\)\s*\|\|\s*\(location\.protocol\s*===\s*'file:'\s*&&\s*!qs\.has\('student'\)\s*&&\s*!code\)\s*;"
    student, count = re.subn(pattern, 'teacher = false;', teacher, count=1)
    assert count == 1, 'Review student mode initializer before building'
    OUT.mkdir(exist_ok=True)
    (OUT / 'mr_sams_classroom_v15_teacher.html').write_text(teacher, encoding='utf-8')
    (OUT / 'mr_sams_classroom_v15_student_preview.html').write_text(student, encoding='utf-8')
    (OUT / 'mr_sams_classroom_v15_sites_embed.txt').write_text(student, encoding='utf-8')
    print('Built teacher HTML, student preview and Google Sites embed in dist/')

if __name__ == '__main__':
    build()
