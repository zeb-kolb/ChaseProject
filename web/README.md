This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
cd web
npm ci
npm run dev
```

Open [http://localhost:3000/ChaseProject/](http://localhost:3000/ChaseProject/) with your browser to see the result.

You can start editing the page by modifying `web/app/page.tsx` from the repository root. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on GitHub Pages

The `Deploy to GitHub Pages` workflow builds the static site from `web/` and publishes it whenever changes are pushed to `main`.

1. In the repository settings, open **Pages** and set the source to **GitHub Actions**.
2. Under **Secrets and variables → Actions → Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Push to `main` or run the workflow manually from the **Actions** tab.

The exported site is generated at `web/out` and served at `https://zeb-kolb.github.io/ChaseProject/`.
