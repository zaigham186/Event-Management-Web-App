// ================================================
// EVENT HORIZON — script.js
// ================================================

// ---- 1. INITIAL EVENTS DATA ----
// A predefined array of event objects we load on startup.
const initialEvents = [
  {
    id: Date.now() + 1,
    name: "Tech Innovators Summit",
    date: "2025-08-15",
    description: "A full-day summit gathering the brightest minds in AI, cloud, and product design across the region."
  },
  {
    id: Date.now() + 2,
    name: "UX Design Workshop",
    date: "2025-07-22",
    description: "Hands-on workshop covering Figma prototyping, user research techniques, and design systems at scale."
  },
  {
    id: Date.now() + 3,
    name: "Startup Pitch Night",
    date: "2025-09-05",
    description: "Ten early-stage startups pitch to a panel of investors and industry leaders for seed funding."
  },
  {
    id: Date.now() + 4,
    name: "Web Dev Bootcamp",
    date: "2024-11-10",
    description: "An intensive two-day bootcamp on modern JavaScript, React, and Node.js for intermediate developers."
  },
  {
    id: Date.now() + 5,
    name: "Digital Marketing Expo",
    date: "2024-12-03",
    description: "Annual expo showcasing the latest in SEO, paid ads, social strategy, and content marketing."
  }
];

// ---- 2. APP STATE ----
// This is our single source of truth — all events live here.
let events = [...initialEvents];

// ---- 3. DOM REFERENCES ----
const form          = document.getElementById('event-form');
const nameInput     = document.getElementById('event-name');
const dateInput     = document.getElementById('event-date');
const descInput     = document.getElementById('event-desc');
const warningBox    = document.getElementById('form-warning');
const container     = document.getElementById('events-container');
const noEventsMsg   = document.getElementById('no-events-msg');
const searchInput   = document.getElementById('search-input');
const footerYear    = document.getElementById('footer-year');

// ---- 4. UTILITY HELPERS ----

// Returns today's date as a yyyy-mm-dd string for comparison
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Checks if an event's date is in the past
function isPast(dateStr) {
  return dateStr < todayStr();
}

// Formats "2025-08-15" → "Aug 15, 2025"
function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Sort events by date ascending (soonest first)
function sortByDate(arr) {
  return [...arr].sort((a, b) => (a.date > b.date ? 1 : -1));
}

// ---- 5. RENDER FUNCTION ----
// Takes the current events array, applies search filter,
// then builds and injects the HTML cards.
function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();

  // Filter by name OR date string
  const filtered = sortByDate(events).filter(ev => {
    return ev.name.toLowerCase().includes(query) ||
           ev.date.includes(query) ||
           formatDate(ev.date).toLowerCase().includes(query);
  });

  // Clear the grid
  container.innerHTML = '';

  if (filtered.length === 0) {
    noEventsMsg.classList.remove('hidden');
    return;
  }

  noEventsMsg.classList.add('hidden');

  // Build one card per event
  filtered.forEach(ev => {
    const past = isPast(ev.date);

    const card = document.createElement('div');
    card.className = `event-card ${past ? 'past' : ''}`;
    card.dataset.id = ev.id;

    card.innerHTML = `
      <div class="card-top">
        <h3 class="event-name">${escapeHTML(ev.name)}</h3>
        <span class="status-badge ${past ? 'past' : 'upcoming'}">
          ${past ? 'Past' : 'Upcoming'}
        </span>
      </div>
      <p class="event-date">${formatDate(ev.date)}</p>
      <p class="event-desc">${escapeHTML(ev.description)}</p>
      <div class="card-footer">
        <button class="btn-delete" data-id="${ev.id}">Delete</button>
      </div>
    `;

    container.appendChild(card);
  });
}

// ---- 6. SECURITY HELPER ----
// Prevents XSS by escaping user-provided text before inserting into HTML
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ---- 7. FORM SUBMISSION ----
form.addEventListener('submit', function (e) {
  e.preventDefault(); // stop the browser from reloading

  const name = nameInput.value.trim();
  const date = dateInput.value.trim();
  const desc = descInput.value.trim();

  // Validation — all fields required
  if (!name || !date || !desc) {
    warningBox.classList.remove('hidden');
    return;
  }

  // Hide warning if it was showing
  warningBox.classList.add('hidden');

  // Build a new event object
  const newEvent = {
    id: Date.now(), // unique id using timestamp
    name,
    date,
    description: desc
  };

  // Add to our events array
  events.push(newEvent);

  // Clear the form
  form.reset();

  // Re-render (sort is applied inside renderEvents)
  renderEvents();
});

// ---- 8. DELETE EVENT ----
// We attach ONE listener to the container and use event delegation.
// This is better than attaching a listener to each button individually.
container.addEventListener('click', function (e) {
  if (e.target.classList.contains('btn-delete')) {
    const id = Number(e.target.dataset.id);

    // Remove the event from the array
    events = events.filter(ev => ev.id !== id);

    // Animate the card out before removing it
    const card = e.target.closest('.event-card');
    card.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    card.style.opacity = '0';
    card.style.transform = 'scale(0.95)';

    setTimeout(() => renderEvents(), 250);
  }
});

// ---- 9. LIVE SEARCH ----
searchInput.addEventListener('input', renderEvents);

// ---- 10. FOOTER YEAR ----
footerYear.textContent = new Date().getFullYear();

// ---- 11. INITIAL RENDER ----
renderEvents();
