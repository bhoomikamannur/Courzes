// ── Sidenav ──────────────────────────────────────
const sidenav      = document.getElementById('sidenav');
const overlay      = document.getElementById('sidenavOverlay');
const hamburger    = document.getElementById('hamburger');
const sidenavClose = document.getElementById('sidenavClose');

function openSidenav() {
  sidenav?.classList.add('open');
  overlay?.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeSidenav() {
  sidenav?.classList.remove('open');
  overlay?.classList.remove('show');
  document.body.style.overflow = '';
}

hamburger?.addEventListener('click', openSidenav);
sidenavClose?.addEventListener('click', closeSidenav);
overlay?.addEventListener('click', closeSidenav);

// ── Enrolled courses dropdown in sidenav ─────────
const enrolledToggle = document.getElementById('enrolledToggle');
const enrolledSub    = document.getElementById('enrolledSub');

enrolledToggle?.addEventListener('click', () => {
  const li = enrolledToggle.closest('.nav-expandable');
  li.classList.toggle('expanded');
});

// ── Search filter ─────────────────────────────────
const searchInput = document.getElementById('searchInput');
const courseGrid  = document.getElementById('courseGrid');

searchInput?.addEventListener('input', () => {
  const q = searchInput.value.toLowerCase().trim();
  courseGrid?.querySelectorAll('.course-card').forEach(card => {
    const title = card.dataset.title || '';
    card.classList.toggle('hidden', q.length > 0 && !title.includes(q));
  });
});

// ── Flash message auto-dismiss ────────────────────
document.querySelectorAll('.alert').forEach(el => {
  setTimeout(() => {
    el.style.transition = 'opacity 0.5s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 500);
  }, 4000);
});
