# brasaland-utils

TypeScript models and data-processing utilities for Brasaland.

## Modules

- `src/types/models.ts`: interfaces and types.
- `src/utils/collections.ts`: filtering and sorting.
- `src/utils/search.ts`: linear and binary searches.
- `src/utils/transformations.ts`: transformations, aggregations, and reports.
- `src/utils/validations.ts`: business validations.

## Browser test page

The test page is part of the package exercise at `src/tests/index.html`. Its data comes from `src/tests/data.ts`; it does not introduce another copy of the models or utilities. Tailwind CSS is loaded from its browser CDN and requires an internet connection.

From this directory, check the package and compile the test page with its TypeScript dependencies:

```bash
npx tsc --noEmit -p tsconfig.json
npx tsc -p src/tests/tsconfig.json
cp src/tests/index.html dist/tests/index.html
```

Serve the compiled output from `dist/`:

```bash
cd dist
npx http-server . -p 3000 -a 0.0.0.0
```

Open `/tests/` on port 3000, including the forwarded port in Codespaces.
