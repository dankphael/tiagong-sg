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

The owner picks one. Nothing has been installed, created or changed.

| Option | Cost | Effort | Good | Not so good |
|---|---|---|---|---|
| **A. Temporary secure link to the test site on the Mac (recommended)** | Free, no account | Install Cloudflare's `cloudflared` once (owner's yes needed). Engineer 2 does the rest; the link is open about 30 minutes | Made-up data only. Opens on any phone with no phone settings to change | Anyone with the random address could open it while it's on. The Mac must stay awake |
| **B. The Mac's test site over home Wi-Fi, with HTTPS** | Free, no account | Make a certificate on the Mac, then install and trust it on **both** phones: roughly 10 minutes a phone, and remove it afterwards | Made-up data only. Nothing leaves the house | The fiddliest for the owner. Not tried yet; the microphone may be refused if the certificate isn't fully trusted |
| **C. A separate test database for previews** | Free if the Supabase account still has room for a free project; check first | Owner creates the project and gives Vercel's **Preview** setting its own `DATABASE_URL` and `JWT_SECRET`: about 20 minutes, once. Then we load the tables and made-up people | Stops every preview from touching live data, for good | Previews need a Vercel login, so the owner signs in on each phone. The Preview settings must be proved separate before anyone records |

A is quickest for this test. **C is worth doing later whichever is picked**, because until then every preview link is a way into live data.
