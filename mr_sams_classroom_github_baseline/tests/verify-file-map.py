from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text(encoding='utf-8')
assets=re.findall(r'<(?:link|script)\b[^>]*(?:href|src)="([^"]+)"',html)
for a in assets:
    assert (root/a).is_file(), f'Missing asset {a}'
registry=(root/'shared/skill-registry.js').read_text(encoding='utf-8')
paths=re.findall(r'(?:generator|student|checker|print):\s*\'([^\']+)\'',registry)
for p in paths:
    assert (root/p).is_file(), f'Missing registry file {p}'
assert len(paths)==40, f'Expected 40 registry owners, got {len(paths)}'
print(f'PASS {len(assets)} application assets, {len(paths)} skill owner references')
