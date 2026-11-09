# `@bagdja/storefront-classic-template`

External sample package inspired by Bagdja's Store Classic renderer. This repository demonstrates the package submission model for a designer template.

## Contract

- Package version: `1.0.0`
- Template slug: `store-classic`
- `rendererApiVersion`: `1`
- Entry point: `dist/server.cjs`
- Export: `render(props)`
- Runtime platform dependency: React `18.3.x`
- SSR-only package responsibilities: receive Bagdja props and return a React element

The package contains no Bagdja internal imports, production API credentials, server actions, or direct tenant secret access.

## Development

```sh
npm install
npm test
npm run build
```

## Submission coordinates

```text
@bagdja/storefront-classic-template@1.0.0
```

Bagdja should import the exact npm coordinate into an isolated verification pipeline, package the verified output as a digest-named immutable artifact, and add it to the runtime registry only after approval. The package must never be imported directly by the production Next.js renderer.
