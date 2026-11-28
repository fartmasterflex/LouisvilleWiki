// --- js/config.js ---
// Site settings you might change. No secrets in here: everything is public.

// The site's public address, for share links and the static pages' canonical URLs.
// When you move to your own domain, change this (and tools/build.mjs reads it too).
export const SITE = 'https://fartmasterflex.github.io/LouisvilleWiki/';

// ---------------------------------------------------------------
// SUBMISSIONS (tips, corrections, "is it still open?", billboard notices)
// There's no server. The site's form sends to a Google Form you own, and every
// answer lands as a row in its Google Sheet. Setup takes about ten minutes;
// the steps are in SUBMISSIONS.md. Until googleForm.action is filled in, the
// form opens a pre-filled email to `email` instead (and if that's empty too,
// it copies the text and opens the GitHub Discussions page).
// ---------------------------------------------------------------
export const SUBMIT = {
    googleForm: {
        // e.g. 'https://docs.google.com/forms/d/e/1FAIpQLSc.../formResponse'
        action: '',
        // The "entry.123456789" name of each question in your form
        fields: {
            kind: '',      // What is this? (short answer)
            entry: '',     // Which place or thing? (short answer)
            message: '',   // Details (paragraph)
            name: '',      // Your name, optional (short answer)
            contact: '',   // Email or handle, optional (short answer)
            page: '',      // Page it came from (short answer)
        },
    },
    email: 'thefartmasterflex@gmail.com',
    discussions: 'https://github.com/FartmasterFlex/LouisvilleWiki/discussions',
};
