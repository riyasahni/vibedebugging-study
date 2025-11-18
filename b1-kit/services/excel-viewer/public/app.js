const API_BASE = 'http://localhost:4103';
let autoRefreshInterval = null;
let previousRowCount = 0;

// Fetch and render data
async function fetchData() {
  try {
    const response = await fetch(`${API_BASE}/data`);
    if (!response.ok) throw new Error('Failed to fetch data');
    
    const data = await response.json();
    renderTable(data);
    
    document.getElementById('status').textContent = `${data.length} record${data.length !== 1 ? 's' : ''}`;
  } catch (error) {
    console.error('Error fetching data:', error);
    document.getElementById('status').textContent = 'Error loading data';
  }
}

// Extract product name from notes
function extractProductName(notes) {
  if (!notes) return 'Unknown Product';
  // Notes format: "shipping_method shipping - Product Name"
  const parts = notes.split(' - ');
  return parts.length > 1 ? parts[1] : notes;
}

// Format timestamp to readable format
function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// Render table
function renderTable(data) {
  const tbody = document.getElementById('tableBody');
  
  if (data.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty">
            <div class="empty-icon">📋</div>
            <div class="empty-text">No orders yet</div>
            <div class="empty-subtext">Orders will appear here as they are processed</div>
          </div>
        </td>
      </tr>
    `;
    previousRowCount = 0;
    return;
  }
  
  // Check if new rows were added
  const newRowsAdded = data.length > previousRowCount;
  previousRowCount = data.length;
  
  tbody.innerHTML = data.map((row, index) => {
    const isNewRow = newRowsAdded && index >= data.length - (data.length - previousRowCount + (data.length - previousRowCount));
    const productName = extractProductName(row.notes);
    const processedTime = formatTimestamp(row.processed_ts_utc);
    
    return `
      <tr ${isNewRow ? 'class="new-row"' : ''}>
        <td class="order-id">${escapeHtml(row.order_id || '')}</td>
        <td>${escapeHtml(productName)}</td>
        <td>✅ Processed</td>
        <td>${escapeHtml(row.ship_by_local || '')}</td>
        <td class="timestamp">${processedTime}</td>
      </tr>
    `;
  }).join('');
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Manual refresh button
document.getElementById('autoRefresh').addEventListener('click', () => {
  fetchData();
});

// Initial load
fetchData();
// Auto-refresh disabled by default for demo purposes
// autoRefreshInterval = setInterval(fetchData, 2000);
