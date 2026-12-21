# Client feedback round — December 2026

Source: the client's “Website Feedback Document” (homepage, menu and Unicars section). Every point below is implemented in `dist/`; styles for this round live in `dist/refresh.css`, company pages and news in `dist/discover.js`.

## Homepage
| # | Feedback | Implementation |
|---|---|---|
| 1 | Slider of current campaigns first, with “Discover” and “Book a test drive” per campaign | `heroSlider()` in `home.js`: 16 current campaign banners (launches first). Each slide has Discover (model page) and Book a test drive (test-drive form with the model pre-selected). The caption under each banner takes its colour from that artwork (`tone` in `uniHeroCampaigns`) and lists every model by name, with a line showing the time left. Arrows, swipe and keyboard; no pause button: autoplay waits on hover and stops once a visitor picks a campaign; respects reduced motion. Smart Search moved below the slider and logos as its own section. Homepage B keeps its own hero. |
| 2 | Update Škoda logo, add VW Commercial Vehicles, CUPRA with name | New `skoda-wordmark.svg`, `cupra-wordmark.svg`, `volkswagen-commercial.svg` in the brand row (VWCV links to Commercial vehicles). |
| 3 | Rename “Offers worth exploring” to include launches | “New arrivals & latest offers.” with New launch / Offer tags; the Offers page is now “Launches & offers” with all 16 campaigns and type/brand filters. |
| 4 | Clearer electrification title, image and CTAs | “Go electric. Charge with confidence.”, home-charging photo, CTAs “Explore electric cars” and “Find a charger”, plus three guide links. |
| 5 | Clearer service title/description with USPs; recall note | “Expert care. Genuine parts.” with highly trained teams, genuine parts and 5-year warranty; recall-campaign note linking to Recalls. |
| 6 | News/stories section at the bottom | “The latest from Unicars.” teaser and a full News & stories page. |
| 7 | Footer | Book a test drive (Explore vehicles), Book a service (Support), “Unicars” column with CSR and Contact us, wording aligned with the menu, social links, inline newsletter email + marketing-consent (live Wix newsletter form). |
| 8 | Brand websites; Lamborghini in after-sales | Official brand websites row in the footer; after-sales brand row includes Lamborghini as official service & parts partner. |

## Menu
| Feedback | Implementation |
|---|---|
| Add “Offers” and “Discover Unicars” | Offers (direct link) and Discover Unicars (dropdown) on desktop and mobile. |
| More visible menu CTAs | Solid white pill with blue arrow disc on every menu photo panel (desktop and mobile). |
| Visit us: locations, phones and hours instead of test drive | Visit us dropdown lists each city with direct sales/service numbers and opening hours; the Visit us page leads with Find a location, head-office call and hours; location cards show hours instead of a test-drive button. |

## Unicars section
New pages: About, Vision & values, Quality management, Sustainability, Corporate responsibility, Women & Sport, News & stories, Careers (routes `#about`, `#vision`, `#quality`, `#sustainability`, `#csr`, `#women-sport`, `#news`, `#careers`).

## Open items for the client
- Which other footer “words requiring updates” they meant (we corrected “UniCars” → “Unicars” site-wide and aligned link names with the menu).
- A CUPRA Raval charging photo for the electric section (a home-charging photo is used until supplied).
- Official Volkswagen Commercial Vehicles logo artwork (a faithful lock-up is used meanwhile).
- Confirm the opening hours shown are the current (winter) hours.
