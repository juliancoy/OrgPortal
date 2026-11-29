# Maryland university support totals

`web/src/data/maryland-higher-education-support.json` is a transcription of two
official Maryland report tables. It is a separate annual-report dataset, not a
set of synthetic transactions in the master payment ledger. Each series retains
the source PDF URL, page, SHA-256, review date, units, fiscal year, status and
reported subtotal. The UI links directly to the source table.

- DLS FY2027 Higher Education Overview, Exhibit 1, PDF page 6: FY2022–2025
  actual state support and FY2026 working/FY2027 allowance for 16 public
  institutions and system programs. Published thousands are converted to USD.
- DBM FY2027 Budget Volume 2, printed page 287 / PDF page 288: FY2025 actual,
  FY2026 estimated and FY2027 allowance under the Sellinger program for 13
  independent institutions. Published dollar amounts are preserved.

These scopes are not a comprehensive total of every Maryland funding stream.
Capital support, contracts and student aid need separate source reconciliation.
The public table separately reports other higher education funding, including
agricultural extension and experimental station programs; it is not allocated to
individual institutions in these rows. Sellinger is a program subtotal, not a
private university's total state funding. Do not add either series to MD-VIEW
payments, BPW approvals, annual revenue or awards: their coverage can overlap.
Keep official subtotals rather than replacing them with sums of rounded cells.

`organizationIds` are explicit report cross-references reviewed against the
production snapshot recorded in `identitySnapshot`. Only exact institution
names and specifically reviewed campus variants are included. Hospitals,
foundations, unspecified “University of Maryland”, and USM as a system are not
matched to campus or system-office figures. These display cross-references do
not create or merge directory identities. Edit the JSON to correct a reference;
active shared groups inherit only the references of their current members.
Three report entries currently have no reviewed directory reference; the state
table still shows their totals without inventing a link.

The state page lists all report institutions regardless of map depth. Individual
pages and fullscreen inspectors show matching reports. The fiscal-year selector
includes report years. “All years” displays the latest actual FY2025 explicitly,
never an actual-plus-budget sum. An unavailable year displays unavailable,
never zero. The existing cash amounts, map colors and transaction records keep
their cash meaning.

For updates, download the official PDFs and verify their SHA-256. Review the
table visually and compare every value, unit, fiscal-year heading and status.
Update this dataset and latest-actual selection together when a newer actual
year becomes available. Run the focused Maryland support tests and local browser
fixture; log commands and tested content hashes in `TEST_LOG.jsonl`.
