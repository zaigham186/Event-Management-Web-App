# Event Horizon — Event Management Web App

A clean, professional event management web app built with pure HTML, CSS, and JavaScript. No frameworks, no libraries — just well-structured front-end code.

**Live Demo:** `https://<your-username>.github.io/event-management-webapp/`

---

## Project Structure

```
event-management-webapp/
├── index.html    → Page structure and layout
├── style.css     → All visual styling
└── script.js     → All interactivity and logic
```

---

## File-by-File Code Walkthrough

---

### 📄 index.html — The Skeleton

This file defines **what exists on the page** — the structure. JavaScript will read these elements and CSS will style them.

#### Header
```html
<header class="site-header">
  <div class="logo">
    <span class="logo-icon">◈</span>
    <span class="logo-text">Event Horizon</span>
  </div>
  <p class="header-tagline">Your events, perfectly in orbit.</p>
</header>
```
A simple header with the company name and a tagline. The `◈` icon is animated with CSS.

#### Warning Box (hidden by default)
```html
<div id="form-warning" class="warning-box hidden">
  ⚠ Please fill in all fields before adding an event.
</div>
```
This is invisible until JavaScript removes the `hidden` class when the user submits an empty form. The `id="form-warning"` is how JS finds and controls it.

#### The Form
```html
<form id="event-form" novalidate>
  <input type="text" id="event-name" />
  <input type="date" id="event-date" />
  <textarea id="event-desc"></textarea>
  <button type="submit">+ Add Event</button>
</form>
```
- `novalidate` disables the browser's built-in popups so we can do our own custom validation in JS.
- Each input has an `id` so JavaScript can grab its value easily.

#### Events Container
```html
<div id="events-container" class="events-grid"></div>
```
This starts empty. JavaScript dynamically fills it with event cards every time it runs `renderEvents()`.

#### Search Bar
```html
<input type="text" id="search-input" placeholder="Search by name or date…" />
```
JavaScript listens to every keystroke on this field and re-renders the event list live.

#### Footer
```html
<footer class="site-footer">
  <p>Built by <strong>Your Name</strong> — <span id="footer-year"></span></p>
</footer>
```
The year is injected by JavaScript so it never needs manual updating.

---

### 🎨 style.css — The Look

#### CSS Variables (Design Tokens)
```css
:root {
  --navy:   #0d1117;
  --violet: #7c5cfc;
  --green:  #3fb950;
  --red:    #f85149;
  ...
}
```
All colors are defined once here as variables. Changing `--violet` in one place updates the entire app. This is the same principle used in professional design systems.

#### Header Glow Effect
```css
.site-header::before {
  content: '';
  background: radial-gradient(ellipse, rgba(124,92,252,0.25) 0%, transparent 70%);
}
```
A CSS pseudo-element creates the purple glow behind the header title — no image needed.

#### Animated Logo Icon
```css
@keyframes pulse-icon {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.75; transform: scale(1.12); }
}
```
A simple breathing animation on the `◈` symbol using CSS keyframes.

#### Card Entry Animation
```css
@keyframes card-in {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.event-card { animation: card-in 0.3s ease both; }
```
Every card slides and fades in when it's added to the page.

#### Past vs Upcoming Events
```css
.event-card.past {
  background: var(--past-bg);
  border-color: var(--past-border);
  opacity: 0.7;
}
.status-badge.upcoming { color: var(--green); }
.status-badge.past     { color: var(--text-muted); }
```
JavaScript adds the class `past` to cards whose date has already passed. CSS uses that class to automatically apply a dimmed, grey styling.

#### Hover Effects
```css
.event-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 24px rgba(0,0,0,0.4);
  border-color: var(--violet);
}
.btn-add:hover {
  background: var(--violet-soft);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(124,92,252,0.4);
}
```
Cards lift up slightly on hover. The Add button glows violet. The Delete button turns red.

#### Responsive Design (Mobile-first)
```css
@media (max-width: 640px) {
  .form-row { grid-template-columns: 1fr; }
  .search-wrapper { width: 100%; }
}
```
On small screens, the two-column form becomes a single column and the search bar stretches to full width.

---

### ⚙️ script.js — The Brain

#### 1. Initial Data
```js
const initialEvents = [
  { id: ..., name: "Tech Innovators Summit", date: "2025-08-15", description: "..." },
  ...
];
let events = [...initialEvents];
```
We start with a predefined array of 5 events. The `let events` variable is our **live state** — everything reads from and writes to this array.

#### 2. DOM References
```js
const form      = document.getElementById('event-form');
const container = document.getElementById('events-container');
```
We grab references to all the HTML elements we need to interact with, once, at the top. This is faster than querying the DOM every single time.

#### 3. Utility Helpers

```js
function todayStr() {
  return new Date().toISOString().split('T')[0]; // "2025-06-10"
}
function isPast(dateStr) {
  return dateStr < todayStr(); // simple string comparison works for yyyy-mm-dd
}
function formatDate(dateStr) {
  // "2025-08-15" → "Aug 15, 2025"
  const [year, month, day] = dateStr.split('-');
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function sortByDate(arr) {
  return [...arr].sort((a, b) => (a.date > b.date ? 1 : -1));
}
```
Small, focused helper functions. Each does one job. This keeps the main logic readable.

#### 4. renderEvents() — The Core Function
```js
function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = sortByDate(events).filter(ev =>
    ev.name.toLowerCase().includes(query) || ev.date.includes(query)
  );

  container.innerHTML = ''; // wipe the grid

  filtered.forEach(ev => {
    const card = document.createElement('div');
    card.className = `event-card ${isPast(ev.date) ? 'past' : ''}`;
    card.innerHTML = `...`; // build card HTML
    container.appendChild(card);
  });
}
```
This is called whenever the data changes (add, delete, search). It:
1. Reads the search query
2. Filters + sorts the events array
3. Clears the container
4. Rebuilds all cards from scratch

This "re-render everything" approach is the same concept React uses internally.

#### 5. Form Submission
```js
form.addEventListener('submit', function(e) {
  e.preventDefault(); // stop page reload

  const name = nameInput.value.trim();
  const date = dateInput.value.trim();
  const desc = descInput.value.trim();

  if (!name || !date || !desc) {
    warningBox.classList.remove('hidden'); // show the warning
    return; // stop here
  }

  warningBox.classList.add('hidden');

  events.push({ id: Date.now(), name, date, description: desc });
  form.reset();
  renderEvents();
});
```
`e.preventDefault()` stops the form from reloading the page (default browser behavior). We validate manually, push the new event to our array, then re-render.

#### 6. Delete with Event Delegation
```js
container.addEventListener('click', function(e) {
  if (e.target.classList.contains('btn-delete')) {
    const id = Number(e.target.dataset.id);
    events = events.filter(ev => ev.id !== id);
    // animate out, then re-render
  }
});
```
Instead of adding a listener to every single delete button, we add **one listener** to the parent container. When any click happens inside it, we check if it hit a delete button. This is called **event delegation** — it's more efficient and works even for dynamically added buttons.

#### 7. XSS Prevention
```js
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
```
If a user types `<script>alert('hacked')</script>` in the event name, this function safely converts those characters to harmless text before inserting into the DOM. This is basic but important security.

#### 8. Live Search
```js
searchInput.addEventListener('input', renderEvents);
```
One line. Every keystroke triggers a re-render. The filter logic inside `renderEvents` handles the rest.

---

## How to Deploy on GitHub Pages

1. Create a new repo named `event-management-webapp` on GitHub
2. Upload `index.html`, `style.css`, and `script.js`
3. Go to **Settings → Pages**
4. Under *Source*, select **main** branch and **/ (root)** folder
5. Click **Save** — GitHub will give you a live URL like:
   `https://your-username.github.io/event-management-webapp/`

---

## Features Checklist

| Feature | Status |
|---|---|
| View predefined events on load | ✅ |
| Add new event via form | ✅ |
| Form validation with warning | ✅ |
| Delete event with animation | ✅ |
| Past events styled differently | ✅ |
| Events sorted by date automatically | ✅ |
| Live search by name or date | ✅ |
| Responsive on mobile/tablet/desktop | ✅ |
| Hover effects on cards and buttons | ✅ |
| Footer year auto-updated | ✅ |

---

*Built for UET Peshawar — Department of Computer Science*
