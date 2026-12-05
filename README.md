# English Practice

[![Verify and deploy](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml/badge.svg)](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml)

[Open website](https://EmBeHocCode.github.io/english-practice/) · [Deployment runs](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml) · [Deployments](https://github.com/EmBeHocCode/english-practice/deployments)

A minimal bilingual English learning app for daily life, work, IT, e-commerce, and gaming.

## Current delivery

The initial React + TypeScript foundation includes one bilingual sample lesson, browser text-to-speech where supported, a short practice session with answer explanations, separate independent/assisted results, review of missed questions, and local browser progress. The app is usable on desktop and mobile.

**This is a sample, not the full curriculum.** Content administration, Supabase content loading/authentication/cloud progress, adaptive spaced review, and the complete reviewed course materials are not implemented yet. The Supabase project has been provisioned, but this release does not query it or store learner data there.

Sample learning content is separate from the rendering code in `src/data/lesson.json`. The production content source will be Supabase, with an authenticated content editor so routine content changes do not require code edits.

## Local development

Use Node.js 24.

```sh
npm ci
npm run dev
```

```sh
npm run check
npm test
npm run build
npm run preview
```

## Deployment and tracking

Pushes to `main` run type checking, domain tests and a production build. Pull requests run the same checks without deployment. Only a successful `main` build can publish to the `github-pages` environment. A subsequent smoke job checks that the public site serves the expected commit and correct asset base path.

The Actions run provides build/deploy/smoke logs, a public site link, and the commit deployed. The badge above reports the **whole workflow**, including the public check. Each build writes `version.json` so the published commit can also be verified independently. Failed checks leave the previous working website online.

In repository Settings → Pages, the publishing source must be **GitHub Actions**. The workflow needs no Supabase secret and does not migrate databases. To roll back a code change, revert its commit and let this workflow deploy the resulting commit.

## Supabase

Project: `english-practice` · Region: Singapore · Reference: `lsyibfsdkendkujcpzbb`.

Only a publishable key may be supplied to the browser in future releases. Never commit database passwords, secret keys or service-role keys. `.env.example` documents the future browser configuration; `.env*` files are ignored except the example. RLS must be enabled and tested before exposing application tables.

See [the product requirements](docs/PRODUCT.md) for the agreed learning direction and remaining work.
