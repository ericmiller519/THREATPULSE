
// ThreatPulse — app.js
// Miller Innovations LLC
// Built by Eric Miller-Saisi
 
// i'm storing all alerts here so i can reuse them when filtering
let allAlerts = [];
 
// generates a random  timestamp for each alert
function randomTime() {
  const hours   = Math.floor(Math.random() * 12) + 1;
  const minutes = String(Math.floor(Math.random() * 60)).padStart(2, '0');
  const ampm    = Math.random() > 0.5 ? 'AM' : 'PM';
  const day     = Math.random() > 0.3 ? 'Today' : 'Yesterday';
  return `${day} ${hours}:${minutes} ${ampm}`;
}
 
// load alerts.json when the page opens
fetch('alerts.json')
  .then(response => response.json())
  .then(data => {
    allAlerts = data.alerts;
    buildSummary(allAlerts);
    buildFilters(allAlerts);
    buildAlerts(allAlerts, 'all');
  });
 
// count how many alerts per severity and show at the top
function buildSummary(alerts) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
 
  alerts.forEach(alert => {
    counts[alert.severity]++;
  });
 
  const summary = document.getElementById('summary');
  summary.innerHTML = '';
 
  const levels = ['critical', 'high', 'medium', 'low'];
 
  levels.forEach(level => {
    const card = document.createElement('div');
    card.className = `summary-card s-${level}`;
    card.innerHTML = `
      <div class="count count-${level}">${counts[level]}</div>
      <div class="label">${level}</div>
    `;
    summary.appendChild(card);
  });
}
 
// build the filter buttons — all, critical, high, medium, low
function buildFilters(alerts) {
  const filters = document.getElementById('filters');
  const levels  = ['all', 'critical', 'high', 'medium', 'low'];
 
  levels.forEach(level => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (level === 'all' ? ' active' : '');
 
    // capitalize first letter for display
    btn.textContent = level === 'all' ? 'All' : level.charAt(0).toUpperCase() + level.slice(1);
 
    btn.onclick = () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      buildAlerts(alerts, level);
    };
 
    filters.appendChild(btn);
  });
}
 
// build the alert cards — filtered by severity or show all
function buildAlerts(alerts, filter) {
  const list = document.getElementById('alert-list');
  list.innerHTML = '';
 
  const filtered = filter === 'all'
    ? alerts
    : alerts.filter(a => a.severity === filter);
 
  if (filtered.length === 0) {
    list.innerHTML = '<div class="no-results">no alerts found</div>';
    return;
  }
 
  filtered.forEach(alert => {
    const card = buildCard(alert, false);
    list.appendChild(card);
  });
}
 
// builds a single alert card — reused for both normal and simulated alerts
function buildCard(alert, isNew) {
  const card = document.createElement('div');
  card.className = `alert-card sev-${alert.severity}` + (isNew ? ' new-alert' : '');
 
  // simulated alerts show the real current time
  const now  = new Date();
  const time = isNew
    ? 'Just now — ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : randomTime();
 
  const header = document.createElement('div');
  header.className = 'alert-header';
  header.innerHTML = `
    <span class="severity-badge badge-${alert.severity}">${alert.severity}</span>
    <span class="alert-title">${alert.title}</span>
    <span class="alert-time">${time}</span>
    <span class="chevron">▼</span>
  `;
 
  const body = document.createElement('div');
  body.className = 'alert-body';
  body.innerHTML = `
    <div class="alert-category">${alert.category}</div>
    <div class="alert-description">${alert.description}</div>
    <div class="action-box">
      <div class="action-label">recommended action</div>
      <div class="action-text">${alert.action}</div>
    </div>
    <button class="ack-btn" onclick="acknowledge(this)">mark as acknowledged</button>
  `;
 
  // clicking the header opens and closes the card
  header.onclick = () => card.classList.toggle('open');
 
  card.appendChild(header);
  card.appendChild(body);
 
  return card;
}
 
// fires a random critical alert at the top of the list
function simulateAlert() {
  const criticals = allAlerts.filter(a => a.severity === 'critical');
  const random    = criticals[Math.floor(Math.random() * criticals.length)];
 
  const list = document.getElementById('alert-list');
  const card = buildCard(random, true);
 
  // add to top and open it right away
  list.insertBefore(card, list.firstChild);
  card.classList.add('open');
 
  // browser notification
  showNotification(random.title);
}
 
// asks for browser notification permission then fires one
function showNotification(title) {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
 
  if (Notification.permission === 'granted') {
    new Notification('ThreatPulse — Critical Alert', {
      body: title
    });
  }
}
 
// dims the card and marks it done
function acknowledge(btn) {
  const card = btn.closest('.alert-card');
  card.classList.add('acknowledged');
  btn.textContent = '✓ acknowledged';
  btn.disabled = true;
}