# Phone test

About 4 minutes on each phone: one iPhone (Safari) and one Android (Chrome). You need the two test links from Engineer 2, one marked **Yes** and one marked **No**, and the **Sign in** test link. The people and words are made up; nothing reaches the live site.

Write ✓ or ✗ beside each line. For a ✗, take a screenshot and carry on.

| | Do this | It should | iPhone | Android |
|---|---|---|---|---|
| 1 | Open the **Yes** link | Show large, clear words. Nothing is cut off | | |
| 2 | Tap **A+** until the text is largest, and scroll | Still fit; no sliding sideways | | |
| 3 | Agree, and answer **Yes** to people hearing your voice | Show the first word, with its meaning in Chinese | | |
| 4 | Tap to record | **The phone asks to use the microphone.** Tap Allow | | |
| 5 | Say the word, stop, then listen | Play your own voice, clear and loud enough | | |
| 6 | Send it, and finish | Say thank you and list your word | | |
| 7 | Tap **Delete** on it | Ask first, then say it's deleted | | |
| 8 | Open the **No** link. When the phone asks for the microphone, tap **Don't Allow** | Explain in plain words how to allow it. Not get stuck | | |
| 9 | Open the **Sign in** link, then Contribute, and record one word | Record and play back as before | | |
| 10 | Start a recording, lock the phone, wait 10 seconds, unlock | Let you listen or start again. Not freeze | | |

**Last question:** would an older person in your family manage steps 1 to 7 alone? Where would they stop?

If step 4 doesn't ask, the phone may remember an earlier answer. iPhone: **aA** in the address bar → Website Settings → Microphone → Ask. Android: the icon beside the address → Permissions → Microphone.

**Not covered:** signing in with Google. That only works on the live site, so it's checked right after launch.

---

## For the team: how to open the test version

**Don't use the Vercel preview links.** Previews use the same database entry as the live site, so a recording made there goes into live data. They also need a Vercel login, and Google sign-in isn't set up on them. (Setting names checked 23 Dec; no values read.)

A phone only allows the microphone on an `https` address, so the Mac's plain Wi-Fi address won't do either.

| Option | What it needs | Notes |
|---|---|---|
| **A. Temporary secure link to the test site on the Mac (recommended)** | The owner's yes to install Cloudflare's free `cloudflared` tool and open the link for about 30 minutes. No account | Uses the made-up test database. Anyone with the random address could open it while it's on. The Mac must stay awake |
| B. A second, free Supabase project for previews | The owner creates it and gives Vercel's Preview setting its own `DATABASE_URL` and `JWT_SECRET` | About 20 minutes once. **Worth doing anyway:** it stops every preview from touching live data |
| C. Test on the live site just after launch | Nothing | Real recordings, deleted afterwards. A microphone fault would be found when it's already public |
