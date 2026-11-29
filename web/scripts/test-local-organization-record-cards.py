"""Read-only local evidence-card fixtures, including the full-width evidence list."""
import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect
from node_directory_fixture import install_node_directory_fixture

base = os.environ.get('PLAYWRIGHT_BASE_URL', 'https://localhost:19458')
assert urlparse(base).hostname in ['localhost', '127.0.0.1', '::1']
out = Path(__file__).resolve().parents[2] / 'artifacts/layout-review/organization-record-cards'
out.mkdir(parents=True, exist_ok=True)
org = {'id': 'record-card-university', 'name': 'Community University', 'slug': None, 'category': 'education', 'recordCount': 4}
meta = {'version': 'record-card-fixture', 'generatedAt': '2026-11-25', 'fiscalYears': [2025]}
common = {'kind': 'transfer', 'currency': 'USD', 'date': '2025-06-15', 'financialMeasure': 'reported_disbursement', 'sourceSystem': 'maryland_comptroller', 'sourceDataset': 'mdview'}
records = [
    {**common, 'id': 'payment-in', 'source': 'agency', 'target': org['id'], 'sourceLabel': 'State agency', 'targetLabel': org['name'], 'amount': 1250000, 'description': 'Laboratory equipment and installation', 'sourceUrl': 'https://example.gov/payments/123'},
    {**common, 'id': 'payment-out', 'source': org['id'], 'target': 'supplier', 'sourceLabel': org['name'], 'targetLabel': 'Equipment supplier', 'amount': 480000, 'description': 'Research laboratory equipment maintenance', 'sourceUrl': 'https://example.gov/payments/124'},
    {**common, 'id': 'md-bpw:approval', 'source': 'agency', 'target': org['id'], 'sourceLabel': 'State agency', 'targetLabel': org['name'], 'amount': 900000, 'kind': 'approval', 'financialMeasure': 'reported_approval', 'sourceDataset': 'bpw', 'description': 'Approval of a community research facility grant', 'sourceUrl': 'https://example.gov/bpw/agenda.pdf#page=23', 'notes': 'Approval authorizes the grant; no payment is established by this record.'},
    {**common, 'id': 'missing-source', 'source': 'agency', 'target': org['id'], 'sourceLabel': 'State agency', 'targetLabel': org['name'], 'amount': None},
]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox'])
    context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 1100}, reduced_motion='reduce')
    context.route('**/*', lambda r: r.continue_() if urlparse(r.request.url).hostname == 'localhost' and r.request.method in ['GET', 'HEAD', 'OPTIONS'] else r.abort())
    context.route('**/api/org/api/network/evidence-groups/public?*', lambda r: r.fulfill(json={'group': None}))
    context.route('**/api/ecosystem/organization-group?*', lambda r: r.fulfill(json={**meta, 'organization': org, 'members': [org]}))
    context.route('**/api/ecosystem/organization-map?*', lambda r: r.fulfill(json={**meta, 'anchor': org['id'], 'organizations': [org], 'relationships': [], 'total': 0, 'incoming': 0, 'outgoing': 0, 'offset': 0, 'nextOffset': None}))
    def evidence(route):
        params = parse_qs(urlparse(route.request.url).query)
        selected = [r for r in records if not params.get('kind') or r['kind'] == params['kind'][0]]
        route.fulfill(json={**meta, 'organization': org, 'parents': [], 'children': [], 'financialMembers': [org['id']], 'groups': [{'kind': 'transfer', 'count': 3}, {'kind': 'approval', 'count': 1}], 'records': selected[:int(params.get('limit', ['25'])[0])], 'total': len(selected), 'offset': 0, 'nextOffset': None})
    context.route('**/api/ecosystem/organization-evidence?*', evidence)
    install_node_directory_fixture(context, [org])
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/ecosystem/organizations/' + org['id'] + '?fy=2025', wait_until='domcontentloaded')
    page.get_by_role('button', name='View Community University evidence (4)', exact=True).click()
    evidence_list = page.locator('.organization-evidence-list')
    cards = evidence_list.locator('.organization-record-card')
    expect(cards).to_have_count(4)
    expect(cards.nth(0)).to_have_attribute('data-direction', 'received')
    expect(cards.nth(1)).to_have_attribute('data-direction', 'disbursed')
    expect(cards.nth(2)).to_have_attribute('data-payment', 'false')
    expect(cards.nth(3).get_by_text('Original source link unavailable', exact=True)).to_be_visible()
    expect(cards.nth(3).get_by_text('Amount unavailable', exact=True)).to_be_visible()
    expect(cards.nth(3).get_by_text('No purpose description supplied by the source.', exact=True)).to_be_visible()
    expect(cards.nth(2).get_by_role('link', name='View original source')).to_have_attribute('href', 'https://example.gov/bpw/agenda.pdf#page=23')
    cards.nth(2).get_by_text('Record details', exact=True).click()
    expect(cards.nth(2).get_by_text('Approval authorizes the grant; no payment is established by this record.', exact=True)).to_be_visible()
    expect(cards.nth(2).locator('code')).to_have_text('md-bpw:approval')
    for width in [1440, 390]:
        page.set_viewport_size({'width': width, 'height': 1100})
        for theme in ['light', 'dark']:
            page.evaluate('(theme)=>document.documentElement.dataset.theme=theme', theme)
            evidence_list.screenshot(path=str(out / f'records-{width}-{theme}.png'))
            assert evidence_list.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator('.organization-evidence-records select').select_option('approval')
    expect(cards).to_have_count(1)
    expect(cards.get_by_text('BPW approval', exact=True)).to_be_visible()
    expect(cards.get_by_text('Not a payment', exact=True)).to_be_visible()
    page.locator('.organization-evidence-records select').select_option('')
    expect(cards).to_have_count(4)
    assert not errors, errors
    browser.close()
print('PASS: received/disbursed cards, BPW non-payment badges, original source anchors, descriptions, missing data, audit details, evidence filtering, light/dark desktop/mobile, no overflow or browser errors.')
