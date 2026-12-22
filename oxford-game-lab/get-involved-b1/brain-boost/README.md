# OXFORD BRAIN BOOST — B1 MID-YEAR REVISION

Serve the repository root with `python -m http.server 8111`. Open /oxford-game-lab/get-involved-b1/brain-boost/. Run `python smoke.py` from this folder with Playwright and /usr/bin/chromium. The test intercepts all external requests, including Oksi, and checks positive and negative acknowledgements.

## Adding material

Edit bank.json and increment version. Add each deck to decks with a short key, filename and SHA-256. Append items with a unique, permanent id using a new prefix for new collections. Never recycle an ID or derive it from a block position. Keep source.deck, source.slide (1-based) and source.number for audit. Select kind Vocabulary or Grammar and a numeric block. The menu and mixed challenge discover new items automatically. Keep existing blocks stable when adding new ones.

The original bb-v001…136 and bb-g001…039 retain the mixed order of the two decks. Intro slides 1–2 and 1 respectively are excluded. Paired grammar tasks score once for a fully correct pair. Each correct task earns ten points. Review starts a new attempt.

- Vocabulary prompt, hint, headword, translation and sentenceRu are source fields. The 65 translation pairs are optional. Context is a new gap exercise. Use ___ per gap. For a split phrase like provide someone with, include provide / with as an accepted answer. Keep headwords and definitions distinct.
- Grammar instruction, prompt and key preserve the original wording, including short explanations. Rule adds English teaching notes. Format labels the task. Options lists selectable answers, including the correct one. For multiple typed gaps set fields and include an accepted string joined with " / " in gap order.
- Answers lists accepted forms, with the canonical response first. Check each option set, gap and spelling variant with the smoke test before publishing.

## Oksi and Teacher Hub

Use the existing home-done endpoint with n for student name or ID and l for the JSON report. IDs in ids are in play order. Membership in errors and hinted_ids records errors and hint use without free text. noHint and hint are correct/attempted. Completion is 100 because submission is available only on completion. Accuracy is separate. A review links to the previous attempt. Dates are UTC.

The legacy transport uses GET and may appear in server logs. Prefer a student code. No new student directory, separate storage or API is used. The existing transport does not establish trusted student, group or assignment IDs. The future Hub must bind authenticated identities, validate scores, deduplicate attempt_id and enforce access on the server. A missing confirmation is shown as uncertain to avoid duplicate bot submissions.
