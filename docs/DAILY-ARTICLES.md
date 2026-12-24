# Daily articles

Three new articles a day, published to getclickworks.com. Follow this every run.

## Choose

1. Take unticked questions from `docs/CONTENT-PLAN.md`, favouring Marketing.
2. When a cluster runs out, add questions a small UK business would really
   type, then take from those. Never a second article on a question already
   answered, and no rewording of an existing title.

## Write

- 450 to 700 words, UK English, the answer in the first paragraph.
- At least four headings. A list only where it is really a list.
- **No invented figures, studies, quotes, clients or results.** No statistics
  at all unless the source is named and you have opened it.
- State facts about law, Google or other companies only if certain they are
  current. Check with a search when in doubt, or leave them out.
- Practical advice somebody could act on today. No sales pitch, no filler.
- `publishedOn` is today in London (`TZ=Europe/London date +%F`). Never back-date.
- Append to the matching file in `lib/resources/articles/`, then tick the
  question in the content plan.

If an article would be thin, publish fewer. Quality protects the ranking of
the whole site.

## Publish

1. Give each article a photograph, as the others have.
   `python3 -I scripts/photo-cover.py --look <id> ...` downloads candidates:
   **open each one and look at it**. Choose one that plainly suits the article,
   with no readable personal details, then
   `python3 -I scripts/photo-cover.py <slug> <id>`. Unsplash's search page
   blocks automated visits, so do not try to get round it: use photo ids you
   know or find by web search. Only if nothing suits,
   `python3 scripts/make-cover.py <slug>` draws a cover instead; say so in the
   final message.
2. `npx tsx scripts/articles-check.ts` must pass.
3. `npx tsx scripts/felix-check.ts`: Felix reads new articles. A miss that
   now lands on a newer, equally good article is fine; anything else needs a
   look before publishing.
4. Build: `DATABASE_URL=postgres://x:y@localhost:5432/z AUTH_SECRET=local-build-only-not-a-real-secret-000000 npm run build`
5. Commit and push to the branch Vercel deploys, then check the three pages
   return 200 on https://www.getclickworks.com/resources/<slug>.

New sentences are not recorded in Felix's voice: recordings would grow the
repository by over a megabyte a day. On a call he says the answer is in the
chat. To record them anyway, see `scripts/voice.py`.
