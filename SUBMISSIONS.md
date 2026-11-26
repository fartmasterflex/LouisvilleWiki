# Submissions, with no server

Every "＋ Suggest", "Add a tip", "Closed? Tell us", "Fix something", "Share a memory" and "📣 Put up a notice" button on the site opens the same form (`js/submit.js`). It sends to a **Google Form you own**, so every submission lands as a row in a Google Sheet. Nothing is published until you put it in the data yourself.

Until you set this up, the form falls back to:
1. a pre-filled email, if you put an address in `SUBMIT.email` in `js/config.js`, or
2. copying the message and opening the GitHub Discussions page, where the person pastes it.

## Set up the Google Form (about ten minutes)

1. Go to https://forms.google.com and make a blank form, e.g. "Louisville Wiki submissions".
2. Add six **Short answer** / **Paragraph** questions, in any order. Leave them all optional:
   - What is this? (short answer)
   - Which place or thing? (short answer)
   - Details (paragraph)
   - Name (short answer)
   - Contact (short answer)
   - Page (short answer)
3. In **Settings → Responses**, turn **off** "Collect email addresses" and "Limit to 1 response" (both need a Google sign-in, which the site can't do).
4. In the **Responses** tab, click the Sheets icon to link a spreadsheet. That's your inbox.
5. Find the field names: click **⋮ → Get pre-filled link**, type `x` into every question, click **Get link**, and paste it somewhere. It looks like
   `https://docs.google.com/forms/d/e/1FAIpQ…/viewform?usp=pp_url&entry.111=x&entry.222=x&…`
   Each `entry.NNN` is one question, in the order they appear in the form.
6. Fill in `js/config.js`:
   ```js
   export const SUBMIT = {
       googleForm: {
           action: 'https://docs.google.com/forms/d/e/1FAIpQ…/formResponse',   // the same link, with viewform… replaced by formResponse
           fields: {
               kind: 'entry.111',     // What is this?
               entry: 'entry.222',    // Which place or thing?
               message: 'entry.333',  // Details
               name: 'entry.444',
               contact: 'entry.555',
               page: 'entry.666',
           },
       },
       ...
   ```
7. Test it on the site: send a tip, then check the Sheet.

Optional: in the Sheet, **Extensions → Apps Script** isn't needed. To get an email for every submission, in the Form's Responses tab use **⋮ → Get email notifications for new responses**.

## Approving things

- **A new place, tip, fix, closing:** edit the entry in `data/entries/`, run `node tools/validate.mjs`, commit. Tips go in `"tips": ["…"]`. A closing is `"closed": "2026"` (it moves to Lost Louisville's In Memoriam wall). A memory goes in `"memories": [{ "text": "…", "by": "…" }]`.
- **A billboard notice:** the submission's Details end with a ready-made JSON line, like
  `{"headline":"LOST: ORANGE CAT","sub":"Answers to Biscuit","by":"The Eagan family","kind":"lost-pet","from":"2026-11-26","until":"2026-12-10"}`
  Paste it into the `notices` list in `data/notices.json` and commit. It shows on the skyline billboard and the Play page from `from` to `until` (the form caps a run at 30 days), then disappears on its own. Delete old ones whenever you like.

House rules shown on the form: no ads for chains, nothing political, nothing mean. You're the editor; say no freely.

## Bracket of the Month

Unchanged: votes are vote codes posted in the month's GitHub Discussions thread, tallied daily by `.github/workflows/bracket.yml`.
