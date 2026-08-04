// ============================================================
// STUDENT DASHBOARD
// ============================================================

function topbarStudent() {
  return `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
      <div class="topbar-right">
        <span class="topbar-user">${escapeHtml(state.studentProfile?.fullName || '')}</span>
        <button class="topbar-btn" id="signout">Sign out</button>
      </div>
    </div>`;
}

function bindSignout() {
  const btn = document.getElementById('signout');
  if (btn) btn.onclick = () => auth.signOut();
}

async function renderStudentDashboard() {
  $app.innerHTML = `
    ${topbarStudent()}
    <div class="container" style="padding-top:32px;">
      <div class="flex justify-between items-center" style="flex-wrap:wrap; gap:12px;">
        <div>
          <div class="eyebrow">${escapeHtml(INTAKE_META.intakeName)}</div>
          <h1 style="font-size:1.7rem; margin-top:6px;">My applications</h1>
        </div>
        <button class="btn btn-gold" id="btn-browse">Browse programmes</button>
      </div>
      <div id="app-list" class="mt-24"><div class="center-screen" style="min-height:20vh;"><div class="loading-spin"></div></div></div>
    </div>
  `;
  bindSignout();
  document.getElementById('btn-browse').onclick = () => goto('browse');

  const snap = await db.collection('applications')
    .where('studentId', '==', state.user.uid)
    .get();

  const apps = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));

  const listEl = document.getElementById('app-list');

  const hasAdmitted = apps.some(a => a.status === 'admitted');

  if (apps.length === 0) {
    listEl.innerHTML = `
      <div class="card" style="text-align:center; padding:40px 20px;">
        <h3>No applications yet</h3>
        <p class="text-slate text-sm mt-8">Browse open programmes and apply to as many institutions as you qualify for.</p>
        <button class="btn btn-gold mt-16" id="btn-browse-2">Browse programmes</button>
      </div>`;
    document.getElementById('btn-browse-2').onclick = () => goto('browse');
    return;
  }

  listEl.innerHTML = `
    ${hasAdmitted ? `
      <div class="card mb-16" style="border-color:var(--green); background:var(--green-bg);">
        <div class="flex items-center gap-8">
          <span class="stamp stamp-admitted">Admitted</span>
          <p style="font-weight:600; color:var(--green);">You have a confirmed placement.</p>
        </div>
        <p class="text-sm mt-8" style="color:var(--green);">Your other pending applications have been automatically locked — you don't need to do anything further.</p>
      </div>` : ''
    }
    ${apps.map(appToLedgerRow).join('')}
  `;

  apps.forEach(a => {
    const withdrawBtn = document.getElementById(`withdraw-${a.id}`);
    if (withdrawBtn) withdrawBtn.onclick = () => withdrawApplication(a);
  });
}

function stampFor(status) {
  const map = {
    pending: ['stamp-pending', 'Pending review'],
    admitted: ['stamp-admitted', 'Admitted'],
    rejected: ['stamp-rejected', 'Not admitted'],
    locked: ['stamp-locked', 'Locked — placed elsewhere'],
    withdrawn: ['stamp-withdrawn', 'Withdrawn'],
  };
  const [cls, label] = map[status] || map.pending;
  return `<span class="stamp ${cls}">${label}</span>`;
}

function appToLedgerRow(a) {
  const canWithdraw = a.status === 'pending';
  return `
    <div class="card mb-16">
      <div class="flex justify-between items-start gap-12" style="flex-wrap:wrap;">
        <div>
          <h3 style="font-size:1.05rem;">${escapeHtml(a.courseName)}</h3>
          <p class="text-slate text-sm mt-8">${escapeHtml(institutionName(a.institutionId))} · ${escapeHtml(a.level)}</p>
          <p class="text-xs text-slate mt-8">Applied ${a.createdAtDisplay || ''} · Ref: ${a.id.slice(0, 8).toUpperCase()}</p>
        </div>
        <div class="flex-col" style="align-items:flex-end; gap:8px;">
          ${stampFor(a.status)}
          ${canWithdraw ? `<button class="btn btn-outline btn-sm" id="withdraw-${a.id}">Withdraw</button>` : ''}
        </div>
      </div>
    </div>
  `;
}

async function withdrawApplication(app) {
  if (!confirm(`Withdraw your application to ${app.courseName} at ${institutionName(app.institutionId)}?`)) return;
  try {
    await db.collection('applications').doc(app.id).update({ status: 'withdrawn' });
    toast('Application withdrawn.');
    renderStudentDashboard();
  } catch (err) {
    toast('Could not withdraw: ' + err.message);
  }
}

// ============================================================
// BROWSE PROGRAMMES
// ============================================================

function renderBrowse() {
  const isAuthed = !!state.user && state.role === 'student';
  $app.innerHTML = `
    ${isAuthed ? topbarStudent() : `
      <div class="topbar">
        <div class="topbar-brand"><span class="mark">TA</span> TVET Apply</div>
        <button class="topbar-btn" id="btn-login-top">Log in to apply</button>
      </div>`}
    <div class="container-wide" style="padding-top:28px;">
      <div class="flex justify-between items-center" style="flex-wrap:wrap; gap:12px;">
        <div>
          <div class="eyebrow">${escapeHtml(INTAKE_META.intakeName)}</div>
          <h1 style="font-size:1.6rem; margin-top:6px;">Browse programmes</h1>
        </div>
        ${isAuthed ? `<button class="btn btn-outline btn-sm" id="btn-my-apps">My applications</button>` : ''}
      </div>

      <div class="card mt-16" style="padding:16px;">
        <div class="flex gap-12" style="flex-wrap:wrap;">
          <input type="text" id="search-box" placeholder="Search by course or institution…" style="flex:2; min-width:200px; padding:10px 12px; border:1.5px solid var(--line-strong); border-radius:6px;">
          <select id="filter-level" style="flex:1; min-width:140px; padding:10px 12px; border:1.5px solid var(--line-strong); border-radius:6px;">
            <option value="">All levels</option>
            <option value="NCQF III">NCQF III</option>
            <option value="NCQF IV">NCQF IV</option>
            <option value="NCC">NCC</option>
          </select>
        </div>
      </div>

      <div id="course-list" class="mt-16"></div>
    </div>
  `;

  if (isAuthed) {
    bindSignout();
    document.getElementById('btn-my-apps').onclick = () => goto('student-dashboard');
  } else {
    document.getElementById('btn-login-top').onclick = () => goto('student-login');
  }

  const searchBox = document.getElementById('search-box');
  const levelFilter = document.getElementById('filter-level');
  searchBox.oninput = renderCourseList;
  levelFilter.onchange = renderCourseList;
  renderCourseList();

  function renderCourseList() {
    const q = searchBox.value.trim().toLowerCase();
    const lvl = levelFilter.value;
    const listEl = document.getElementById('course-list');

    let rows = state.courses.filter(c => {
      const instName = institutionName(c.institutionId).toLowerCase();
      const matchesQ = !q || c.course.toLowerCase().includes(q) || instName.includes(q);
      const matchesLvl = !lvl || (c.levels || []).includes(lvl);
      return matchesQ && matchesLvl;
    });

    if (rows.length === 0) {
      listEl.innerHTML = `<div class="card" style="text-align:center; padding:32px;"><p class="text-slate">No programmes match your search.</p></div>`;
      return;
    }

    listEl.innerHTML = rows.map(c => `
      <div class="card mb-16">
        <div class="flex justify-between items-start gap-12" style="flex-wrap:wrap;">
          <div>
            <h3 style="font-size:1.05rem;">${escapeHtml(c.course)}</h3>
            <p class="text-slate text-sm mt-8">${escapeHtml(institutionName(c.institutionId))}</p>
            <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
              ${(c.levels || []).map(l => `<span class="stamp stamp-pending" style="font-size:0.68rem;">${escapeHtml(l)}</span>`).join('')}
            </div>
          </div>
          <button class="btn btn-gold btn-sm" data-course-id="${c.id}" data-inst-id="${c.institutionId}">Apply</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('button[data-course-id]').forEach(btn => {
      btn.onclick = () => {
        const courseId = btn.getAttribute('data-course-id');
        const course = state.courses.find(c => c.id === courseId);
        if (!isAuthed) {
          toast('Please log in or create an account to apply.');
          goto('student-login');
          return;
        }
        goto('apply', { course });
      };
    });
  }
}

// ============================================================
// APPLY FORM
// ============================================================

function renderApplyForm() {
  const course = state.routeParams?.course;
  if (!course) return goto('browse');

  $app.innerHTML = `
    ${topbarStudent()}
    <div class="container" style="max-width:560px; padding-top:32px;">
      <a href="#" id="back-browse" class="text-sm text-slate">← Back to programmes</a>
      <div class="eyebrow mt-16">Application</div>
      <h1 style="font-size:1.5rem; margin-top:6px;">${escapeHtml(course.course)}</h1>
      <p class="text-slate text-sm mt-8">${escapeHtml(institutionName(course.institutionId))}</p>

      <div class="card mt-24">
        <div class="field">
          <label for="applyLevel">Programme level</label>
          <select id="applyLevel">
            ${(course.levels || []).map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('')}
          </select>
        </div>

        <div class="divider"></div>

        <p class="text-sm text-slate mb-8"><strong>Applicant:</strong> ${escapeHtml(state.studentProfile?.fullName || '')}</p>
        <p class="text-sm text-slate mb-16"><strong>Omang:</strong> ${escapeHtml(state.studentProfile?.omang || '')}</p>

        <div class="card" style="background:var(--amber-bg); border-color:var(--amber);">
          <p class="text-sm" style="color:var(--amber);">
            Application fee: <strong>${escapeHtml(INTAKE_META.applicationFee)}</strong>.
            Pay at any public TVET institution and keep proof of payment — you'll be asked to upload it after applying.
          </p>
        </div>

        <button class="btn btn-gold btn-block mt-16" id="submit-application">Submit application</button>
        <p class="field-error hidden" id="apply-error"></p>
      </div>
    </div>
  `;

  bindSignout();
  document.getElementById('back-browse').onclick = (e) => { e.preventDefault(); goto('browse'); };

  document.getElementById('submit-application').onclick = async () => {
    const level = document.getElementById('applyLevel').value;
    const errEl = document.getElementById('apply-error');
    const btn = document.getElementById('submit-application');
    btn.disabled = true;
    btn.textContent = 'Submitting…';

    try {
      // Prevent duplicate application to the exact same course+institution+level
      const dupCheck = await db.collection('applications')
        .where('studentId', '==', state.user.uid)
        .where('institutionId', '==', course.institutionId)
        .where('courseId', '==', course.id)
        .get();
      const alreadyApplied = dupCheck.docs.some(d => !['withdrawn', 'rejected'].includes(d.data().status));
      if (alreadyApplied) {
        errEl.textContent = 'You have already applied to this programme.';
        errEl.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Submit application';
        return;
      }

      // Block new applications if student is already admitted somewhere
      const admittedCheck = await db.collection('applications')
        .where('studentId', '==', state.user.uid)
        .where('status', '==', 'admitted')
        .get();
      if (!admittedCheck.empty) {
        errEl.textContent = 'You already hold a confirmed admission and cannot submit new applications.';
        errEl.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Submit application';
        return;
      }

      await db.collection('applications').add({
        studentId: state.user.uid,
        studentName: state.studentProfile.fullName,
        institutionId: course.institutionId,
        courseId: course.id,
        courseName: course.course,
        level,
        status: 'pending',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        createdAtMs: Date.now(),
        createdAtDisplay: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      });

      toast('Application submitted.');
      goto('student-dashboard');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = 'Submit application';
    }
  };
}
