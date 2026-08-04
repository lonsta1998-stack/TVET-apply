// ============================================================
// ADMIN DASHBOARD
// ============================================================

function topbarAdmin() {
  return `
    <div class="topbar">
      <div class="topbar-brand"><span class="mark">TA</span> TVET Apply — Admin</div>
      <div class="topbar-right">
        <span class="topbar-user">${escapeHtml(institutionName(state.adminProfile?.institutionId) || '')}</span>
        <button class="topbar-btn" id="signout">Sign out</button>
      </div>
    </div>`;
}

async function renderAdminDashboard() {
  const institutionId = state.adminProfile?.institutionId;
  $app.innerHTML = `
    ${topbarAdmin()}
    <div class="container-wide" style="padding-top:28px;">
      <div class="eyebrow">${escapeHtml(institutionName(institutionId))}</div>
      <h1 style="font-size:1.6rem; margin-top:6px;">Applicant review</h1>
      <p class="text-slate text-sm mt-8">Applications to your institution. Admitting a student automatically locks their other pending applications elsewhere.</p>

      <div class="flex gap-8 mt-16" id="status-filters" style="flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" data-filter="pending">Pending</button>
        <button class="btn btn-outline btn-sm" data-filter="admitted">Admitted</button>
        <button class="btn btn-outline btn-sm" data-filter="rejected">Rejected</button>
        <button class="btn btn-outline btn-sm" data-filter="locked">Locked</button>
        <button class="btn btn-outline btn-sm" data-filter="all">All</button>
      </div>

      <div id="admin-app-list" class="mt-16"><div class="center-screen" style="min-height:20vh;"><div class="loading-spin"></div></div></div>
    </div>
  `;
  document.getElementById('signout').onclick = () => auth.signOut();

  let currentFilter = 'pending';
  const filterBtns = document.querySelectorAll('#status-filters button');
  filterBtns.forEach(btn => {
    btn.onclick = () => {
      currentFilter = btn.getAttribute('data-filter');
      filterBtns.forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      loadApplications(currentFilter);
    };
  });
  filterBtns[0].classList.add('btn-primary');

  async function loadApplications(filter) {
    const listEl = document.getElementById('admin-app-list');
    listEl.innerHTML = `<div class="center-screen" style="min-height:20vh;"><div class="loading-spin"></div></div>`;

    let query = db.collection('applications').where('institutionId', '==', institutionId);
    if (filter !== 'all') query = query.where('status', '==', filter);

    const snap = await query.get();
    const apps = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));

    if (apps.length === 0) {
      listEl.innerHTML = `<div class="card" style="text-align:center; padding:32px;"><p class="text-slate">No ${filter === 'all' ? '' : filter} applications.</p></div>`;
      return;
    }

    listEl.innerHTML = apps.map(a => `
      <div class="card mb-16">
        <div class="flex justify-between items-start gap-12" style="flex-wrap:wrap;">
          <div>
            <h3 style="font-size:1.02rem;">${escapeHtml(a.studentName)}</h3>
            <p class="text-slate text-sm mt-8">${escapeHtml(a.courseName)} · ${escapeHtml(a.level)}</p>
            <p class="text-xs text-slate mt-8">Applied ${a.createdAtDisplay || ''} · Ref: ${a.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <div class="flex-col" style="align-items:flex-end; gap:8px;">
            ${stampFor(a.status)}
            ${a.status === 'pending' ? `
              <div class="flex gap-8">
                <button class="btn btn-gold btn-sm" data-admit="${a.id}">Admit</button>
                <button class="btn btn-danger btn-sm" data-reject="${a.id}">Reject</button>
              </div>` : ''}
          </div>
        </div>
      </div>
    `).join('');

    apps.forEach(a => {
      const admitBtn = listEl.querySelector(`[data-admit="${a.id}"]`);
      const rejectBtn = listEl.querySelector(`[data-reject="${a.id}"]`);
      if (admitBtn) admitBtn.onclick = () => confirmAdmit(a, () => loadApplications(currentFilter));
      if (rejectBtn) rejectBtn.onclick = () => rejectApplication(a, () => loadApplications(currentFilter));
    });
  }

  loadApplications('pending');
}

function confirmAdmit(app, onDone) {
  if (!confirm(`Admit ${app.studentName} to ${app.courseName}? This will automatically lock all of their other pending applications at other institutions.`)) return;
  admitStudent(app, onDone);
}

// ------------------------------------------------------------
// CORE LOGIC: admitting a student atomically locks every other
// pending/locked application that student holds elsewhere.
// This is the "one admission only" rule made real.
// ------------------------------------------------------------
async function admitStudent(app, onDone) {
  try {
    await db.runTransaction(async (tx) => {
      const appRef = db.collection('applications').doc(app.id);
      const appSnap = await tx.get(appRef);
      if (!appSnap.exists || appSnap.data().status !== 'pending') {
        throw new Error('This application is no longer pending — it may have already been actioned.');
      }

      // Find all other applications by this student that are still pending
      const siblingsSnap = await db.collection('applications')
        .where('studentId', '==', app.studentId)
        .where('status', '==', 'pending')
        .get();

      // Guard: if the student is somehow already admitted elsewhere, abort
      const admittedElsewhereSnap = await db.collection('applications')
        .where('studentId', '==', app.studentId)
        .where('status', '==', 'admitted')
        .get();
      if (!admittedElsewhereSnap.empty) {
        throw new Error('This student already holds a confirmed admission elsewhere.');
      }

      // Admit this one
      tx.update(appRef, { status: 'admitted', decidedAt: firebase.firestore.FieldValue.serverTimestamp() });

      // Lock every other pending application (including at this same institution, if any)
      siblingsSnap.docs.forEach(docSnap => {
        if (docSnap.id === app.id) return;
        tx.update(docSnap.ref, { status: 'locked', lockedAt: firebase.firestore.FieldValue.serverTimestamp() });
      });
    });

    toast(`${app.studentName} admitted. Other applications locked.`);
    onDone();
  } catch (err) {
    toast('Could not admit: ' + err.message);
  }
}

async function rejectApplication(app, onDone) {
  if (!confirm(`Reject ${app.studentName}'s application to ${app.courseName}?`)) return;
  try {
    await db.collection('applications').doc(app.id).update({
      status: 'rejected',
      decidedAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    toast('Application rejected.');
    onDone();
  } catch (err) {
    toast('Could not reject: ' + err.message);
  }
}
