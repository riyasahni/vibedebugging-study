const API_BASE = 'http://localhost:4105';
let autoRefreshInterval = null;

// Format timestamp
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return date.toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Fetch and render emails
async function fetchEmails() {
  try {
    const response = await fetch(`${API_BASE}/emails`);
    if (!response.ok) throw new Error('Failed to fetch emails');
    
    const emails = await response.json();
    renderEmails(emails);
    
    const unreadCount = emails.filter(e => !e.read).length;
    document.getElementById('status').textContent = 
      `${emails.length} email${emails.length !== 1 ? 's' : ''} (${unreadCount} unread)`;
  } catch (error) {
    console.error('Error fetching emails:', error);
    document.getElementById('status').textContent = 'Error loading emails';
  }
}

// Render email list
function renderEmails(emails) {
  const list = document.getElementById('emailList');
  
  if (emails.length === 0) {
    list.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📭</div>
        <div class="empty-text">No emails yet</div>
        <div class="empty-subtext">New orders will appear here automatically</div>
      </div>
    `;
    return;
  }
  
  list.innerHTML = emails.map(email => `
    <div class="email-item ${email.read ? '' : 'unread'}" onclick="openEmail(${email.id})">
      <div class="email-checkbox">
        <input type="checkbox" onclick="event.stopPropagation()">
      </div>
      <div class="email-content">
        <div class="email-header">
          <span class="email-from">${escapeHtml(email.from)}</span>
          <span class="email-time">${formatTime(email.timestamp)}</span>
        </div>
        <div class="email-subject">${escapeHtml(email.subject)}</div>
        <div class="email-preview">${escapeHtml(email.preview)}${email.body.length > 100 ? '...' : ''}</div>
      </div>
    </div>
  `).join('');
}

// Open email in modal
async function openEmail(id) {
  try {
    const response = await fetch(`${API_BASE}/emails/${id}`);
    if (!response.ok) throw new Error('Failed to fetch email');
    
    const email = await response.json();
    
    document.getElementById('modalSubject').textContent = email.subject;
    document.getElementById('modalFrom').innerHTML = `<strong>From:</strong> ${escapeHtml(email.from)}`;
    document.getElementById('modalTime').textContent = new Date(email.timestamp).toLocaleString();
    document.getElementById('modalBody').textContent = email.body;
    document.getElementById('modalMeta').textContent = JSON.stringify(email.meta, null, 2);
    
    document.getElementById('modal').classList.add('visible');
    
    // Refresh list to update read status
    setTimeout(fetchEmails, 100);
  } catch (error) {
    console.error('Error opening email:', error);
  }
}

// Close modal
function closeModal() {
  document.getElementById('modal').classList.remove('visible');
  document.getElementById('modalMeta').classList.remove('visible');
}

// Toggle metadata
function toggleMeta() {
  const metaContent = document.getElementById('modalMeta');
  const metaToggle = document.querySelector('.meta-toggle');
  
  if (metaContent.classList.contains('visible')) {
    metaContent.classList.remove('visible');
    metaToggle.textContent = 'Show metadata';
  } else {
    metaContent.classList.add('visible');
    metaToggle.textContent = 'Hide metadata';
  }
}

// Close modal on background click
document.getElementById('modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') {
    closeModal();
  }
});

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Manual refresh button
document.getElementById('autoRefresh').addEventListener('click', () => {
  fetchEmails();
  document.getElementById('status').textContent = 'Refreshed!';
  setTimeout(() => {
    document.getElementById('status').textContent = `${emailCount} email${emailCount !== 1 ? 's' : ''}`;
  }, 1000);
});

// Initial load
fetchEmails();
// Auto-refresh disabled by default for demo purposes
// autoRefreshInterval = setInterval(fetchEmails, 2000);
