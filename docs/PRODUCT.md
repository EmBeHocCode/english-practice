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

## Current release status (0.2)

Implemented: 30 vocabulary words/phrases with bilingual examples and memory tips; flashcards in both directions; local spaced review scheduling; word/meaning matching; nine grammar lessons with formulas, common errors and 27 explained questions; five pronunciation sections with IPA and articulation instructions; ten token-based sentence-building exercises; and the original five-phrase/three-question conversation lesson. First-response correctness is kept separate from hints and corrections. Original conversation progress is preserved.

Review intervals start at 1/3/7/14 days, with a 10-minute revisit after forgetting. Early repeated recall does not increase a word's stage. This is a simple local schedule, not a validated prediction of mastery or a complete adaptive-memory model.

Deployment checks, deployment history, status badge and published commit verification remain enabled. Grammar references link to British Council; IPA references link to Cambridge Dictionary. Examples and explanations are written for this app; no original PDFs are published.

Pending: production Supabase schema/content integration, authentication and admin activation, cloud progress, content editor, complete course authoring, microphone assessment, and assessment beyond known answers.
