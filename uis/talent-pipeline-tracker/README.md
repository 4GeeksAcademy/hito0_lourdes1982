# Talent Pipeline Tracker

Internal Brasaland Digital frontend for People & Talent to manage applications for the Executive Assistant position at the Medellín headquarters. This directory is the existing application for the exercise; it is not a separate company project.

## Current status

Candidate-management functionality is being implemented from the [People & Talent briefing](../../BRIEFING-people%26talent.es.md). The application includes shared API transport and services, status/stage labels, navigation, candidate creation, and fixture-backed local demonstrations. List/detail views consume the observed API response shapes (`data` plus pagination metadata for the list, `RecordOut` for detail); the OpenAPI document does not declare those GET response schemas. Note rendering remains pending its response schema. The API is the centralized academy mock service documented at [its OpenAPI UI](https://playground.4geeks.com/tracker/api/v1/docs); this frontend must consume that API and must not create or replace a backend.

## Technology

Versions declared by this app's `package.json`:

- Next.js `16.5.1` with App Router
- React and React DOM `19.3.1`
- TypeScript `^5`
- Tailwind CSS `4.3.3`

There is no root workspace runner. Install and run commands from this directory.

## Run locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Available scripts are `dev`, `build`, `start`, and `lint` (`npm run <script>`).

## API reference

- Base URL: `https://playground.4geeks.com/tracker/api/v1`
- Official contract: [API documentation](https://playground.4geeks.com/tracker/api/v1/docs)
- Resources used by the exercise: `GET /records`, `GET /records/{id}`, `POST /records`, `PUT /records/{id}`, `PATCH /records/{id}`, `GET /records/{id}/notes`, `POST /records/{id}/notes`, and `DELETE /records/{id}/notes/{note_id}`.

The academy's API documentation is authoritative for request and response schemas, field names, types, and values. Do not infer or rename API fields. The functional briefing contains the UI labels and behavior requirements.

## Local write testing

Run the app with `NEXT_PUBLIC_API_URL=mock://tracker npm run dev -- --port 3100` to route API calls to the in-memory mock instead of the academy API. Open `/candidates/new` to exercise the existing creation form. The mock resets from `fixtures/candidates.json` on reload; that file contains `RecordOut` objects and is used only as response data, never as a `RecordCreate` payload.

The mock checks documented write routes, methods, JSON content type, and request fields for `RecordCreate`, `RecordPatch`, and `NoteCreate`. Its responses use fixture-backed `RecordOut` data for candidate writes, an empty success response for note creation because OpenAPI has no response schema there, and `204` for note deletion. For nullable `RecordPatch` fields, it preserves the prior value in its `RecordOut` response; this is a mock limitation, not an assertion about academy API behavior. It logs the route, method, content type, field names, and status in the browser console without logging submitted values. This mode is development-only and makes no network requests. There is no test runner or new dependency. Candidate creation has a working form; list/detail demonstrations use the local fixture, and status/stage changes and editing are available from the demo detail through the mock. Note actions remain future UI tasks.

## Related documentation

- [Functional requirements](../../BRIEFING-people%26talent.es.md)
- [Application functional and technical specification](./specs.md)
- [Approved implementation plan](./planning/plan.md)
- [Implementation task tracking](./planning/tasks.md)
- [Brasaland corporate context in Spanish](../../CONTEXT.es.md) and [English](../../CONTEXT.md)

````
  First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
````

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback is welcome!

## Deploy on Vercel

The easiest way to deploy your app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app) from the creators of Next.js.

Check out [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
