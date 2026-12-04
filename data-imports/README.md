# eHub supplied catalogue

`ehub-catalogue.csv` is the original client-supplied export received on 4 December 2026: 54 cars, 97 image rows. Reconcile it with `python3 scripts/import-ehub-csv.py`.

This import matches existing listings by handle, preserves their fully extracted description/specification/equipment data, orders each gallery by Image Position, applies CSV prices and references, and copies supplied metafields. It refreshes eHub, Smart Search and the downloadable combined CSV together. Existing website/API evidence keeps its original November verification dates; `imported` identifies this separate CSV reconciliation. The report in `dist/data/ehub-import.json` records the source checksum and counts.

The export's prices, handles, description HTML and image URLs already match the 54 existing eHub cars. Importing it must not duplicate those cars or claim a fresh website inventory check. Inventory tracking is blank and quantities are zero throughout the export, so the cars remain listed with availability requiring confirmation.

The importer stops before writing if a new handle, changed HTML description or unmapped image needs extraction/media work. Process those details and original photos first. Never silently omit unsupported cars or infer specifications from a legacy handle: some existing handles differ from their actual source titles.
