// ── Init ──
document.getElementById('year').textContent = new Date().getFullYear();
const today = new Date().toISOString().split('T')[0];
let nextId = 1;
let activeFilter = 'all';

const defaultEvents = [
  { name: "Tech Summit 2025",   date: "2025-08-15", category: "Technology", desc: "Annual technology conference featuring the latest innovations in AI and cloud computing." },
  { name: "Music Gala Night",   date: "2025-07-04", category: "Music",      desc: "An enchanting evening of live classical and contemporary music performances." },
  { name: "Startup Expo",       date: "2024-11-20", category: "Business",   desc: "Showcase of emerging startups and networking opportunities for investors." },
  { name: "Art & Culture Fair", date: "2025-09-10", category: "Art",        desc: "Celebrating local artists with exhibitions, workshops, and live demonstrations." },
  { name: "AI Workshop",        date: "2025-10-05", category: "Education",  desc: "Hands-on workshop covering machine learning fundamentals and practical applications." },
  { name: "City Marathon",      date: "2024-12-01", category: "Sports",     desc: "Annual city marathon with 5K, 10K, and full marathon categories open to all." },
];

// ── LocalStorage ──
function loadEvents() {
  try {
    const stored = localStorage.getItem('eh_events');
    if (stored) {
      const parsed = JSON.parse(stored);
      nextId = Math.max(...parsed.map(e => e.id), 0) + 1;
      return parsed;
    }
  } catch (_) {}
  return defaultEvents.map(e => ({ ...e, id: nextId++ }));
}

function saveEvents() {
  localStorage.setItem('eh_events', JSON.stringify(events));
}

let events = loadEvents();

// ── Toast ──
let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = 'toast hidden', 3000);
}

// ── Stats ──
function updateStats() {
  const upcoming = events.filter(e => e.date >= today).length;
  const past     = events.filter(e => e.date < today).length;
  document.getElementById('totalCount').textContent    = events.length;
  document.getElementById('upcomingCount').textContent = upcoming;
  document.getElementById('pastCount').textContent     = past;
}

// ── Helpers ──
function sortEvents(arr) {
  return [...arr].sort((a, b) => new Date(a.date) - new Date(b.date));
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[+m - 1]} ${d}, ${y}`;
}

// ── Render ──
function renderEvents(list) {
  const container = document.getElementById('eventList');
  container.innerHTML = '';

  if (!list.length) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <p>No events found.</p>
      </div>`;
    return;
  }

  list.forEach((ev, i) => {
    const isPast = ev.date < today;
    const card = document.createElement('div');
    card.className = `event-card ${isPast ? 'past' : 'upcoming'}`;
    card.style.animationDelay = `${i * 0.06}s`;
    card.innerHTML = `
      <div class="card-top">
        <span class="event-card-title">${ev.name}</span>
        <span class="badge badge-${ev.category}">${ev.category}</span>
      </div>
      <div class="card-date">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        ${formatDate(ev.date)}
        <span class="status-pill ${isPast ? 'past' : 'upcoming'}">${isPast ? 'Past' : 'Upcoming'}</span>
      </div>
      <p class="card-desc">${ev.desc}</p>
      <button class="btn-delete" data-id="${ev.id}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
          <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
        </svg>
        Delete
      </button>`;
    container.appendChild(card);
  });

  container.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteEvent(+btn.dataset.id));
  });
}

// ── Filter + Search ──
function applyFilters() {
  const query  = document.getElementById('searchInput').value.toLowerCase().trim();
  let filtered = sortEvents(events);

  if (activeFilter === 'upcoming') filtered = filtered.filter(e => e.date >= today);
  if (activeFilter === 'past')     filtered = filtered.filter(e => e.date < today);

  if (query) {
    filtered = filtered.filter(e =>
      e.name.toLowerCase().includes(query) ||
      e.date.includes(query) ||
      e.category.toLowerCase().includes(query)
    );
  }

  renderEvents(filtered);
  updateStats();
}

// ── Delete ──
function deleteEvent(id) {
  const ev = events.find(e => e.id === id);
  events = events.filter(e => e.id !== id);
  saveEvents();
  applyFilters();
  if (ev) showToast(`"${ev.name}" deleted.`, 'error');
}

// ── Add Event ──
document.getElementById('eventForm').addEventListener('submit', e => {
  e.preventDefault();
  const name     = document.getElementById('eventName').value.trim();
  const date     = document.getElementById('eventDate').value;
  const category = document.getElementById('eventCategory').value;
  const desc     = document.getElementById('eventDesc').value.trim();

  if (!name || !date || !desc) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  events.push({ id: nextId++, name, date, category, desc });
  saveEvents();
  e.target.reset();
  applyFilters();
  showToast(`"${name}" added successfully!`, 'success');
});

// ── Filter Tabs ──
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.dataset.filter;
    applyFilters();
  });
});

// ── Search ──
document.getElementById('searchInput').addEventListener('input', applyFilters);

// ── Boot ──
applyFilters();
