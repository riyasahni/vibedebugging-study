let intervalId = null;

const listEl = document.getElementById('list');
const statusEl = document.getElementById('status');
const autoRefreshCheckbox = document.getElementById('autoRefresh');

// Format timestamp
function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
}

// Toggle meta visibility
function toggleMeta(id) {
  const metaEl = document.getElementById(`meta-${id}`);
  if (metaEl) {
    metaEl.classList.toggle('visible');
  }
}

// Get user initials for avatar
function getUserInitials(username) {
  return username.substring(0, 2).toUpperCase();
}

// Render messages
function renderMessages(messages) {
  if (messages.length === 0) {
    listEl.innerHTML = '<div class="empty">No messages yet in #delivery-team</div>';
    statusEl.textContent = 'No messages';
    return;
  }
  
  statusEl.textContent = `${messages.length} message${messages.length !== 1 ? 's' : ''}`;
  
  listEl.innerHTML = messages.map(msg => {
    const hasMetaData = msg.meta && Object.keys(msg.meta).length > 0;
    
    return `
      <div class="message">
        <div class="message-avatar">${getUserInitials(msg.user)}</div>
        <div class="message-content">
          <div class="message-header">
            <div class="message-user">${msg.user}</div>
            <div class="message-time">${formatTime(msg.timestamp)}</div>
          </div>
          <div class="message-text">${msg.text}</div>
          ${hasMetaData ? `
            <div class="message-meta">
              <div class="meta-toggle" onclick="toggleMeta(${msg.id})">
                Show metadata ▼
              </div>
              <pre class="meta-content" id="meta-${msg.id}">${JSON.stringify(msg.meta, null, 2)}</pre>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// Fetch messages
async function fetchMessages() {
  try {
    const response = await fetch('/messages');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const messages = await response.json();
    renderMessages(messages);
  } catch (err) {
    console.error('Failed to fetch messages:', err);
    statusEl.textContent = 'Error loading messages';
  }
}

// Auto-refresh toggle
autoRefreshCheckbox.addEventListener('change', (e) => {
  if (e.target.checked) {
    intervalId = setInterval(fetchMessages, 2000);
    statusEl.textContent = 'Auto-refresh enabled';
  } else {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    statusEl.textContent = 'Auto-refresh disabled';
  }
});

// Make toggleMeta available globally
window.toggleMeta = toggleMeta;

// Initial fetch and start auto-refresh
fetchMessages();
intervalId = setInterval(fetchMessages, 2000);
