// ============================================================
// TVET Apply — Application Logic
// ============================================================

const state = {
  user: null,          // firebase auth user
  role: null,          // 'student' | 'admin' | null
  studentProfile: null,
  adminProfile: null,
  route: 'loading',    // current view
  institutions: [],
  courses: [],
};

const $app = document.getElementById('app');

function toast(msg, ms = 3200) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str ?? '';
  return d.innerHTML;
}

// ---------- Boot ----------

async function boot() {
  render(); // loading screen

  auth.onAuthStateChanged(async (user) => {
    state.user = user;

    // #setup is reachable regardless of role — the screen itself checks
    // the setupAdmins allowlist before doing anything destructive.
    if (window.location.hash === '#setup') {
      if (!user) {
        state.route = 'setup-login';
        render();
        return;
      }
      state.route = 'setup';
      render();
      return;
    }

    if (!user) {
      state.role = null;
      state.studentProfile = null;
      state.adminProfile = null;
      state.route = 'landing';
      render();
      return;
    }

    // Determine role: check institutionAdmins first, then students
    try {
      const adminDoc = await db.collection('institutionAdmins').doc(user.uid).get();
      if (adminDoc.exists) {
        state.role = 'admin';
        state.adminProfile = { id: adminDoc.id, ...adminDoc.data() };
        state.route = 'admin-dashboard';
        render();
        return;
      }
      const studentDoc = await db.collection('students').doc(user.uid).get();
      if (studentDoc.exists) {
        state.role = 'student';
        state.studentProfile = { id: studentDoc.id, ...studentDoc.data() };
        state.route = 'student-dashboard';
        render();
      } else {
        // Signed in but no profile yet — finish registration
        state.role = 'student';
        state.route = 'student-onboarding';
        render();
      }
    } catch (err) {
      console.error(err);
      state.route = 'landing';
      render();
    }
  });

  await loadCatalog();

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#setup' && state.user) {
      state.route = 'setup';
      render();
    } else if (window.location.hash === '#setup' && !state.user) {
      state.route = 'setup-login';
      render();
    }
  });
}

async function loadCatalog() {
  try {
    const [instSnap, courseSnap] = await Promise.all([
      db.collection('institutions').get(),
      db.collection('courses').get(),
    ]);
    if (!instSnap.empty) {
      state.institutions = instSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      state.courses = courseSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      // Fall back to local seed data (first run, before seeding Firestore)
      state.institutions = SEED_INSTITUTIONS;
      state.courses = SEED_COURSES.map((c, i) => ({ id: `seed-${i}`, ...c }));
    }
  } catch (err) {
    console.warn('Catalog load failed, using local seed data', err);
    state.institutions = SEED_INSTITUTIONS;
    state.courses = SEED_COURSES.map((c, i) => ({ id: `seed-${i}`, ...c }));
  }
  if (state.route !== 'loading') render();
}

function institutionName(id) {
  const inst = state.institutions.find(i => i.id === id);
  return inst ? inst.name : id;
}

function goto(route, params) {
  state.route = route;
  state.routeParams = params || {};
  window.scrollTo(0, 0);
  render();
}

// ---------- Render dispatcher ----------

function render() {
  switch (state.route) {
    case 'loading': return renderLoading();
    case 'landing': return renderLanding();
    case 'student-signup': return renderStudentAuth('signup');
    case 'student-login': return renderStudentAuth('login');
    case 'student-onboarding': return renderStudentOnboarding();
    case 'admin-login': return renderAdminLogin();
    case 'student-dashboard': return renderStudentDashboard();
    case 'browse': return renderBrowse();
    case 'apply': return renderApplyForm();
    case 'admin-dashboard': return renderAdminDashboard();
    case 'setup': return renderSetup();
    case 'setup-login': return renderSetupLogin();
    default: return renderLanding();
  }
}

function renderLoading() {
  $app.innerHTML = `
    <div class="center-screen">
      <div class="loading-spin"></div>
      <p class="text-slate text-sm">Loading TVET Apply…</p>
    </div>`;
}

// ============================================================
// LANDING
// ============================================================

function renderLanding() {
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
      <div class="topbar-right">
        <button class="topbar-btn" id="btn-admin-login">Institution login</button>
      </div>
    </div>
    <div class="container" style="padding-top:48px;">
      <div class="eyebrow">${escapeHtml(INTAKE_META.department)}</div>
      <h1 style="font-size:2.1rem; margin-top:10px; line-height:1.15;">Apply to Botswana's TVET colleges and brigades — one platform, one guaranteed placement.</h1>
      <p class="text-slate mt-16" style="font-size:1.02rem; max-width:60ch;">
        Browse programmes across every participating institution for the ${escapeHtml(INTAKE_META.intakeName)},
        apply to as many as you qualify for, and let the system handle the rest. The moment one institution
        admits you, your other applications lock automatically — so you always land exactly one place, with
        no risk of double admission or disqualification.
      </p>
      <div class="flex gap-12 mt-24" style="flex-wrap:wrap;">
        <button class="btn btn-gold" id="btn-signup">Create student account</button>
        <button class="btn btn-outline" id="btn-login">I already have an account</button>
      </div>

      <div class="divider"></div>

      <div class="flex gap-16" style="flex-wrap:wrap;">
        <div class="card" style="flex:1; min-width:220px;">
          <div class="eyebrow">Application fee</div>
          <h3 style="margin-top:6px; font-size:1.3rem;">P50.00</h3>
          <p class="text-slate text-sm mt-8">Non-refundable, payable at any public TVET institution — same as applying directly.</p>
        </div>
        <div class="card" style="flex:1; min-width:220px;">
          <div class="eyebrow">Age requirement</div>
          <h3 style="margin-top:6px; font-size:1.3rem;">16–35 years</h3>
          <p class="text-slate text-sm mt-8">Applicants from disadvantaged groups and those with special needs are encouraged to apply.</p>
        </div>
        <div class="card" style="flex:1; min-width:220px;">
          <div class="eyebrow">How placement works</div>
          <h3 style="margin-top:6px; font-size:1.3rem;">First admit wins</h3>
          <p class="text-slate text-sm mt-8">Apply broadly. Your first admission offer is secured automatically; every other pending application locks.</p>
        </div>
      </div>

      <div class="mt-24">
        <button class="btn btn-outline btn-block" id="btn-browse-noauth">Browse programmes without an account</button>
      </div>
    </div>
  `;

  document.getElementById('btn-signup').onclick = () => goto('student-signup');
  document.getElementById('btn-login').onclick = () => goto('student-login');
  document.getElementById('btn-admin-login').onclick = () => goto('admin-login');
  document.getElementById('btn-browse-noauth').onclick = () => goto('browse');
}

// ============================================================
// STUDENT AUTH (email or phone)
// ============================================================

function renderStudentAuth(mode) {
  const isSignup = mode === 'signup';
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
      <div></div>
    </div>
    <div class="container" style="max-width:440px; padding-top:48px;">
      <div class="eyebrow">${isSignup ? 'Create account' : 'Welcome back'}</div>
      <h1 style="font-size:1.6rem; margin-top:8px;">${isSignup ? 'Set up your student account' : 'Log in to your account'}</h1>

      <div class="card mt-24">
        <div class="flex gap-8 mb-16">
          <button class="btn btn-outline btn-sm" id="tab-email" style="flex:1;">Email</button>
          <button class="btn btn-outline btn-sm" id="tab-phone" style="flex:1;">Phone</button>
        </div>

        <div id="auth-form"></div>
        <p class="field-error hidden" id="auth-error"></p>
      </div>

      <p class="text-slate text-sm mt-16" style="text-align:center;">
        ${isSignup ? 'Already have an account?' : "Don't have an account?"}
        <a href="#" id="switch-mode">${isSignup ? 'Log in' : 'Create one'}</a>
      </p>
      <p style="text-align:center;" class="mt-8"><a href="#" id="back-home" class="text-sm text-slate">← Back to home</a></p>
    </div>
  `;

  document.getElementById('switch-mode').onclick = (e) => {
    e.preventDefault();
    goto(isSignup ? 'student-login' : 'student-signup');
  };
  document.getElementById('back-home').onclick = (e) => { e.preventDefault(); goto('landing'); };

  let authMethod = 'email';
  const showEmailForm = () => {
    authMethod = 'email';
    document.getElementById('auth-form').innerHTML = `
      <div class="field">
        <label for="email">Email address</label>
        <input type="email" id="email" placeholder="you@example.com" autocomplete="email">
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input type="password" id="password" placeholder="${isSignup ? 'At least 6 characters' : 'Your password'}" autocomplete="${isSignup ? 'new-password' : 'current-password'}">
      </div>
      <button class="btn btn-primary btn-block" id="submit-email">${isSignup ? 'Create account' : 'Log in'}</button>
    `;
    document.getElementById('submit-email').onclick = handleEmailAuth;
  };
  const showPhoneForm = () => {
    authMethod = 'phone';
    document.getElementById('auth-form').innerHTML = `
      <div class="field">
        <label for="phone">Phone number</label>
        <input type="tel" id="phone" placeholder="+267 7X XXX XXX" autocomplete="tel">
        <p class="field-hint">Include country code, e.g. +267</p>
      </div>
      <div id="recaptcha-container"></div>
      <button class="btn btn-primary btn-block" id="submit-phone">Send verification code</button>
      <div id="otp-section" class="hidden mt-16">
        <div class="field">
          <label for="otp">Verification code</label>
          <input type="text" id="otp" placeholder="6-digit code" inputmode="numeric">
        </div>
        <button class="btn btn-gold btn-block" id="submit-otp">Verify & continue</button>
      </div>
    `;
    document.getElementById('submit-phone').onclick = handlePhoneAuthStart;
  };

  document.getElementById('tab-email').onclick = showEmailForm;
  document.getElementById('tab-phone').onclick = showPhoneForm;
  showEmailForm();

  function showError(msg) {
    const el = document.getElementById('auth-error');
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  async function handleEmailAuth() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password) return showError('Please fill in both fields.');
    try {
      if (isSignup) {
        await auth.createUserWithEmailAndPassword(email, password);
      } else {
        await auth.signInWithEmailAndPassword(email, password);
      }
      // onAuthStateChanged handles routing
    } catch (err) {
      showError(err.message.replace('Firebase: ', ''));
    }
  }

  let confirmationResult = null;
  async function handlePhoneAuthStart() {
    const phone = document.getElementById('phone').value.trim();
    if (!phone.startsWith('+')) return showError('Include country code, e.g. +267.');
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', { size: 'invisible' });
      }
      confirmationResult = await auth.signInWithPhoneNumber(phone, window.recaptchaVerifier);
      document.getElementById('otp-section').classList.remove('hidden');
      toast('Verification code sent.');
    } catch (err) {
      showError(err.message.replace('Firebase: ', ''));
    }
  }

  document.addEventListener('click', function otpHandler(e) {
    if (e.target && e.target.id === 'submit-otp') {
      const code = document.getElementById('otp').value.trim();
      if (!confirmationResult) return;
      confirmationResult.confirm(code).catch(err => showError(err.message.replace('Firebase: ', '')));
    }
  }, { once: false });
}

// ============================================================
// STUDENT ONBOARDING (profile completion after auth)
// ============================================================

function renderStudentOnboarding() {
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
      <button class="topbar-btn" id="signout">Sign out</button>
    </div>
    <div class="container" style="max-width:520px; padding-top:40px;">
      <div class="eyebrow">One last step</div>
      <h1 style="font-size:1.6rem; margin-top:8px;">Complete your student profile</h1>
      <p class="text-slate text-sm mt-8">This information is shared with institutions when you apply.</p>

      <div class="card mt-24">
        <div class="field">
          <label for="fullName">Full name (as on Omang)</label>
          <input type="text" id="fullName" placeholder="e.g. Kagiso Motswana">
        </div>
        <div class="field">
          <label for="omang">Omang number</label>
          <input type="text" id="omang" placeholder="e.g. 123456789">
        </div>
        <div class="field">
          <label for="dob">Date of birth</label>
          <input type="date" id="dob">
        </div>
        <div class="field">
          <label for="phone2">Contact phone number</label>
          <input type="tel" id="phone2" placeholder="+267 7X XXX XXX">
        </div>
        <div class="field">
          <label for="highestQual">Highest qualification</label>
          <select id="highestQual">
            <option value="">Select…</option>
            <option>Junior Certificate / NCQF Level II (BGCSE)</option>
            <option>NCQF Certificate Level III</option>
            <option>Other equivalent</option>
          </select>
        </div>
        <button class="btn btn-gold btn-block mt-16" id="save-profile">Save and continue</button>
        <p class="field-error hidden" id="onboard-error"></p>
      </div>
    </div>
  `;

  document.getElementById('signout').onclick = () => auth.signOut();

  document.getElementById('save-profile').onclick = async () => {
    const fullName = document.getElementById('fullName').value.trim();
    const omang = document.getElementById('omang').value.trim();
    const dob = document.getElementById('dob').value;
    const phone2 = document.getElementById('phone2').value.trim();
    const highestQual = document.getElementById('highestQual').value;
    const errEl = document.getElementById('onboard-error');

    if (!fullName || !omang || !dob || !highestQual) {
      errEl.textContent = 'Please fill in all fields.';
      errEl.classList.remove('hidden');
      return;
    }

    // Age check (16-35 per DTVET requirement)
    const age = Math.floor((Date.now() - new Date(dob).getTime()) / 3.15576e10);
    if (age < 16 || age > 35) {
      errEl.textContent = `Applicants must be between 16–35 years old (calculated age: ${age}).`;
      errEl.classList.remove('hidden');
      return;
    }

    try {
      await db.collection('students').doc(state.user.uid).set({
        fullName, omang, dob, phone: phone2, highestQual,
        email: state.user.email || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      state.studentProfile = { id: state.user.uid, fullName, omang, dob, phone: phone2, highestQual };
      state.role = 'student';
      goto('student-dashboard');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  };
}

// ============================================================
// ADMIN LOGIN
// ============================================================

function renderAdminLogin() {
  $app.innerHTML = `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
      <div></div>
    </div>
    <div class="container" style="max-width:420px; padding-top:48px;">
      <div class="eyebrow">Institution access</div>
      <h1 style="font-size:1.5rem; margin-top:8px;">Institution admin login</h1>
      <p class="text-slate text-sm mt-8">Accounts are provisioned by TVET Apply. Contact your platform administrator if you need access.</p>

      <div class="card mt-24">
        <div class="field">
          <label for="aEmail">Email address</label>
          <input type="email" id="aEmail" autocomplete="email">
        </div>
        <div class="field">
          <label for="aPassword">Password</label>
          <input type="password" id="aPassword" autocomplete="current-password">
        </div>
        <button class="btn btn-primary btn-block" id="admin-submit">Log in</button>
        <p class="field-error hidden" id="admin-error"></p>
      </div>
      <p style="text-align:center;" class="mt-16"><a href="#" id="back-home2" class="text-sm text-slate">← Back to home</a></p>
    </div>
  `;
  document.getElementById('back-home2').onclick = (e) => { e.preventDefault(); goto('landing'); };
  document.getElementById('admin-submit').onclick = async () => {
    const email = document.getElementById('aEmail').value.trim();
    const password = document.getElementById('aPassword').value;
    const errEl = document.getElementById('admin-error');
    try {
      await auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      errEl.textContent = err.message.replace('Firebase: ', '');
      errEl.classList.remove('hidden');
    }
  };
}

boot();
