"""Verify the curated support cells against checksum-pinned official PDFs.
Usage: python3 web/scripts/audit-maryland-support.py /path/to/downloaded/reports
The folder must contain public-universities.pdf and budget-volume2.pdf.
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path
root = Path(__file__).resolve().parents[1]
data = json.loads((root / 'src/data/maryland-higher-education-support.json').read_text())
folder = Path(sys.argv[1])
checked = 0
for key, filename in [('public-support', 'public-universities.pdf'), ('sellinger', 'budget-volume2.pdf')]:
    source = data['sources'][key]
    path = folder / filename
    assert hashlib.sha256(path.read_bytes()).hexdigest() == source['sha256'], f'{key}: PDF checksum changed'
    text = subprocess.check_output(['pdftotext', '-layout', str(path), '-'], text=True)
    page = ' '.join(text.split('\f')[source['page'] - 1].split())
    for row in (r for r in data['institutions'] if r['series'] == key):
        name = 'St. Mary’s College' if row['id'] == 'st-marys' else row['name']
        number = r'\$?([\d,]+)'
        match = re.search(re.escape(name) + r'\s+' + r'\s+'.join([number]*6), page)
        assert match, f'{key}: source row missing: {name}'
        cells = [int(cell.replace(',', '')) for cell in match.groups()]
        amounts = [n*1000 for n in cells] if key == 'public-support' else cells[1::2]
        assert list(row['amounts'].values()) == amounts, (name, amounts, row['amounts'])
        checked += len(amounts)
    title = 'Total Funding for Public Four-Year Institutions' if key == 'public-support' else 'Total'
    match = re.search(re.escape(title) + r'\s+' + r'\s+'.join([number]*6), page)
    assert match, f'{key}: total missing'
    totals = [int(cell.replace(',', '')) for cell in match.groups()]
    expected = [n*1000 for n in totals] if key == 'public-support' else totals[1::2]
    assert list(source['totals'].values()) == expected, (key, expected)
    checked += len(expected)
print(f'PASS: {checked} institution/subtotal cells match the checksum-pinned official PDF tables.')
