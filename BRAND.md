# Anjwan Landscaping

A garden landscaping studio in Al Noud, Wadi Al Ain 1, Al Ain.

## Brand idea

A path across raked gravel leads from the house to a shaded seat. Clipped shrubs, weathered corten edging and the long shadows of palms give the garden its structure. The site takes its shapes from the planting plan, with contour lines at section edges and stepping stones along the garden journey.

## Palette

| Token | Hex | Use |
|---|---|---|
| raked gravel | #F3F1EA | main page background |
| pale fern | #E2E8DA | alternating section bands, cards |
| dune | #EFE5D3 | calm panels, image mats, footer |
| night garden | #262F2A | menu footer, closing band and floating WhatsApp icon |
| corten | #A65A2E | steel edging bars and path dashes |
| palm frond | #7E9A5B | contour lines and planting grid |
| garden ink | #1F2A22 | headings, body text, links |
| corten deep | #7F3F1D | small labels, captions, numerals, secondary accents |
| soft ink | #4A5248 | secondary text, descriptions |

### Contrast (WCAG, calculated)
| Text colour | raked gravel #F3F1EA | pale fern #E2E8DA | dune #EFE5D3 |
|---|---:|---:|---:|
| garden ink #1F2A22 | 13.15 | 11.89 | 11.91 |
| corten deep #7F3F1D | 7.06 | 6.38 | 6.39 |
| soft ink #4A5248 | 7.17 | 6.48 | 6.49 |

Raked gravel on night garden has a contrast ratio of 12.20:1. All specified text pairs reach at least 6.38:1. Corten and palm frond are decorative accents. Run `python3 qa/contrast.py` to check the colours in `site.css`.

## Typography

- **Petrona** sets the wordmark, headings and step numerals.
- **Proza Libre** sets the body copy and controls. Text stays at least 16px on phones.
- **Noto Naskh Arabic** sets only the business name <span lang="ar" dir="rtl">أنجوان لتنسيق الحدائق</span>. The joined, right-to-left name uses the local subset in `fonts/arabic.woff2` on Home, Contact, in the menu and in the footer.

The three WOFF2 files are self-hosted. Font licences are in `fonts/licenses/`.

## Layout

- **Section edges** combine a 4px corten bar across the first 40% of the width with three thin palm-frond contours. The lines are decorative and hidden from screen readers.
- **Image frames** have square corners, a garden-ink hairline offset 10px above and to the left, and a 6px corten bar across the lower left 30% of the image.
- **Stepping stones** use a garden-ink numeral in a 54 × 46px dune shape with a pale fern shadow.
- **Heroes** place the heading and short description directly on full-bleed photography. Home adds the Arabic name and “Our story”. The Home hero fills the screen. Inner heroes use 76svh on phones with a 520px minimum, and 100svh on larger screens. An 80px header fade and a scrim confined to the lower copy keep the middle of the photo clear. The header turns solid after the hero. Check the photographs with `qa/hero-contrast.mjs` and `qa/hero-brightness.mjs`.
- **Menu** links unfold in one column on a dune background with a planting grid and a short corten bar at the current page. Each link is at least 64px tall. The lower strip carries the Arabic name, Call and WhatsApp. The menu keeps focus inside, closes on Escape and returns focus to the toggle. Reduced motion uses a short fade.
- **Services** appear on a planting grid with pale fern and dune backgrounds. Each linked card includes a framed 4:5 photo, a title and a sentence. Cards step down diagonally on desktop and stack on phones.
- **Garden journey** and the service pages trace a dashed corten path past the numbered steps. The 4:5 photographs alternate sides on desktop and come first on phones. The path stays still with reduced motion.
- **Closing section** uses night garden behind the WhatsApp action, call link, location, Google Maps link and “Read our reviews on Google”. The WhatsApp button pairs garden ink with raked gravel.
- **Footer** follows [Footer with Big Wordmark](https://21st.dev/@vilqor/components/wordmark-footer). The name and short description sit beside Services, Studio and Contact. Desktop links underline on hover or focus. On phones, each column folds into a disclosure with a 56px summary and links at least 44px tall. The address and phone line precede the large decorative “Anjwan” wordmark on dune.

## Brand story and contact

The story starts with the way people walk from the house into the garden. Visitors can consider the paths, beds, planting and ground cover, then send a photograph and discuss their space with the studio.

Contact gives the address as Al Noud, Wadi Al Ain 1, Al Ain. The other pages use Al Ain. The phone number is [050 623 6910](tel:+971506236910). The owner still needs to confirm that this number receives WhatsApp messages. The Google rating was not read live, so the site links to reviews without showing a score.

## Pages and services

Home, Services, the three service pages, Garden journey, Planning your garden, Garden notes, About, FAQ & booking and Contact make up the 11 content pages. [SECTIONS.md](SECTIONS.md) maps each section and photograph to its page.

| # | Page label | File | Image slot | Source |
|---|---|---|---|---|
| 1 | Garden layouts | services/garden-layouts.html | svc-layouts | garden landscaping |
| 2 | Planting & greenery | services/planting-greenery.html | svc-planting | garden landscaping |
| 3 | Lawns & ground cover | services/lawns-ground-cover.html | svc-lawns | garden landscaping |

Keep the display name **Anjwan Landscaping** and use only the supplied Arabic name. Use “Style inspiration” for the garden photographs. Keep service details and visiting arrangements open for discussion with the studio. Avoid unverified claims, quotes, offers and product names.

## Awwwards design references

The original design notes draw on the following Awwwards descriptions.

| Reference | Design detail |
|---|---|
| [Von Burg Garden Architecture](https://www.awwwards.com/sites/von-burg-garden-architecture) | Architectural plans, restrained serif type and full-bleed garden photography |
| [Acacia Landscaping Design](https://www.awwwards.com/sites/acacia-landscaping-design) | Service cards with open space around the garden images |
| [The Garden Builders](https://www.awwwards.com/sites/the-garden-builders-2) | A step-by-step garden story followed by direct contact options |

## 21st.dev component references

The footer adapts the supplied component code to the site's fonts and palette. The remaining sections follow the referenced designs with locally written code.

| Section | Awwwards reference | 21st.dev component | URL | Status |
|---|---|---|---|---|
| Header + garden-plan menu | Von Burg Garden Architecture | @keyframery keyframery-menu (Keyframery Menu, a sheet that unfolds with cascading rows) | https://21st.dev/@keyframery/components/keyframery-menu | design followed, coded fresh |
| Home hero (full-bleed photo, no box) | Von Burg Garden Architecture | @ravikatiyar162 hero-section-4 (Hero Section 4, full-screen photo, text directly on it, NO box or buttons) | https://21st.dev/@ravikatiyar162/components/hero-section-4 | design followed, coded fresh |
| Section edges (corten edging + contours) | Von Burg Garden Architecture | @purnavu-12 buildwithme-flowing-lines (Flowing Lines, as three static contour lines) | https://21st.dev/@purnavu-12/components/buildwithme-flowing-lines | design followed, coded fresh |
| Brand story / About | Acacia Landscaping Design | @scrollxui features-with-panel (Features with Panel, adapted for a short story) | https://21st.dev/@scrollxui/components/features-with-panel | design followed, coded fresh |
| Plan-view services (home + index) | Acacia Landscaping Design | @reacthive card-deal (Card Deal, adapted for three services) | https://21st.dev/@reacthive/components/card-deal | design followed, coded fresh |
| Garden journey / service steps (garden path) | The Garden Builders | @originui stepper (Stepper, as a static vertical path with stepping-stone numerals) | https://21st.dev/@originui/components/stepper | design followed, coded fresh |
| What's included | Acacia Landscaping Design | @meschacirung features-9 (Features 9, no icons) | https://21st.dev/@meschacirung/components/features-9 | design followed, coded fresh |
| Planting-details row | Von Burg Garden Architecture | @wensity carousel (Carousel, adapted for a static row of planting details) | https://21st.dev/@wensity/components/carousel | design followed, coded fresh |
| Planning your garden / who it's for | The Garden Builders | @uiable checkbox-todo-list (Checkbox Todo List, as a static list, no checkboxes) | https://21st.dev/@uiable/components/checkbox-todo-list | design followed, coded fresh |
| Garden notes gallery | Von Burg Garden Architecture | @designali-in gallery (Gallery, static grid) | https://21st.dev/@designali-in/components/gallery | design followed, coded fresh |
| FAQ & booking | The Garden Builders | @brijr accordion-1 (Accordion 1, calm version) | https://21st.dev/@brijr/components/accordion-1 | design followed, coded fresh |
| Closing + contact | The Garden Builders | @my cta-section (CTA Section) | https://21st.dev/@my/components/cta-section | design followed, coded fresh |
| Footer with Big Wordmark | Acacia Landscaping Design | @vilqor wordmark-footer (Footer with Big Wordmark, id 46554) | https://21st.dev/@vilqor/components/wordmark-footer | Code fetched: Yes |
| Floating WhatsApp | Acacia Landscaping Design | @henriquegpb microkit-floating-newsletter-button (Floating Newsletter Button, as a single round icon, a plain link) | https://21st.dev/@henriquegpb/components/microkit-floating-newsletter-button | design followed, coded fresh |
