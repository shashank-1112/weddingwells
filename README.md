# WeddingWells

**One link. A lifetime of memories.**

WeddingWells extends the existing Next.js wedding website prototype into a storytelling and memory platform. The guest renderer, guided builder, sharing tools, dashboard, checkout and earlier theme routes remain the basis of the experience.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Verify a production build with `npm run typecheck`, `npm run build` and `npm start`.

## Routes

| Route                                                           | Experience                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `/`, `/about`, `/how-it-works`, `/faqs`, `/contact`             | Public information, positioning, workflow and local enquiries                                                 |
| `/themes`, `/themes/[theme]`                                    | Experience catalogue and live device previews                                                                 |
| `/demo/cinematic-luxury`                                        | Cinematic Indian Wedding                                                                                      |
| `/demo/maharashtrian-traditional`                               | Traditional Maharashtrian Wedding with editable regional content                                              |
| `/demo/wedding-editorial`                                       | Premium Wedding Editorial with a couple interview and monochrome photography                                  |
| `/demo/[theme]`                                                 | Full sample wedding for each of the 18 experiences                                                            |
| `/story-director`                                               | Guided simulated analysis, creative direction, story refinement and draft save                                |
| `/editor`, `/builder`, `/preview`                               | Visual editor, guided builder and full draft preview                                                          |
| `/invite/[slug]`                                                | Wedding guest website, with optional `?mode=` preview and `?guest=` personal invitation                       |
| `/invite/[slug]/photos`, `/invite/[slug]/family`                | Guest photo collection and family submission forms                                                            |
| `/dashboard`                                                    | Couple workspace. Use the navigation for journey, guest invitations, RSVP, album, family, privacy and account |
| `/memories`                                                     | Wedding film, album, guest wishes and downloadable archive                                                    |
| `/pricing`, `/checkout`, `/order-confirmation`                  | Packages, add-ons, simulated publishing and QR code                                                           |
| `/partners`, `/partners/dashboard`, `/partners/review/[client]` | Partner programme, studio operations and client review                                                        |
| `/login`, `/register`, `/terms`, `/privacy`                     | Demo account UI and draft policies                                                                            |

## Demonstration paths

1. **Story and design.** Start with a sample in the Story Director or supply a brief with your own photographs and clips. Review the image report, compare experiences, edit the story and save the draft. Open the visual editor to replace the cover, reorder sections, change the language and check the three device sizes.
2. **From invitation to anniversary.** Complete checkout and open the published URL. Use the dashboard’s wedding journey to preview and activate a mode. The URL stays the same. Add an update, proposal or anniversary memory from the journey panel.
3. **Guests and family.** Assign a party size, greeting and ceremonies in Personal Invitations, then open the guest link in the same browser. Submit an RSVP, contribute a blessing or voice note and upload a photo. Review the submissions in the dashboard, approve an image and download the album.
4. **Partner review.** Add a client, choose an experience and upload the shoot. Open the client review link, request changes or approve the experience, then simulate publication and view revenue and 25% demo commission.

## Architecture

- `lib/wedding.ts` provides the shared wedding, publication, guest and media models. Existing local storage identifiers and theme IDs are preserved for older drafts and invitations.
- `lib/themes.ts`, `lib/regions.ts` and `app/experience.css` define the layouts, motifs, story structures, sample ceremonies and animation styles. Footage, captions, gallery composition, navigation and regional ceremony plans are rendered through `components/invitation.tsx`.
- `lib/experience.ts` defines optional visual design settings, lifecycle mode rules, language cues and frontend visibility controls. Guest-site translations cover the invitation heading, welcome text, core navigation and editable ceremony names. English content remains available for details without a translation.
- `lib/director.ts` measures local image resolution, brightness, exact byte duplicates and a dominant colour. Deterministic patterns generate creative directions and story drafts from the supplied text.
- Browser metadata stays in `localStorage`. `lib/media.ts` stores upload blobs in IndexedDB, resolves preview URLs and creates downloadable ZIP archives. Existing data URL media still renders. Memory downloads contain an album index and the locally uploaded media. The bundled stock photography is presented in the site galleries. Images are compressed locally. Studio clips and family audio can be up to 24 MB per file.
- `lib/partners.ts` and the partner routes keep client records apart from the couple’s main draft. They reuse the renderer, Story Director, media handling and plan catalogue.

## Prototype boundaries and production work

The app runs entirely as a frontend prototype. Personalised links, guest responses, client review, moderation and publication use the same browser and origin. Gallery visibility and guest event assignments are demonstrations of presentation rules. Account and checkout flows, hosted package limits, partner payouts and facial discovery results are simulated. Selfie discovery keeps the image in the current session and uses an example selection from the approved gallery. Region-specific ceremonies are editable examples, and guest language coverage focuses on essential invitation content.

A production service would need authenticated couple, guest and partner accounts, secure guest and client review tokens, server-enforced event and album access, a database for content and responses, media storage and processing, payment and hosting management, accounting and payouts, and consent and retention controls. Live AI services would require a separate consent, privacy, evaluation and vendor review. Regional copy should be reviewed with couples or qualified translators before it is published for public use.

## Verification

The TypeScript check and production build passed. In Chromium, the verification covered all 18 experience demos, draft persistence, Story Director analysis, visual editing, checkout, publishing, lifecycle modes, guest event filtering, RSVP and CSV import/export, family audio and approval, guest photos, QR and ZIP downloads, privacy settings, and the partner approval-to-publication workflow. The responsive pass checked 27 routes and the three flagship demos at 320, 390, 768 and 1440 CSS pixels.

[Asset credits and licences](ASSET_LICENSES.md)

## First-wedding pilot

Use the [pilot workflow](pilot/README.md) for a local edit and preview experience and a separate static wedding invitation for guests.
