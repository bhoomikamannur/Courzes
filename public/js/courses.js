// ═══════════════════════════════════════════════════
//  Courzes — Course Interactions (courses.js)
//  Handles: View, Add, Edit, Delete modals + API calls
// ═══════════════════════════════════════════════════

// ── Modal helpers ─────────────────────────────────
function showModal(id)  { document.getElementById(id)?.classList.add('show'); }
function hideModal(id)  { document.getElementById(id)?.classList.remove('show'); }

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('show');
  });
});

// ── Escape key closes all modals ──────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
  }
});

// ═══════════════════════════════════════════════════
//  VIEW DETAIL MODAL
// ═══════════════════════════════════════════════════
const detailModal = document.getElementById('detailModal');
const detailBody  = document.getElementById('detailBody');
const detailClose = document.getElementById('detailClose');

detailClose?.addEventListener('click', () => hideModal('detailModal'));

// Status labels
const statusLabel = { enroll: 'Enroll', ongoing: 'Ongoing', completed: 'Completed' };

// Build detail modal content
function renderDetail(course) {
  detailBody.innerHTML = `
    <div class="detail-header">
      <div class="detail-code">${esc(course.code)}</div>
      <div class="detail-title">${esc(course.title)}</div>
      <div class="detail-meta">
        <span>👤 ${esc(course.professor || '—')}</span>
        <span>🏛 ${esc(course.branch || '—')}</span>
        <span>📅 Semester ${esc(String(course.semester || '—'))}</span>
        <span>⭐ ${course.credits || 0} credits</span>
      </div>
    </div>
    <div class="detail-section">
      <label>Details</label>
      <p>${esc(course.details || 'No details provided.')}</p>
    </div>
    <div class="detail-status-row">
      <label>Enroll Status</label>
      <div class="status-toggle-group" id="detailStatusGroup">
        ${['enroll','ongoing','completed'].map(s => `
          <button type="button"
            class="status-toggle-btn ${s === course.status ? 'active-' + s : ''}"
            data-value="${s}"
            data-id="${course.id}">
            ${statusLabel[s]}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // Wire status toggle inside detail modal
  detailBody.querySelectorAll('#detailStatusGroup .status-toggle-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const newStatus = btn.dataset.value;
      const id = btn.dataset.id;
      await apiUpdateCourse(id, { status: newStatus });
      // Update UI
      detailBody.querySelectorAll('#detailStatusGroup .status-toggle-btn').forEach(b => {
        b.className = 'status-toggle-btn';
        if (b.dataset.value === newStatus) b.classList.add('active-' + newStatus);
      });
      // Remove card from dashboard if status changed away from "ongoing"
      if (newStatus !== 'ongoing') {
        removeCardFromDOM(id);
      } else {
        updateCardStatus(id, newStatus);
      }
    });
  });
}

// Open view modal when "View" / "View Details" button clicked
document.addEventListener('click', async e => {
  const btn = e.target.closest('.view-btn');
  if (!btn) return;
  const id = btn.dataset.id;
  const course = await apiFetchCourse(id);
  if (!course) return;
  renderDetail(course);
  showModal('detailModal');
});

// ═══════════════════════════════════════════════════
//  ADD / EDIT COURSE FORM MODAL
// ═══════════════════════════════════════════════════
const courseFormModal = document.getElementById('courseFormModal');
const courseForm      = document.getElementById('courseForm');
const formTitle       = document.getElementById('formTitle');
const formSubmit      = document.getElementById('formSubmit');
const formClose       = document.getElementById('formClose');
const formCancel      = document.getElementById('formCancel');
const fStatus         = document.getElementById('fStatus');

formClose?.addEventListener('click',  () => hideModal('courseFormModal'));
formCancel?.addEventListener('click', () => hideModal('courseFormModal'));

// Status toggle buttons inside form
document.querySelectorAll('#statusToggleGroup .status-toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.value;
    fStatus.value = val;
    document.querySelectorAll('#statusToggleGroup .status-toggle-btn').forEach(b => {
      b.className = 'status-toggle-btn';
    });
    btn.classList.add('active-' + val);
  });
});

function setStatusToggle(val) {
  fStatus.value = val || 'enroll';
  document.querySelectorAll('#statusToggleGroup .status-toggle-btn').forEach(b => {
    b.className = 'status-toggle-btn';
    if (b.dataset.value === (val || 'enroll')) b.classList.add('active-' + (val || 'enroll'));
  });
}

// Open ADD modal
document.getElementById('addCourseBtn')?.addEventListener('click', () => {
  courseForm.reset();
  document.getElementById('courseId').value = '';
  formTitle.textContent = 'Add Course';
  formSubmit.textContent = 'Add Course';
  setStatusToggle('enroll');
  showModal('courseFormModal');
});

// Open EDIT modal
document.addEventListener('click', async e => {
  const btn = e.target.closest('.edit-btn');
  if (!btn) return;
  const id = btn.dataset.id;
  const course = await apiFetchCourse(id);
  if (!course) return;

  document.getElementById('courseId').value = id;
  document.getElementById('fTitle').value      = course.title || '';
  document.getElementById('fCode').value       = course.code || '';
  document.getElementById('fProfessor').value  = course.professor || '';
  document.getElementById('fBranch').value     = course.branch || '';
  document.getElementById('fSemester').value   = course.semester || '';
  document.getElementById('fCredits').value    = course.credits || '';
  document.getElementById('fDetails').value    = course.details || '';
  setStatusToggle(course.status);

  formTitle.textContent   = 'Edit Course';
  formSubmit.textContent  = 'Save Changes';
  showModal('courseFormModal');
});

// Submit form (add or edit)
courseForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('courseId').value;
  const payload = {
    title:     document.getElementById('fTitle').value.trim(),
    code:      document.getElementById('fCode').value.trim(),
    professor: document.getElementById('fProfessor').value.trim(),
    branch:    document.getElementById('fBranch').value.trim(),
    semester:  document.getElementById('fSemester').value,
    credits:   document.getElementById('fCredits').value,
    details:   document.getElementById('fDetails').value.trim(),
    status:    fStatus.value
  };

  if (id) {
    // EDIT
    const updated = await apiUpdateCourse(id, payload);
    if (updated) {
      updateCardDOM(id, updated);
      hideModal('courseFormModal');
    }
  } else {
    // ADD
    const created = await apiCreateCourse(payload);
    if (created) {
      addCardToDOM(created);
      hideModal('courseFormModal');
      // Update subtitle count
      const subtitle = document.querySelector('.page-subtitle');
      if (subtitle) {
        const cards = document.querySelectorAll('.course-card');
        subtitle.textContent = `${cards.length} course${cards.length !== 1 ? 's' : ''} in your list`;
      }
    }
  }
});

// ═══════════════════════════════════════════════════
//  DELETE MODAL
// ═══════════════════════════════════════════════════
let pendingDeleteId = null;

document.getElementById('deleteCancelBtn')?.addEventListener('click', () => {
  hideModal('deleteModal');
  pendingDeleteId = null;
});

document.addEventListener('click', e => {
  const btn = e.target.closest('.delete-btn');
  if (!btn) return;
  pendingDeleteId = btn.dataset.id;
  showModal('deleteModal');
});

document.getElementById('deleteConfirmBtn')?.addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  const ok = await apiDeleteCourse(pendingDeleteId);
  if (ok) {
    removeCardFromDOM(pendingDeleteId);
    hideModal('deleteModal');
    pendingDeleteId = null;
  }
});

// ═══════════════════════════════════════════════════
//  DOM MANIPULATION HELPERS
// ═══════════════════════════════════════════════════
function updateCardStatus(id, newStatus) {
  const card = document.querySelector(`.course-card[data-id="${id}"]`);
  if (!card) return;
  const badge = card.querySelector('.status-badge');
  if (badge) {
    badge.className = `status-badge status-${newStatus}`;
    badge.textContent = newStatus;
  }
}

function updateCardDOM(id, course) {
  const card = document.querySelector(`.course-card[data-id="${id}"]`);
  if (!card) return;
  card.querySelector('.course-code').textContent = course.code;
  card.querySelector('.course-title').textContent = course.title;
  const badge = card.querySelector('.status-badge');
  if (badge) { badge.className = `status-badge status-${course.status}`; badge.textContent = course.status; }
  const meta = card.querySelector('.course-meta');
  if (meta) {
    meta.innerHTML = `
      <span>👤 ${esc(course.professor || '—')}</span>
      <span>📅 Sem ${esc(String(course.semester || '—'))}</span>
      <span>⭐ ${course.credits} credits</span>`;
  }
  const preview = card.querySelector('.course-details-preview');
  if (preview) {
    const d = course.details || '';
    preview.textContent = d.length > 90 ? d.substring(0, 90) + '…' : d;
  }
  card.dataset.title = course.title.toLowerCase();
}

function addCardToDOM(course) {
  const grid = document.getElementById('courseGrid');
  if (!grid) return;

  // Remove empty state if present
  document.querySelector('.empty-state')?.remove();

  // Create grid if it didn't exist
  let g = grid;
  if (!g) {
    g = document.createElement('div');
    g.className = 'course-grid';
    g.id = 'courseGrid';
    document.querySelector('.main-content').appendChild(g);
  }

  const card = document.createElement('div');
  card.className = 'course-card';
  card.dataset.id = course.id;
  card.dataset.title = course.title.toLowerCase();
  const d = course.details || '';
  const preview = d.length > 90 ? d.substring(0, 90) + '…' : d;

  card.innerHTML = `
    <div class="course-card-header">
      <span class="course-code">${esc(course.code)}</span>
      <span class="status-badge status-${course.status}">${course.status}</span>
    </div>
    <h3 class="course-title">${esc(course.title)}</h3>
    <div class="course-meta">
      <span>👤 ${esc(course.professor || '—')}</span>
      <span>📅 Sem ${esc(String(course.semester || '—'))}</span>
      <span>⭐ ${course.credits} credits</span>
    </div>
    <p class="course-details-preview">${esc(preview)}</p>
    <div class="course-card-actions">
      <button class="btn btn-outline btn-sm view-btn" data-id="${course.id}">View</button>
      <button class="btn btn-outline btn-sm edit-btn" data-id="${course.id}">Edit</button>
      <button class="btn btn-danger-outline btn-sm delete-btn" data-id="${course.id}">Delete</button>
    </div>
  `;
  g.appendChild(card);
}

function removeCardFromDOM(id) {
  const card = document.querySelector(`.course-card[data-id="${id}"]`);
  if (card) {
    card.style.transition = 'opacity 0.2s, transform 0.2s';
    card.style.opacity = '0';
    card.style.transform = 'scale(0.95)';
    setTimeout(() => card.remove(), 200);
  }
}

// ═══════════════════════════════════════════════════
//  API CALLS
// ═══════════════════════════════════════════════════
async function apiFetchCourse(id) {
  try {
    const res = await fetch(`/api/course/${id}`);
    const data = await res.json();
    return data.success ? data.data : null;
  } catch { return null; }
}

async function apiCreateCourse(payload) {
  try {
    const res = await fetch('/api/course', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch { return null; }
}

async function apiUpdateCourse(id, payload) {
  try {
    const res = await fetch(`/api/course/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch { return null; }
}

async function apiDeleteCourse(id) {
  try {
    const res = await fetch(`/api/course/${id}`, { method: 'DELETE' });
    const data = await res.json();
    return data.success;
  } catch { return false; }
}

// ── XSS-safe escaping ────────────────────────────
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
