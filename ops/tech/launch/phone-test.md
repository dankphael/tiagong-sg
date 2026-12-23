# Phone test

About 4 minutes on each phone: one iPhone (Safari) and one Android (Chrome). Engineer 2 sends you one link. It opens a page with three buttons for each phone: **The Yes link**, **The No link** and **Signed in**. Go back to that page for each button. The people are made up, and nothing reaches the live site. **Don't pass the link on.**

Write ✓ or ✗ beside each line. For a ✗, take a screenshot and carry on.

| | Do this | It should | iPhone | Android |
|---|---|---|---|---|
| 1 | Tap **1. The Yes link** | Show large, clear words. Nothing is cut off | | |
| 2 | Tap **A+** until the text is largest, and scroll | Still fit; no sliding sideways | | |
| 3 | Agree, and answer **Yes** to people hearing your voice | Show the first word, with its meaning in Chinese | | |
| 4 | Tap to record | **The phone asks to use the microphone.** Tap Allow | | |
| 5 | Say the word, stop, then listen | Play your own voice, clear and loud enough | | |
| 6 | Send it, and finish | Say thank you and list your word | | |
| 7 | Tap **Delete** on it | Ask first, then say it's deleted | | |
| 8 | Tap **2. The No link** and agree. Choose **No** when asked if everyone can hear you, then tap to record. When the phone asks for the microphone, tap **Don't Allow** | Explain in plain words how to allow it. Not get stuck | | |
| 9 | Allow the microphone again (see below). Tap **3. Signed in**, choose a word and record it. Agree to the terms when they show | Record and play back as before | | |
| 10 | Start a recording, lock the phone, wait 10 seconds, unlock | Let you listen or start again. Not freeze | | |

**Last question:** would an older person in your family manage steps 1 to 7 alone? Where would they stop?

If step 4 doesn't ask, the phone may remember an earlier answer. iPhone: **aA** in the address bar → Website Settings → Microphone → Ask. Android: the icon beside the address → Permissions → Microphone.

**Not covered: signing in with Google won't work on this test site.** Google only allows it on addresses we've registered, and this address is new each time. The **Signed in** button signs you in as a made-up member instead. Real Google sign-in is checked on the live site right after launch.

---

## For the owner: opening and closing the test

You don't need to type anything on the Mac. Engineer 2 does that part.

**Before**
1. **Say yes to one install.** It's a free program called cloudflared, from Cloudflare. It gives the test site on your Mac a temporary web address, so your phones can open it. No account, no payment, and nothing changes on the real site.
2. Pick a time, about 30 minutes. Keep the Mac on, plugged in, connected to the internet and open.
3. Have one iPhone and one Android phone ready.

**During**
1. You get one long web address. Send it to both phones, for example by WhatsApp. **Don't pass it to anyone else:** anyone who has it can open the test site while it's on.
2. Open it in **Safari** on the iPhone and **Chrome** on the Android phone. If it opens inside WhatsApp, use the menu to open it in Safari or Chrome.
3. You'll see the title "tiagongSG phone test" and three buttons for each phone. Follow the table at the top of this page. Go back to the web address for each button.

**After**
1. Say "**finished**". Engineer 2 closes the address and deletes your test recordings from the Mac.
2. Open the address once more. It should no longer work. If it still does, say so. Shutting down the Mac also closes it.

**Good to know**
- **It never touches the real site.** Each test starts with a new, empty list of made-up people on your Mac. Nothing you record or delete there reaches real members.
- **Your test recordings** travel through Cloudflare, encrypted, on their way to your Mac.
- **Signing in with Google won't work on the test.** Use the **Signed in** button, which signs you in as a made-up person. We check real Google sign-in on the real site right after launch.

---

## For the team: how to open the test version

**Don't use the Vercel preview links.** Previews use the same database entry as the live site, so a recording made there goes into live data. They also need a Vercel login, and Google sign-in isn't set up on them. (Setting names checked 23 Dec; no values read.)

A phone only allows the microphone on an `https` address, so the Mac's plain Wi-Fi address won't do either.

### Option A, step by step

Nothing has been installed yet. **Step 1 needs the owner's yes**: it installs one program, `cloudflared`, from Cloudflare. It needs no account, and nothing is created on Vercel, Supabase or Google.

1. Once only, install it:

   ```bash
   brew install cloudflared
   ```

2. In a clean checkout of `integration/next`, start the test site. It takes about a minute, then prints `Ready:` and an address ending in `/phone-test-….html`:

   ```bash
   scripts/local-e2e/phone-test.sh
   ```

3. In a second Terminal window, open the secure link. It prints a random `https://….trycloudflare.com` address:

   ```bash
   cloudflared tunnel --url http://localhost:3790
   ```

4. Send the owner that address with the `/phone-test-….html` ending from step 2. Open it once yourself first.
5. Stay at the Mac and keep it awake until the owner has finished, about 30 minutes.
6. **Close the link:** press Ctrl-C in the second window. The address stops working at once and is never used again. Check it no longer opens.
7. Press Ctrl-C in the first window. That stops the site and deletes the test recordings.
8. To remove the program afterwards: `brew uninstall cloudflared`.

**Why it can't reach live data:** the script makes a new, empty database on the Mac for each run and passes the site that address only. It refuses to start if the checkout has any `.env` file, which is where live settings would be. The sign-in secret is made up for each run, so its sign-ins work nowhere else.

**What's exposed while it's open:** anyone with the address could open the test site, and use the made-up members if they had the full page address. The owner's voice recordings from the test pass through Cloudflare and stay on the Mac until step 7.

**Tested so far (23 Dec):** steps 2 and 7 and all three kinds of button, on the Mac. Steps 1, 3 and 6 haven't been run, because nothing is installed.

### The three options

The owner picks one.

| Option | Cost | Effort | Good | Not so good |
|---|---|---|---|---|
| **A. Temporary secure link to the test site on the Mac (recommended)** | Free, no account | Install Cloudflare's `cloudflared` once (owner's yes needed). Engineer 2 does the rest; the link is open about 30 minutes | Made-up data only. Opens on any phone with no phone settings to change | Anyone with the random address could open it while it's on. The Mac must stay awake |
| **B. The Mac's test site over home Wi-Fi, with HTTPS** | Free, no account | Make a certificate on the Mac, then install and trust it on **both** phones: roughly 10 minutes a phone, and remove it afterwards | Made-up data only. Nothing leaves the house | The fiddliest for the owner. Not tried yet; the microphone may be refused if the certificate isn't fully trusted |
| **C. A separate test database for previews** | Free if the Supabase account still has room for a free project; check first | Owner creates the project and gives Vercel's **Preview** setting its own `DATABASE_URL` and `JWT_SECRET`: about 20 minutes, once. Then we load the tables and made-up people | Stops every preview from touching live data, for good | Previews need a Vercel login, so the owner signs in on each phone. The Preview settings must be proved separate before anyone records |

A is quickest for this test. **C is worth doing later whichever is picked**, because until then every preview link is a way into live data.
