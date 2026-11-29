"""Read-only synthetic local map with published Maryland support tables."""
import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect
from node_directory_fixture import install_node_directory_fixture
base = os.environ.get('PLAYWRIGHT_BASE_URL', 'https://localhost:19458')
assert urlparse(base).hostname in ['localhost', '127.0.0.1', '::1']
out = Path(__file__).resolve().parents[2] / 'artifacts/layout-review/maryland-support'
out.mkdir(parents=True, exist_ok=True)
nodes = [
    {'id': 'research-state-maryland', 'name': 'State of Maryland', 'slug': None, 'category': 'state-government', 'recordCount': 1, 'disbursedUsd': 500000, 'receivedUsd': 0, 'financialAmount': 500000},
    {'id': 'source-label:maryland_comptroller:agency:b3b45eb3a2b8deba3b26f86a113ec773', 'name': 'University of Maryland Baltimore', 'slug': None, 'category': 'university', 'recordCount': 1, 'receivedUsd': 500000, 'disbursedUsd': 0, 'financialAmount': 500000},
]
meta = {'version': 'support-fixture', 'generatedAt': '2026-11-28', 'fiscalYears': [2025, 2024]}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    context = browser.new_context(ignore_https_errors=True, viewport={'width': 1440, 'height': 1100}, reduced_motion='reduce')
    context.route('**/*', lambda r: r.continue_() if urlparse(r.request.url).hostname == 'localhost' and r.request.method in ['GET', 'HEAD', 'OPTIONS'] else r.abort())
    context.route('**/api/org/api/network/evidence-groups/public?*', lambda r: r.fulfill(json={'group': None}))
    context.route('**/api/ecosystem/nonprofits?*', lambda r: r.fulfill(json={**meta, 'records': [], 'total': 0, 'nextOffset': None}))
    def graph(r):
        q = parse_qs(urlparse(r.request.url).query)
        r.fulfill(json={**meta, 'fy': q.get('fy',['2025'])[0], 'anchor': q['org'][0], 'organizations': nodes, 'relationships': [{'id': 'fixture-link', 'source': nodes[0]['id'], 'target': nodes[1]['id'], 'recordCount': 1, 'kinds': ['transfer']}], 'total': 1, 'incoming': 0, 'outgoing': 1, 'offset': 0, 'nextOffset': None})
    def evidence(r):
        q = parse_qs(urlparse(r.request.url).query)
        node = next(n for n in nodes if n['id'] == q['org'][0])
        r.fulfill(json={**meta, 'organization': node, 'members': [node], 'parents': [], 'children': [], 'groups': [], 'records': [], 'total': 0, 'offset': 0, 'nextOffset': None, 'financialTotals': {'currencies': [{'currency': 'USD', 'received': node['receivedUsd'], 'disbursed': node['disbursedUsd']}], 'missingAmounts': 0}})
    context.route('**/api/ecosystem/organization-map?*', graph)
    context.route('**/api/ecosystem/organization-evidence?*', evidence)
    context.route('**/api/ecosystem/organization-group?*', evidence)
    install_node_directory_fixture(context, nodes)
    page = context.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '/ecosystem/organizations/research-state-maryland?fy=2025', wait_until='domcontentloaded')
    support = page.locator('.organization-evidence > .maryland-funding')
    def ready():
        page.wait_for_function('()=>{const c=document.querySelector(".organization-ecomap canvas");return c?.dataset.ready&&!c.dataset.layoutPending&&!c.dataset.transitioning}')
    ready()
    expect(support.get_by_text('$2,552,902,000', exact=True)).to_be_visible()
    expect(support.locator('[data-support-institution=umb]')).to_contain_text('$377,623,000')
    expect(support.locator('[data-support-institution=college-park]')).to_contain_text('$861,663,000')
    private = support.locator('[data-support-series=sellinger]')
    private.get_by_text('By institution (13)', exact=True).click()
    expect(private.locator('[data-support-institution=sellinger-johns-hopkins-university]')).to_contain_text('$19,735,989')
    expect(private.get_by_role('link', name='Maryland Department of Budget and Management · Source table')).to_have_attribute('href', 'https://dbm.maryland.gov/budget/Documents/operbudget/2027/proposed/FY2027-Volume2.pdf#page=288')
    for width in [1440, 390]:
        page.set_viewport_size({'width': width, 'height': 1100})
        for theme in ['light', 'dark']:
            page.evaluate('(theme)=>{document.documentElement.dataset.theme=theme;document.activeElement?.blur()}', theme)
            support.screenshot(path=str(out / f'totals-{width}-{theme}.png'))
            assert support.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.set_viewport_size({'width': 1440, 'height': 1100})
    # This report's FY2026 exists even though it isn't in the mock cash snapshot.
    page.get_by_label('Fiscal year', exact=True).select_option('2026')
    expect(support.locator('[data-support-institution=umb]')).to_contain_text('$363,091,000')
    expect(support.get_by_text('Adjusted working budget', exact=True)).to_be_visible()
    expect(private.get_by_text('Estimated', exact=True)).to_be_visible()
    page.get_by_label('Fiscal year', exact=True).select_option('all')
    expect(support.get_by_text('Latest reported actuals · FY2025', exact=True)).to_be_visible()
    expect(support.locator('[data-support-institution=umb]')).to_contain_text('$377,623,000')
    page.get_by_label('Fiscal year', exact=True).select_option('unassigned')
    expect(support.get_by_text('State operating support: total unavailable', exact=False)).to_be_visible()
    expect(support.locator('.maryland-funding-amount')).to_have_count(0)
    page.get_by_label('Fiscal year', exact=True).select_option('2025'); ready()
    # An institution report link opens that node, with FY preserved.
    support.locator('[data-support-institution=umb] a').click()
    expect(support.get_by_text('$377,623,000', exact=True)).to_be_visible()
    expect(support.locator('[data-support-institution]')).to_have_count(1)
    assert 'fy=2025' in page.url
    ready()
    # Both fullscreen inspectors include support, while cash remains cash.
    panel = page.locator('.organization-ecomap')
    for mode in ['2d', '3d']:
        panel.get_by_label('Map mode', exact=True).select_option(mode); ready()
        panel.get_by_role('button', name='Fullscreen', exact=True).click(); ready()
        inspector = page.get_by_role('complementary', name='Node inspector')
        expect(inspector.locator('.maryland-funding').get_by_text('$377,623,000', exact=True)).to_be_visible()
        expect(inspector.get_by_text('$500,000.00', exact=True).first).to_be_attached()
        inspector.screenshot(path=str(out / f'inspector-{mode}.png'))
        page.keyboard.press('Escape')
        expect(panel).not_to_have_class(__import__('re').compile(r'.*eco-fullscreen.*'))
    assert not errors, errors
    browser.close()
print('PASS: sourced institution and program totals; FY/year availability; no all-year sum; missing not zero; navigation; 2D/3D fullscreen inspector; unchanged cash; desktop/mobile light/dark.')
