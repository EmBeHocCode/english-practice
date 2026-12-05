# Product requirements

## Learner and goals

A Vietnamese-speaking beginner refreshing foundational English, with a small amount of IT and e-commerce vocabulary for work and basic gaming conversation.

## Learning experience

- Minimal, readable, responsive interface with a single primary action per screen.
- Learn → review → practice; short lessons with English and natural Vietnamese explanations.
- Phrase-based vocabulary, clear usage, contextual examples, memory tips, and active recall before revealing answers.
- Immediate feedback identifies the error, provides a correct answer and translation, explains why, and offers a related retry.
- Accept known equivalent answers; do not claim arbitrary free-text assessment from exact string matching.
- Separate first-response correctness, hinted answers, and revisits. Viewing a solution does not establish mastery.
- Spaced review eventually adapts to demonstrated recall, starting with configurable intervals such as 1/3/7/14 days.

## Content and data direction

The original 18 PDF files (441 pages) have been reviewed locally. Their original files must not be published automatically. Course content should be curated and corrected before publication. New IT, e-commerce and gaming examples supplement the foundation.

Production learning content belongs in Supabase, not in React components. A content administration screen should allow draft editing, preview and publication of bilingual lessons, hints, accepted answers and explanations. Changes within supported exercise formats should not require a rebuild. New exercise types can require code changes.

Public visitors can try published lessons; authentication enables cloud progress. An admin role manages content. Database policies enforce ownership of progress and administrative access independently of the UI. Protected assessments must be graded server-side rather than exposing private answer keys.

## Initial release status

Implemented: one sample lesson loaded from a separate JSON file, five phrases, three practice questions, explicit answer explanations, basic local review and local progress. Deployment checks, deployment history, status badge and published commit verification are included.

Pending: production Supabase schema/content integration, authentication and admin activation, cloud progress, content editor, adaptive review scheduling, complete course authoring, and assessment features beyond the sample.
