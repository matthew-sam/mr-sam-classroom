"""Compare generated V15 HTML with a V14 ZIP, allowing only documented metadata edits.

Usage: python tests/compare-v14.py /path/to/mr_sams_classroom_v14_complete.zip
"""
from pathlib import Path
import sys, zipfile, difflib
root=Path(__file__).resolve().parent.parent
if len(sys.argv)!=2:
    print('Usage: python tests/compare-v14.py /path/to/mr_sams_classroom_v14_complete.zip')
    sys.exit(2)
allowed_lines=('<!-- V14 teacher and student page.', '<!-- WARM-UP PICKER: The options map to the VOCAB_BANKS', '* FILE: core/skill-registry.js', "    extend: Object.freeze", "    outputs: Object.freeze", "    graph: Object.freeze", "    plotPairs: Object.freeze", "    slopeTable: Object.freeze", "    slopePoints: Object.freeze", "    slopeGraph: Object.freeze", "    connectTable: Object.freeze", "    connectGraph: Object.freeze", "    connectEquation: Object.freeze")
with zipfile.ZipFile(sys.argv[1]) as z:
    for suffix in ['teacher.html','student_preview.html','sites_embed.txt']:
        old=z.read(f'mr_sams_classroom_v14/dist/mr_sams_classroom_v14_{suffix}').decode('utf-8').splitlines()
        new=(root/f'dist/mr_sams_classroom_v15_{suffix}').read_text(encoding='utf-8').splitlines()
        mismatches=[]
        if len(old)!=len(new): raise AssertionError(f'{suffix}: line count changed {len(old)} vs {len(new)}')
        for i,(a,b) in enumerate(zip(old,new),start=1):
            if a != b and not (a.startswith(allowed_lines) or a.lstrip().startswith(tuple(x.lstrip() for x in allowed_lines))):
                mismatches.append((i,a,b))
        assert not mismatches, f'{suffix}: unexpected source changes at lines {[x[0] for x in mismatches[:10]]}'
        print(f'{suffix}: PASS, only registry paths and HTML comments differ')
