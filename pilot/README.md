# First-wedding pilot

This pilot uses a local editor and a separate, guest-only static website. The full WeddingWells prototype is preserved on the main branch.

## Edit and review

Run `npm ci` once with Node.js 22 or newer, then start the local editor.

```sh
npm run pilot:dev
```

Open [the local pilot editor](http://127.0.0.1:3001/pilot). Enter both names, the date, the city, the message and the schedule. Add up to 15 photographs. The first photograph is the cover. Use mobile or desktop preview and save the draft on the current device.

**Download draft** creates a JSON file containing the details and photographs. Keep that file private and outside Git. The **Import draft** control opens an exported draft. Changes to the draft affect the local preview.

## Prepare the guest release

Build a fictional invitation for local review.

```sh
npm run pilot:sample
python3 -m http.server 3002 --bind 127.0.0.1 --directory out/pilot-sample
```

To prepare the real client files, download a completed client draft from the editor.

```sh
npm run pilot:build -- /path/to/wedding-pilot-draft.json
```

Review `out/pilot` locally before uploading that folder to a static host. With [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/#drag-and-drop), upload the contents of `out/pilot` to your chosen project. The guest page generates its sharing link and QR code from the deployed address. Test that address and the QR on a second phone or private browser window before handing it over.

The guest release contains the invitation, the event schedule, venue directions, the gallery, the countdown and sharing. The editor stays at the local address. A change after handoff uses the same workflow of review, build and manual upload to the existing project. The public address stays the same.

The sample build uses `out/pilot-sample`. The real release command rejects sample drafts. Actual visitor access depends on the public link. The page requests search engines to omit it from their index.
