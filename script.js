document.getElementById('year').textContent = new Date().getFullYear();

let events = [
  {
    id: 1,
    name: "Tech Summit 2025",
    date: "2025-08-15",
    desc: "Annual technology conference featuring the latest innovations in AI and cloud computing."
  },
  {
    id: 2,
    name: "Music Gala Night",
    date: "2025-07-04",
    desc: "An enchanting evening of live classical and contemporary music performances."
  },
  {
    id: 3,
    name: "Startup Expo",
    date: "2024-11-20",
    desc: "Showcase of emerging startups and networking opportunities for investors."
  },
  {
    id: 4,
    name: "Art & Culture Fair",
    date: "2025-09-10",
    desc: "Celebrating local artists with exhibitions, workshops, and live demonstrations."
  }
];

let nextId = 5;
const today = new Date().toISOString().split('T')[0];

function sortEvents(arr) {
  return [...arr].sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderEvents(list) {
  const container = document.getElementById('eventList');
  container.innerHTML = '';

  if (list.length === 0) {
    container.innerHTML = '<p style="color:#888;grid-column:1/-1;text-align:center;">No events found.</p>';
    return;
  }

  list.forEach(ev => {
    const isPast = ev.date < today;
    const card = document.createElement('div');
    card.className = `event-card ${isPast ? 'past' : 'upcoming'}`;
    card.innerHTML = `
      <h3>${ev.name}</h3>
      <span class="date">${formatDate(ev.date)} ${isPast ? '(Past)' : '(Upcoming)'}</span>
      <p>${ev.desc}</p>
      <button class="btn-delete" data-id="${ev.id}">Delete</button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteEvent(Number(btn.dataset.id)));
  });
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[Number(m)-1]} ${d}, ${y}`;
}

function deleteEvent(id) {
  events = events.filter(ev => ev.id !== id);
  applySearch();
}

function applySearch() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const sorted = sortEvents(events);
  const filtered = query
    ? sorted.filter(ev => ev.name.toLowerCase().includes(query) || ev.date.includes(query))
    : sorted;
  renderEvents(filtered);
}

document.getElementById('eventForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('eventName').value.trim();
  const date = document.getElementById('eventDate').value;
  const desc = document.getElementById('eventDesc').value.trim();
  const warning = document.getElementById('formWarning');

  if (!name || !date || !desc) {
    warning.classList.remove('hidden');
    return;
  }

  warning.classList.add('hidden');
  events.push({ id: nextId++, name, date, desc });
  e.target.reset();
  applySearch();
});

document.getElementById('searchInput').addEventListener('input', applySearch);

applySearch();
