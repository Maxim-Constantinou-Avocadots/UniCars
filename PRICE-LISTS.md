# Price list page

`#prices` is a document-focused page in the shared site frame. `#cars` and brand collections retain the existing model-library experience. All navigation/footer price-list destinations already use `#prices`.

The source is the **active, uncommented** content of https://www.unicars.com/en/pricelists.php, checked on 4 December 2026: 67 model entries and 66 unique PDFs. Enyaq RS and Enyaq Coupé RS share one PDF while retaining their separate model rows and starting prices. The page includes Audi A6 allroad and Škoda Epiq, which are absent from the older model-library snapshot.

`dist/data/pricelists.json` is the page data; `dist/data/source/pricelists-en.json` records each source entry and PDF checksum. All 66 current original PDFs were downloaded and checked. 62 are byte-for-byte identical to already mapped documents. The other four (A6 allroad, CUPRA Leon, Epiq, Tayron) are preserved separately under `documents/pricelists-2026-12-04/` and mapped to Wix Media. Two new original vehicle images are also mapped. The 62 reused PDFs were reimported with the correct application/pdf content type so browsers can display them instead of treating them as generic binary downloads. Never overwrite the older snapshot documents silently: their original dated extraction evidence remains in the model catalogue.

The current CUPRA Leon PDF starts at €32,400; the older model-library snapshot has a historical €31,900 baseline. This page uses the current PDF price. Its rows open the current PDF directly; they do not pass visitors to a historical model-price page. A6 allroad starts at €88,900 and Epiq at €27,900. Kodiaq RS retains the original future-date warning. Dates and starting prices come from the documents; this page does not imply live stock.

Filters intersect brand, vehicle type, budget and accent/punctuation-insensitive search. Sorting preserves source order or uses model name/starting price. All 67 rows are available without pagination, and counts derive from the same data. The mobile view retains all filters, uses a horizontally scrollable brand selector and stacks each document row. PDF buttons keep the existing corner-radius and boxed-icon system and announce that a new tab opens.

Verification: `node --test tests/*.test.mjs` checks coverage, exact original PDF hashes, filters, sorting, all row links and source warnings, editable searches, resets, and route preservation. `python3 scripts/build-wix.py` maps original media and versions the frontend module graph. No form transport or eHub catalogue changes are included.

Visual inspection could not run in this workspace: the installed Chromium wrapper points to a missing executable. Do not treat the automated rendering harness as a screenshot review. Review the published Wix preview for visual sign-off.
