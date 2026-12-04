# Unicars Care Plan

`#care` now renders a native Care Plan page within the shared navigation/footer. It replaces the generic support placeholder without changing the other support routes.

Source: https://www.unicars.com/gr/unicars-care-plan/, checked 4 December 2026. `dist/data/care-plan.json` records the published €179 starting offer, labour/parts inclusions, two-year maintenance-work warranty, 20% extra-maintenance-parts discount, service groups and Care Plan call-centre number (+357 22 880 090). All prices, eligibility, scope and terms require confirmation for the particular vehicle. No fixed prices are invented for the individual mileage tiers. The original source campaign image is preserved byte-for-byte, mapped to Wix Media, and framed to its workshop photograph using CSS.

The 15K/30K/60K/brake package selector is native, supports arrow keys and Home/End, and preserves model/engine qualifiers from the source. FAQs and all primary content are native. Selection is informational: the service team confirms the appropriate package using history and mileage.

## Live registration checker

The source resolves one registration at a time through its same-origin `lookup.php`. A read-only invalid-format probe returned HTTP 400 without `Access-Control-Allow-Origin` for the Wix origin, so the Wix frontend cannot call it directly. The original page has no framing prohibition in its response headers and no frame-busting script.

The working original checker opens inside an accessible, focus-managed dialog, anchored to its search form. It runs in its original origin and retains its live package lookup, Greek/English choices, actual eligible prices and existing Zoho appointment flow. A permanent external "Open full checker" action provides a full-page alternative. The iframe is loaded only on user action and unloaded on close, Escape or route change. No registrations, VINs or lookup results are copied into Wix, sent to third-party proxies, logged by this implementation, or persisted in browser storage.

This is an embedded live tool, not a native Wix lookup or migrated vehicle database. A future native checker requires the original server to allow the exact Wix origin or an approved server-side integration. Do not silently substitute sample results or infer eligibility from the published overview packages.

## Wix service enquiries

Native service-request buttons open the existing live Wix support form using the shared `openRequest('service', ...)` flow. A deliberately selected package is passed into the enquiry message; a visitor who has not selected a package gets a general Care Plan enquiry. No vehicle, price or appointment is pre-confirmed. These Wix submissions are separate from the existing appointment form inside the official checker.

Tests cover source offer facts, context handoff, keyboard package selection, text escaping, lazy checker loading, cleanup/focus restoration and route integration. Full browser visual/iframe verification is unavailable in this workspace because the Chromium wrapper points to a missing executable; review the published preview on desktop and mobile before visual sign-off.
