# Seeding the catalog into Firestore

The app now has a built-in setup screen at **yoursite.com/#setup** — no dev
tools, no console-pasting, works entirely on your phone in normal Chrome.

## Step 1 — Add yourself to the setup allowlist (one-time, Firebase Console)

Before the in-app seeder will let you do anything, your account needs to be
on the `setupAdmins` allowlist. This is a deliberate safety gate so a random
visitor can't wipe or overwrite your catalog.

1. Go to console.firebase.google.com → your project → **Authentication**.
2. If you don't already have an account to use, click **Add user** and create
   one with an email + password (this can be the same account you'll use as
   your own login, or a dedicated "owner" account).
3. Copy that user's **UID** (shown in the Authentication user list).
4. Go to **Firestore Database** → **Start collection** → collection ID:
   `setupAdmins` → Document ID: paste the UID you copied → don't add any
   fields → **Save**.

## Step 2 — Run the seeder in-app

1. Open your deployed site and go to `/#setup` (e.g. `https://yoursite.netlify.app/#setup`).
2. Sign in with the email/password from Step 1.
3. You'll land on the **Catalog seeder** screen. It shows how many
   institutions/courses are already in Firestore (0 on first run).
4. Tap **Seed catalog now**. It writes all 36 institutions and 124 course
   listings in a few batched writes — takes a few seconds.
5. Done. Reload the app without `#setup` and the live data will be there.

Re-running the seeder later (e.g. after I update `seed-data.js` with a new
intake) is safe — it overwrites institution/course documents by ID without
touching any student applications.

## Step 3 — Create institution admin accounts (also in-app now)

Still on the `/#setup` screen, scroll to **Create an institution admin**:

1. Enter the institution's email, a temporary password, and pick their
   institution from the dropdown.
2. Tap **Create admin account**.
3. Share the email/password with that institution's admissions staff — they
   log in at the normal "Institution login" button on the homepage.

No more manual Firebase Console work needed for either step.
