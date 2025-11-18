// Tab switching functionality
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Switch to a specific tab
function switchTab(tabName) {
  // Update tab buttons
  tabs.forEach(tab => {
    if (tab.dataset.tab === tabName) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });
  
  // Update tab content
  tabContents.forEach(content => {
    if (content.id === tabName) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });
}

// Click handlers for tabs
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    switchTab(tab.dataset.tab);
  });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Only trigger if not typing in an input field
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
    return;
  }
  
  switch(e.key) {
    case '1':
      switchTab('inbox');
      break;
    case '2':
      switchTab('slack');
      break;
    case '3':
      switchTab('tracker');
      break;
  }
});

// Log when dashboard is ready
console.log('🎛️  Dashboard loaded');
console.log('Keyboard shortcuts: Press 1, 2, or 3 to switch tabs');
