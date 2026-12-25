# Printable sheets (drafts, do not print)

> **QR sheet on hold (23 Dec):** it says people can record without signing in, and the site now launches without that. It needs new steps, and new Chinese from the CLO, before any use. The Ah Ma guide is still right: family links need no account.

| File | What |
|---|---|
| `guide-help-ah-ma-record-DRAFT.pdf` | A4, two sides. Front: the 5 steps for the older speaker, Chinese first. Back: making the link and tips, for the grandchild. |
| `qr-sheet-DRAFT.pdf` | A4 notice-board sheet with a QR placeholder. |

**Before printing, all of these must be done:**
- [ ] The app's screens match the guide's step 2 and small print (Yes: public straight away; No: only the family member and the people checking words).
- [ ] #130, #134 (the link maker's full-name fix) and #135 (Yes is public straight away) are live.
- [x] Screenshots retaken on 21 Dec from a local copy of #135 (at `32c763d`, which includes #134) with #130 and #132 merged in. The question reads 大家 / everyone. Retake them if the `/r` or Profile screens change again before launch.
- [ ] The real QR code is in, opening `tiagongsg.com/sprint?from=poster` (needs #115 and #118 live), and test-scanned from 1 m.
- [x] The CLO has checked the QR sheet's new Chinese lines (#104 §2).
- [ ] [project email] is filled in on both sheets and in the app (`src/lib/contact.js`). "Delete any time" depends on it: a guest who deletes later emails in the delete code, which the app shows only once. Also fill in the venue's name on the QR sheet.
- [ ] The owner has approved both, and the red "draft" box is removed.

**To rebuild a PDF:** open the `.html` in Chrome, then Print → Save as PDF, A4, no margins, no headers, background graphics on.

Step text is 18 pt, not the 24 pt first planned, so all five steps fit on one side. The title is 36 pt.
