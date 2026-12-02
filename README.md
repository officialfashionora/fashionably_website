This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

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

## Dashboard access

Configure `NEXT_PUBLIC_API_URL` in the frontend `.env.local` file and set
`EDITOR_USERNAME`, `EDITOR_PASSWORD`, and a strong, randomly generated
`SESSION_SECRET` in `backend/.env`. Keep these values out of source control.
Start the backend and frontend, then sign in at `/admin/login` for the
editorial dashboard.

The backend issues an HTTP-only, SameSite-strict session cookie that expires
after eight hours. Production cookies are Secure. Admin pages and editorial
APIs validate the session, and the dashboard's Log out action clears it.

The platform-admin dashboard uses the separate `ADMIN_USERNAME`,
`ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` settings and is available at
`/platform-admin/login`. External Affiliate Products are managed from its
Product Management section.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
