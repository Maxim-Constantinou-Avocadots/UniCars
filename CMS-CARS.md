# Cars in the Wix CMS

Every car page, listing, count and starting price on the site is read from the Wix CMS when a visitor opens the page. Edit a record, save, refresh the site: no code, no deployment.

Open https://manage.wix.com/dashboard/7f793d65-03fd-425a-a784-58a0d3f114f0/database

| Collection | What it holds | Product page |
| --- | --- | --- |
| **Car Pages** | One record per model from the price-list page | Product Page A (`#range-<model key>`) |
| **Car Versions** | One record per version and price. Linked to its car by *Model key* | Product Page A, version selector |
| **e-Hub Cars** | One record per individual e-Hub car | Product Page B (`#ehub-car-<handle>`) |

A car's collection decides its product page. The rule lives in `dist/product-pages.js`. Product Page B is the shorter page for one individual car; its layout is `dist/ehub-page.mjs`.

## Everyday edits

- **Change anything:** edit the field and save.
- **Hide a car:** untick *Show on website*. **Remove it for good:** delete the record.
- **Photos and PDFs:** click the field and pick from, or upload to, the Media Manager. In *Gallery*, each photo's Title is the tab (Exterior, Interior or Detail) and its Description is the caption.
- **Hero photo:** shown in an almost square card beside the car's name, so keep the whole car away from the edges. Wide photos (about 1920 × 826 px) with the car on the right still work: the page moves to that side by itself. Set *Image fit* to `cover` for photos with a background, or to `contain` for a car cut out on white. Gallery photos fit themselves: scenes fill the frame and cut-outs are shown whole. The listing cards show the first three gallery photos, so start with the whole car.
- **Hero equipment:** the page picks up to three items from *Included* that are short enough for a label (44 characters or fewer), and leaves charging cables until last. Put the three you want first and keep them short.
- **Hero price note:** the "i" beside the price opens the *Price note* text.
- **Hero warranty:** taken from *Warranty*: the battery line for electric cars, the vehicle line for all others.
- **Driving & Costs, petrol, diesel and hybrid cars:** the bars compare every engine in the car. Their figures come from each version's *Summary* in Car Versions, so keep these wordings: `5.1–5.6 L/100 km`, `0–100 km/h in 8.1 seconds`, `117–128 g/km`, `250 Nm`. For plug-in hybrids add `Electric range is 110–118 km` and `With the battery depleted, fuel use is 5.4 L/100 km`. A figure that is missing shows as *Not listed*. A car with one engine is compared with other models of its brand. Electric cars show *Charging options* here instead.
- **Our brands page:** the model counts, starting prices and photos update by themselves. Each brand shows one car's *Hero photo*: ID.7 for Volkswagen, e-tron GT for Audi, Enyaq RS for Škoda, Raval for CUPRA and Leon for SEAT. Change that car's photo and the brand page follows. If the car is hidden, another car from the brand takes its place.
- **Equipment comparison:** one row per line, `Feature | value | value`. Give one value per *Trim name*, in the order the trims first appear in Car Versions. Versions that share a trim name share a column. Write `Standard`, `Optional` or `Not available` and the page shows a tick, an *Optional* label or a dash; anything else appears as you typed it. The page sorts the rows into groups such as *Performance*, *Exterior* and *Options and packages* by their wording.
- **New price list:** upload the PDF to *Price list PDF*, then update the prices in Car Versions and the dates in *Price note* and *FAQs*. The listing cards read the date from *Price note*, so start it with the month, for example `December 2026 Unicars prices…`.
- **Empty field:** the page uses a general text in its place, so a new car can start with just the basics.

## Compare models

Every model card has a **Compare** box. Visitors pick up to three cars, or versions of the same car, and see them side by side on `#compare`. The page builds itself from the CMS, so there is nothing extra to fill in:

- **Price, power, engine and gearbox:** the fields of the version in Car Versions.
- **Range, fuel use, 0–100 km/h, torque, CO₂ and charging:** the version's *Summary*, with the wordings listed above. For electric cars also use `Up to 574 km of WLTP range`, `DC charging peaks at 165 kW` and `15.4–17.6 kWh/100 km`. If a figure is not in *Summary*, the page looks in *Equipment comparison*.
- **Highlights and wheels:** *Equipment summary* and *Wheels* of the version.
- **Equipment rows:** *Equipment comparison* for the trim, then *Equipment summary* and *Included*.
- **Warranty:** *Warranty* of the car.

A missing fact shows as *Not listed*. A row is left out when fewer than two of the cars have the fact. Labels such as *Quickest* appear only when every car has the figure. Fuel use is not ranked between plug-in hybrids and other cars. Hidden cars leave the comparison by themselves. eHub cars keep their own comparison.

## Add a car to Product Page A

1. Car Pages: fill in Title, Brand, Model, Model key (for example `audi-a6-allroad`, unique, no spaces), Body style, Hero photo, Price list PDF, and tick *Show on website*.
2. Car Versions: add at least one record with the same Model key, a Version name and a Price, and tick *Show on website*. A car with no priced version stays hidden.

## Add an e-Hub car

Fill in Title, Brand, Model, Version, Offer price, Photo and Web address name, set Status to `active` and tick *Show on website*.

The page builds itself from the record and leaves out whatever is empty:

- **Photo** and **Second photo:** visitors switch between them in the hero. Square photos are cropped from the top.
- **Offer price** and **Reference price:** the saving is worked out from the two. Without a reference price no saving is shown.
- **Extras:** one bullet each under *Additional Equipment* in the description. Up to three short ones also appear in the hero. A line about a price reduction is not shown.
- **Figures:** one bullet each under *Technical Specification*, worded as now: `Output: 110kw / 150bhp`, `Combined Consumption: 6,4 l/100km`, `Electric Range (WLPT): 542 – 642km`, `Net Battery Capacity: 77kwh`.
- **Standard equipment PDF:** the first link with visible text in the description.

## Fields with several entries

One entry per line, parts separated by ` | `. The format is shown in each field's name and description.

## For developers

- `dist/car-data.mjs` reads Car Pages and Car Versions; `dist/stock.mjs` reads e-Hub Cars; `dist/cms-values.mjs` converts CMS values (photos, PDFs, free-typed brands and engine types).
- `dist/spec-table.mjs` draws the equipment tables; `RULES` decides each row's group from its wording.
- `dist/drive-compare.mjs` reads the figures from the version summaries and draws the engine comparison.
- `dist/brands.js` lists, per brand, which cars' hero photos to use on the brands page (`covers`), in order of preference with a focus point for the crop.
- `dist/data/vehicle-library.json`, `ehub.json` and `vehicles.json` are the original import snapshots. They no longer drive any car page or listing. Do not edit cars there.
- `data-imports/cms-backup-2026-12-15/` holds all records as they were before photo and PDF fields became pickers.
- `dist/car-view.mjs` is the compiled Product Page A template. It was recovered from the live site on 15 December 2026; its uncompiled source is not in this repository.
- Promotion landing pages use Car Pages and Car Versions too: see `PROMOTIONS.md`.
