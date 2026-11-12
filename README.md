# `@bagdja/storefront-classic-template`

External sample package inspired by Bagdja's Store Classic renderer. This repository demonstrates the package submission model for a designer template.

## Contract

- Package version: `1.1.0`
- Template slug: `storefront-classic` (slug `store-classic` dicadangkan untuk template bawaan Bagdja)
- `manifestVersion`: `1`, `rendererApiVersion`: `1`
- Entry point: `dist/server.cjs` (wajib), `dist/client.js` (opsional) — dinyatakan di `manifest.entry`
- Export: `render(props)`
- Runtime platform dependency: React `18.3.x`
- Server entrypoint: receive Bagdja props and return a React element; optional browser code is a separate `client.js` bundle

Sejak `1.1.0`, `manifest.json` memakai format manifest package eksternal
(`plan/website-builder/template-submission-review-publication-flow.md` §6):
kosakata `capabilities` sama dengan API Website Builder (`catalog`, `cart`,
`checkout`, …), halaman yang dirender penuh oleh template dinyatakan di
`pageOverrides` (`order_detail`, `header`), dan halaman contoh untuk website
baru di `defaultPages`. Nilai lama `server_render`, `preview`, `catalog_read`,
`client_bundle`, dan `order_detail` di `capabilities` tidak berlaku lagi.

Saat didaftarkan di Website Platform, Bagdja membaca `manifest.json` dan
`dist/` langsung dari tarball npm (tanpa menjalankan script install/build),
lalu me-render template dengan fixture standar Bagdja
(`bagdja-website-template-runtime/fixtures/`), bukan fixture di repo ini.

The package contains no Bagdja internal imports, production API credentials, server actions, or direct tenant secret access.

Version `1.0.6` adds a full-page `order_detail` renderer. Bagdja passes a
minimized `page` view model (transaction labels, item summaries, and only the
shipping details needed for display) plus the permitted action names. The
template owns the complete page markup and layout. Its action buttons only
emit named intents (`order.retry_payment`, `order.cancel`, `order.complete`,
`order.dispute`); the trusted renderer validates the pinned artifact identity,
the intent allowlist, and the transaction's current display-state before
calling Bagdja's authenticated API routes. The API remains authoritative for
final transaction-state validation. No API credentials or transaction
IDs are exposed to template-authored JavaScript.

Version `1.0.7` also packages a browser bundle that progressively enhances
the public product grid with live filtering. The renderer runs this bundle
only for an exact version explicitly approved by deployment configuration,
inside the opaque sandbox iframe. Approved bundles run on all tenant surfaces,
including logged-in and transaction/action pages; Studio preview remains inert.

## Designer-owned UI and platform capabilities

The template owns its visual UI and experience, including the header, account
menu, and page composition. Bagdja supplies tenant-scoped routes and sanitized
view data (for example login/logout, cart, orders, tagihan, calendar, and inbox
links); the template may arrange and style those capabilities as it chooses.
Email addresses, access tokens, and raw account identifiers are not template
props. The sample account dropdown uses native `<details>` so it remains
interactive without template JavaScript.

External SSR is enabled for the home page, tenant content pages, and the
designer-owned header on chat. Version `1.0.6` also owns the full transaction
detail page. The chat conversation and SSE remain rendered and managed by
Bagdja. Product detail, category, cart, checkout, transaction lists, invoices,
calendar, and draft-order routes still use host-rendered content.

The client bundle is a progressive enhancement: the public product search is
hidden in SSR markup until the approved bundle initializes it. It has no
network or platform API calls. The bundle runs only after exact-version
approval; reviewers must consider that approved bundles execute on all tenant
pages, including pages that display private transaction data.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```

`npm run dev` opens a local preview at `http://127.0.0.1:4173`. Choose a
fixture and desktop/mobile width from the toolbar. Changes in `src/` and
`fixtures/` refresh automatically. The `home`, `empty`, and `order-detail`
fixtures are mock props only; no Bagdja API, tenant data, or host actions are
used. The preview loads `src/client.js` inside an iframe sandbox that allows
scripts but not same-origin access, so designers can exercise their browser
enhancements against fixture props. This local development behavior does not
enable the bundle in Bagdja Studio or production runtime.

Use this repository as a starting sample: create a new designer repository
from it, then replace the renderer and fixtures while preserving the package
and manifest contract. The local preview is a development aid, not a substitute
for Bagdja Studio/reviewer preview or the isolated production runtime.

Versions `1.0.1` and `1.0.2` fix tenant-aware links for home, navigation,
product, and category routes. Version `1.0.3` adds a header-only SSR mode for
the platform-owned chat and cart pages. Version `1.0.4` fixes the closed
account menu being included in the header iframe's measured height; `1.0.5`
keeps icon shortcuts from overflowing the header on narrow mobile screens. The sample
header composes platform-provided
account routes, display name, and approved avatar URL into its own visual
design; designers can replace this markup while keeping platform routes and
capabilities. WhatsApp and same-tenant login/logout navigation use narrowly
allowlisted renderer bridges. Version `1.0.7` adds an optional client bundle
for progressive product filtering; it is not enabled just by publishing the
package and must be approved by exact version in the renderer deployment.

## Submission coordinates

```text
@bagdja/storefront-classic-template@1.1.0
```

Bagdja should import the exact npm coordinate into an isolated verification pipeline, package the verified output as a digest-named immutable artifact, and add it to the runtime registry only after approval. The package must never be imported directly by the production Next.js renderer.

The cart's Store Classic sample presentation is rendered by the Bagdja host so
selection, draft-order updates, deletion, and checkout continue using trusted
platform code. The `1.0.5` artifact previously registered in this workspace
remains separate from this package source. Version `1.0.7` has not been
published to npm or deployed; enable it only after isolated packaging,
review, and exact-version approval in the template runtime.
