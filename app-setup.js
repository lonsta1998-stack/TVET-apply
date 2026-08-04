// ============================================================
// ONE-TIME CATALOG SEEDER — reachable at yoursite.com/#setup
//
// Guarded by the setupAdmins Firestore allowlist (see firestore.rules).
// A user must be signed in AND have a doc at setupAdmins/{their UID}
// before this screen will let them write anything. Add yourself there
// once, manually, via Firebase Console.
// ============================================================

function renderSetupLogin() {
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply — Setup</div>
      <div></div>
    </div>
    <div class="container" style="max-width:420px; padding-top:48px;">
      <div class="eyebrow">Platform setup</div>
      <h1 style="font-size:1.4rem; margin-top:8px;">Sign in to continue</h1>
      <p class="text-slate text-sm mt-8">This page loads and seeds the institution/course catalog into Firestore. It only works for accounts on the setup allowlist.</p>

      <div class="card mt-24">
        <div class="field">
          <label for="sEmail">Email address</label>
          <input type="email" id="sEmail" autocomplete="email">
        </div>
        <div class="field">
          <label for="sPassword">Password</label>
          <input type="password" id="sPassword" autocomplete="current-password">
        </div>
        <button class="btn btn-primary btn-block" id="setup-login-btn">Sign in</button>
        <p class="field-error hidden" id="setup-login-error"></p>
      </div>
      <p class="text-xs text-slate mt-16">
        Any existing account works — email/password or your admin account —
        as long as its UID has been added to <code>setupAdmins</code> in Firestore.
      </p>
    </div>
  `;

  document.getElementById('setup-login-btn').onclick = async () => {
    const email = document.getElementById('sEmail').value.trim();
    const password = document.getElementById('sPassword').value;
    const errEl = document.getElementById('setup-login-error');
    try {
      await auth.signInWithEmailAndPassword(email, password);
      // onAuthStateChanged will detect #setup in the URL and route to renderSetup()
    } catch (err) {
      errEl.textContent = err.message.replace('Firebase: ', '');
      errEl.classList.remove('hidden');
    }
  };
}

async function renderSetup() {
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply — Setup</div>
      <div class="topbar-right">
        <button class="topbar-btn" id="setup-signout">Sign out</button>
      </div>
    </div>
    <div class="container" style="padding-top:32px;">
      <div class="eyebrow">Platform setup</div>
      <h1 style="font-size:1.5rem; margin-top:8px;">Catalog seeder</h1>
      <div id="setup-body" class="mt-24"><div class="center-screen" style="min-height:20vh;"><div class="loading-spin"></div><p class="text-slate text-sm">Checking access…</p></div></div>
    </div>
  `;
  document.getElementById('setup-signout').onclick = () => {
    auth.signOut();
    window.location.hash = '';
  };

  const bodyEl = document.getElementById('setup-body');

  // Gate: confirm this UID is on the allowlist before showing anything actionable
  let allowed = false;
  try {
    const doc = await db.collection('setupAdmins').doc(state.user.uid).get();
    allowed = doc.exists;
  } catch (err) {
    allowed = false;
  }

  if (!allowed) {
    bodyEl.innerHTML = `
      <div class="card" style="border-color:var(--red); background:var(--red-bg);">
        <h3 style="color:var(--red); font-size:1rem;">Access denied</h3>
        <p class="text-sm mt-8" style="color:var(--red);">
          Your account (${escapeHtml(state.user.email || state.user.uid)}) is not on the setup allowlist.
        </p>
        <p class="text-xs mt-16 text-slate">
          To grant access: Firebase Console → Firestore → <code>setupAdmins</code> collection →
          new document → Document ID = <code>${escapeHtml(state.user.uid)}</code> → save with no fields.
        </p>
      </div>
    `;
    return;
  }

  // Check current catalog state so we know whether this is a first run or a re-seed
  const [instSnap, courseSnap] = await Promise.all([
    db.collection('institutions').limit(1).get(),
    db.collection('courses').limit(1).get(),
  ]);
  const alreadySeeded = !instSnap.empty || !courseSnap.empty;

  bodyEl.innerHTML = `
    <div class="card">
      <h3 style="font-size:1rem;">Catalog status</h3>
      <p class="text-sm mt-8 text-slate">
        ${alreadySeeded
          ? 'Firestore already has institutions and/or courses. Re-seeding will overwrite existing catalog documents with the same IDs (applications are not affected).'
          : 'Firestore has no catalog data yet. This will write the August 2026 intake list.'}
      </p>
      <p class="text-sm mt-16">
        <strong>${SEED_INSTITUTIONS.length}</strong> institutions ·
        <strong>${SEED_COURSES.length}</strong> course listings
      </p>
      <button class="btn btn-gold btn-block mt-16" id="run-seed">
        ${alreadySeeded ? 'Re-seed catalog' : 'Seed catalog now'}
      </button>
      <div id="seed-progress" class="mt-16"></div>
    </div>

    <div class="card mt-16">
      <h3 style="font-size:1rem;">Create an institution admin</h3>
      <p class="text-sm mt-8 text-slate">
        Creates a Firebase Auth account and links it to one institution so its staff can log in and review applicants.
      </p>
      <div class="field mt-16">
        <label for="newAdminEmail">Admin email</label>
        <input type="email" id="newAdminEmail" placeholder="admissions@institution.example">
      </div>
      <div class="field">
        <label for="newAdminPassword">Temporary password</label>
        <input type="text" id="newAdminPassword" placeholder="At least 6 characters">
      </div>
      <div class="field">
        <label for="newAdminInst">Institution</label>
        <select id="newAdminInst">
          ${SEED_INSTITUTIONS.map(i => `<option value="${i.id}">${escapeHtml(i.name)}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-outline btn-block" id="create-admin-btn">Create admin account</button>
      <p class="text-xs text-slate mt-8">
        Note: this signs the new account in temporarily to create it, then signs back in as you — you'll briefly
        see the page reload. Share the email/password with that institution's staff afterward.
      </p>
      <div id="admin-create-result" class="mt-16"></div>
    </div>
  `;

  document.getElementById('run-seed').onclick = runSeed;
  document.getElementById('create-admin-btn').onclick = createInstitutionAdmin;
}

async function runSeed() {
  const btn = document.getElementById('run-seed');
  const progressEl = document.getElementById('seed-progress');
  btn.disabled = true;
  btn.textContent = 'Seeding…';
  progressEl.innerHTML = `<div class="flex items-center gap-8"><div class="loading-spin"></div><span class="text-sm text-slate">Writing institutions…</span></div>`;

  try {
    // Firestore batches cap at 500 writes — chunk to be safe
    const chunks = [];
    let batch = db.batch();
    let count = 0;

    SEED_INSTITUTIONS.forEach((inst) => {
      const ref = db.collection('institutions').doc(inst.id);
      batch.set(ref, inst);
      count++;
      if (count === 450) { chunks.push(batch); batch = db.batch(); count = 0; }
    });

    SEED_COURSES.forEach((course, i) => {
      const ref = db.collection('courses').doc(`course-${i}`);
      batch.set(ref, course);
      count++;
      if (count === 450) { chunks.push(batch); batch = db.batch(); count = 0; }
    });

    chunks.push(batch);

    for (let i = 0; i < chunks.length; i++) {
      progressEl.innerHTML = `<div class="flex items-center gap-8"><div class="loading-spin"></div><span class="text-sm text-slate">Writing batch ${i + 1} of ${chunks.length}…</span></div>`;
      await chunks[i].commit();
    }

    progressEl.innerHTML = `
      <div class="card" style="background:var(--green-bg); border-color:var(--green);">
        <p class="text-sm" style="color:var(--green);">
          ✓ Seeded ${SEED_INSTITUTIONS.length} institutions and ${SEED_COURSES.length} courses.
          Reload the app (without #setup) to see live data.
        </p>
      </div>`;
    btn.textContent = 'Re-seed catalog';
    btn.disabled = false;

    // Refresh local catalog cache too
    await loadCatalog();
  } catch (err) {
    progressEl.innerHTML = `<p class="field-error">Seeding failed: ${escapeHtml(err.message)}</p>`;
    btn.disabled = false;
    btn.textContent = 'Retry seed';
  }
}

async function createInstitutionAdmin() {
  const email = document.getElementById('newAdminEmail').value.trim();
  const password = document.getElementById('newAdminPassword').value;
  const institutionId = document.getElementById('newAdminInst').value;
  const resultEl = document.getElementById('admin-create-result');
  const btn = document.getElementById('create-admin-btn');

  if (!email || !password || password.length < 6) {
    resultEl.innerHTML = `<p class="field-error">Enter a valid email and a password of at least 6 characters.</p>`;
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creating…';

  // Remember the currently signed-in setup admin so we can restore the session
  const setupEmail = state.user.email;
  const setupUid = state.user.uid;

  try {
    // Creating a user via client SDK signs in as that new user — this is a
    // known Firebase quirk. We use a secondary app instance so the setup
    // admin's session is never disturbed.
    let secondaryApp = firebase.apps.find(a => a.name === 'secondary');
    if (!secondaryApp) {
      secondaryApp = firebase.initializeApp(firebase.app().options, 'secondary');
    }
    const secondaryAuth = secondaryApp.auth();
    const cred = await secondaryAuth.createUserWithEmailAndPassword(email, password);
    const newUid = cred.user.uid;
    await secondaryAuth.signOut();

    // Write the institutionAdmins doc using the primary (setup admin) session,
    // which is unaffected since we used the secondary app for account creation
    await db.collection('institutionAdmins').doc(newUid).set({ institutionId, email });

    resultEl.innerHTML = `
      <div class="card" style="background:var(--green-bg); border-color:var(--green);">
        <p class="text-sm" style="color:var(--green);">
          ✓ Admin account created for ${escapeHtml(email)} → ${escapeHtml(institutionName(institutionId))}.
          Share these credentials with them directly.
        </p>
      </div>`;
    document.getElementById('newAdminEmail').value = '';
    document.getElementById('newAdminPassword').value = '';
  } catch (err) {
    resultEl.innerHTML = `<p class="field-error">Could not create admin: ${escapeHtml(err.message.replace('Firebase: ', ''))}</p>`;
  }
  btn.disabled = false;
  btn.textContent = 'Create admin account';
}
