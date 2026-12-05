# English Practice

[![Verify and deploy](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml/badge.svg)](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml)

[Open website](https://EmBeHocCode.github.io/english-practice/) · [Deployment runs](https://github.com/EmBeHocCode/english-practice/actions/workflows/deploy.yml) · [Deployments](https://github.com/EmBeHocCode/english-practice/deployments)

A minimal bilingual English learning app for daily life, work, IT, e-commerce, and gaming.

## Current delivery

Version 0.2 provides a beginner foundation alongside the original conversation lesson:

- 30 bilingual words/phrases in five groups: daily life, work, IT, e-commerce and gaming. Each has a word class, example, Vietnamese meaning and memory tip.
- Vocabulary flashcards in both directions, local review scheduling (10 minutes after forgetting; 1/3/7/14 days after due recall), and word-to-meaning matching. Immediate repeated practice does not advance the review schedule.
- Nine grammar lessons: pronouns/sentence structure, to be, articles/plurals, can, present simple, present continuous, past simple, will and be going to. Each includes formulas, usage, original bilingual examples, common errors and explained exercises (27 questions in total).
- Five pronunciation sections with IPA, articulation guidance, word/phrase listening and slow/normal speech where browser voices are available. This does not assess microphone recordings.
- Ten sentence-building exercises with Vietnamese prompts, token selection, structure hints, correction explanations and first-response results.

Progress and schedules are local to the browser. **Supabase content loading, authentication, cloud progress, the content editor and the complete PDF-derived curriculum remain pending.** The provisioned Supabase project is not queried by this release. Known-answer matching does not claim unrestricted free-text assessment.

Content is separate from rendering in `src/data/foundation.ts` and `src/data/lesson.json`. The production content source will be Supabase, with an authenticated editor so routine content changes do not require code edits. Browser progress remains in the original conversation namespace plus a separate, validated foundation namespace.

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
