# ISESER Next Js Project

## Dependency Baseline

Next 16.5.0, React 19.3.1 and Swiper 14.5.0 are used. react-intl stays on
10.2.2 to match react-admin-base-bootstrap, and TypeScript stays on 6.0.3 for
the existing compiler integration. `bun.lock` is the deployment lockfile;
CI installs it with `bun install --frozen-lockfile`.

## .NET API Configuration

Use `.env.example` as the configuration reference. The local backend listens at
`http://127.0.0.1:5088/api`. `NEXT_PUBLIC_API_URL` is the browser-reachable API
address and is fixed during build. `ENDPOINT` (or `API_URL`) optionally overrides
only server-side requests, including runtime requests from the standalone server.
Do not expose an internal hostname through `NEXT_PUBLIC_API_URL`.

`NEXT_PUBLIC_CLIENT_ID` and `NEXT_PUBLIC_CLIENT_SECRET` must match an entry in
the backend's `authentication:clients`. These are public browser client values,
not confidential credentials. Registration requires `registration:enabled=true`.
Allow the website origin in backend `cors:origins`. Public conference documents
require the backend `legacyFiles:documentsRoot` directory to be populated.

```bash
bun run dev
node --test tests/api.test.mjs
bun run build
```

Year/paper data, authentication, uploads and document links use the .NET API.
`tests/backend-ui.mjs` exports a real-backend browser check for an isolated test
environment; it needs seeded publication data and a test account.

```bash
yarn install
yarn run dev
```
This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
yarn run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
