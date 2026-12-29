# Promotion landing pages

Every record in the **Promotions** collection is one landing page. Edit a record, save, refresh the site: no code, no deployment.

Open https://manage.wix.com/dashboard/7f793d65-03fd-425a-a784-58a0d3f114f0/database

The page address is `/#promo-` plus *Page address*, for example `/#promo-cupra-raval`.

## How it connects to the homepage banner

*Model key* makes the link. When a promotion is live, that model's slide on the homepage banner opens the landing page from **Discover**. The Launches & offers page and the offer cards do the same. *Book a test drive* on the banner still opens the full test-drive form. Slides without a promotion keep opening the model page.

- **New slide:** add *Banner artwork* (2000 × 750 px) to a promotion whose model has no slide yet.
- **Change a slide:** fill in *Banner artwork*, *Banner title* or *Banner line*. Empty fields keep what the slide has now. New artwork takes *Background colour* as its caption colour.
- **End date:** the page and the slide come down the day after.
- **Untick *Show on website*:** the page closes and the slide goes back to the model page.

## Add a promotion

1. Duplicate a record, or start a new one. Fill in Title, Brand, Short name, Model key and Page address.
2. Fill in Intro, Price text, Price conditions, Main photo, Background colour, Phone and Legal text. The *Main photo* runs off the right edge of the screen and fades into *Background colour*, so pick a dark colour from the photo itself. Use a photo at least 2200 px wide with no lettering on it, or it looks blurry on large screens. *Hero points* (up to four, about the car or the offer, never about the company) show as tags above the hero buttons and in the request form. If the car is cut off in the main photo, change *Photo focus*: 0 is the left edge of the photo, 100 the right.
3. For a model with several versions, tick *Show versions*. Names, photos, figures and prices come from Car Versions. Fill in *Package photo* as well to show one photo for every version; a car cut out on white works best. For one package at one price, leave it unticked and use *Package photo* and *Package figures*.
4. Tick *Show on website*.

*Story* photos fill the whole screen, and scrolling draws each new photo across the last one: use 1900 px or wider, with the subject in the upper half, because the text sits at the bottom. For smaller photos (900 px or wider), tick *Stories side by side*: the three stories become photo cards in one row, with the text underneath. *Photo strip* takes four to six more photos; give each one a description. *Photo fade* isn't used any more.

*Equipment photo* is the wide picture behind the equipment heading; an interior at 1600 px or wider works best. Each equipment line gets its icon from its own words, and anything after a comma or “with” becomes the smaller second line.

An empty section doesn't show. `{price}` in any text becomes the lowest price in Car Versions, so a price is only edited once. In lists, write one entry per line with parts separated by ` | `.

Only use *Availability message* when it is true, and leave prices and small print out of the main photo.

## Requests

The hero has two buttons, *Book a test drive* and *Get price and finance*, and a *We’ll help you choose* link for visitors who aren’t sure. Each opens the request form over the page, in two short steps. Nobody has to know the version: “I’m not sure yet” is the starting answer. The same request form also sits on the page, on the *Closing photo*, with every field in one step.

Requests go to **Unicars - Offer enquiries** in Wix Forms, and each one also creates or updates a contact. *Your message* says when someone wants price and finance options, wants help choosing, what matters most to them, or hasn’t picked a version. *Offer* holds the promotion, the chosen version and its price. *Page or vehicle* holds the full page address, including campaign tags such as `?utm_source=…`, which go before the `#`: `https://…/?utm_source=facebook#promo-cupra-raval`. A test-drive request needs a phone number; it is a request, not a confirmed appointment.

## For developers

- `dist/promo-core.mjs`: record → page data, form values and banner links (tested in `tests/promotions.test.mjs`).
- `dist/promo-page.mjs`, `dist/promo.css`: the page. `dist/promotions.js` loads the collection once and handles the route.
- Buttons are the site’s own (`button primary|secondary action-button`, `buttons.css`). Headings, text sizes and margins follow the site’s other pages. Never give a landing page its own.
- Trust points: the tags above the hero buttons come only from *Hero points*. *Why Unicars* replaces the four standard reasons. *Customer rating* and *Customer reviews* show only when filled in. Use only real, current reviews that the customer agreed to.
- The header and footer are the site’s global ones. Never replace, shorten or hide them on a landing page.
- `dist/home.js`: `uniConnectPromotions` links the banner; `campaignHref` picks landing page or model page.
- Events go to `window.dataLayer` when a tag manager is present: `promotion_book_click`, `promotion_version`, `promotion_form_step2`, `promotion_request`.
- `data-imports/promotions-2026-12-24.json` holds the collection's fields and first two records. The CMS is the source of truth.
