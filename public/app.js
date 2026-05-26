/**
 * Aura Chatbot Frontend JavaScript Driver
 * Manages UI transitions, message rendering, empathetic typing simulator,
 * crisis drawer states, and backend connectivity health checks.
 */

// Configuration
const BACKEND_URL = window.location.origin;
let isServerOnline = false;

// DOM Elements
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
const chatHistory = document.getElementById('chatHistory');
const welcomeScreen = document.getElementById('welcomeScreen');
const typingIndicator = document.getElementById('typingIndicator');
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const crisisBtn = document.getElementById('crisisBtn');
const crisisDrawer = document.getElementById('crisisDrawer');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');
const drawerOverlay = document.getElementById('drawerOverlay');

// Suggested prompts setup
const suggestionCards = document.querySelectorAll('.suggestion-card');

/**
 * Perform a background health check of the backend server.
 * Updates the status header and toggles interactive elements.
 */
async function checkServerHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    
    if (response.ok) {
      setServerState('online', 'Aura is online & listening');
    } else {
      setServerState('connecting', 'Server initializing...');
    }
  } catch (error) {
    setServerState('offline', 'Aura is offline (Start server)');
  }
}

/**
 * Modifies the online state indicators in the header
 */
function setServerState(state, message) {
  statusIndicator.className = 'status-indicator';
  statusIndicator.classList.add(state);
  statusText.textContent = message;
  
  if (state === 'online') {
    isServerOnline = true;
    userInput.disabled = false;
    userInput.placeholder = "Type a message or reflect here...";
    sendBtn.disabled = false;
  } else {
    isServerOnline = false;
    userInput.placeholder = "Aura is currently offline. Please start the backend...";
  }
}

/**
 * Open/Close the Crisis Helpline drawer
 */
function toggleCrisisDrawer(isOpen) {
  if (isOpen) {
    crisisDrawer.classList.add('active');
  } else {
    crisisDrawer.classList.remove('active');
  }
}

// Drawer Event Listeners
crisisBtn.addEventListener('click', () => toggleCrisisDrawer(true));
closeDrawerBtn.addEventListener('click', () => toggleCrisisDrawer(false));
drawerOverlay.addEventListener('click', () => toggleCrisisDrawer(false));

// Close drawer on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && crisisDrawer.classList.contains('active')) {
    toggleCrisisDrawer(false);
  }
});

/**
 * Dynamic message bubble builder
 * @param {string} sender - 'user', 'assistant' or 'alert'
 * @param {string} text - Content of the message
 */
function appendMessage(sender, text) {
  // Create outer bubble wrapper
  const bubbleWrapper = document.createElement('div');
  bubbleWrapper.classList.add('message-bubble', sender);
  
  if (sender === 'alert') {
    bubbleWrapper.innerHTML = `
      <div class="bubble">
        <span>${text}</span>
      </div>
    `;
  } else if (sender === 'user') {
    bubbleWrapper.innerHTML = `
      <div class="bubble">
        <p>${escapeHTML(text)}</p>
      </div>
    `;
  } else {
    // Assistant message bubble
    bubbleWrapper.innerHTML = `
      <div class="avatar-small">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
      </div>
      <div class="bubble">
        <div class="message-content"></div>
      </div>
    `;
  }
  
  // Insert before the typing indicator
  chatHistory.insertBefore(bubbleWrapper, typingIndicator);
  scrollToBottom();
  
  return bubbleWrapper;
}

/**
 * Escapes characters to prevent HTML injection in User messages
 */
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Helper to keep chat focused at the bottom
 */
function scrollToBottom() {
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

/**
 * Premium typewriter emulator.
 * Simulates empathetic thinking and reads fluidly instead of snapping on screen.
 * Handles simple basic Markdown like bullet points (*) and double newlines.
 * @param {HTMLElement} container - Target container for content
 * @param {string} text - Text to print
 */
function typeMessage(container, text) {
  // Format basic paragraphs and lists for professional readability
  const formattedHtml = text
    .replace(/\n\n/g, '</p><p>')
    .replace(/\*\s(.*)/g, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // Create wrapper paragraphs
  const parsedText = `<p>${formattedHtml}</p>`.replace(/<p><\/p>/g, '');
  
  let currentOffset = 0;
  const speed = 12; // Milliseconds per character
  
  container.innerHTML = '';
  
  // Temporary element to hold the formatted structure
  const parser = document.createElement('div');
  parser.innerHTML = parsedText;
  
  // Flatten elements to progressively reveal them character-by-character
  // For a highly premium look, we reveal text inside nodes progressively
  function revealNode(target, source) {
    return new Promise((resolve) => {
      if (source.nodeType === Node.TEXT_NODE) {
        let textContent = source.textContent;
        let index = 0;
        
        function typeChar() {
          if (index < textContent.length) {
            target.textContent += textContent.charAt(index);
            index++;
            scrollToBottom();
            setTimeout(typeChar, speed);
          } else {
            resolve();
          }
        }
        typeChar();
      } else {
        // Element Node (e.g. p, li, ul)
        const newEl = document.createElement(source.nodeName);
        // Copy relevant styles/attributes
        target.appendChild(newEl);
        
        // Progressively resolve children
        let childPromise = Promise.resolve();
        source.childNodes.forEach(child => {
          childPromise = childPromise.then(() => revealNode(newEl, child));
        });
        
        childPromise.then(resolve);
      }
    });
  }
  
  let mainPromise = Promise.resolve();
  parser.childNodes.forEach(node => {
    mainPromise = mainPromise.then(() => revealNode(container, node));
  });
}

/**
 * Handle sending a user message to the backend APIs
 */
async function handleSendMessage(messageText) {
  if (!messageText || messageText.trim() === '') return;
  
  // 1. Clear input
  userInput.value = '';
  
  // 2. Hide welcome panel if still visible
  if (welcomeScreen) {
    welcomeScreen.classList.add('hidden');
  }
  
  // 3. Render user message bubble
  appendMessage('user', messageText);
  
  // 4. Show typing spinner
  typingIndicator.classList.remove('hidden');
  scrollToBottom();
  
  try {
    // 5. Query local backend
    const response = await fetch(`${BACKEND_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: messageText }),
    });
    
    // Hide typing spinner
    typingIndicator.classList.add('hidden');
    
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || 'The server encountered an error processing your query.');
    }
    
    const data = await response.json();
    
    // 6. Print assistant reply with typewriter simulation
    const bubbleObj = appendMessage('assistant', '');
    const contentContainer = bubbleObj.querySelector('.message-content');
    typeMessage(contentContainer, data.reply);
    
  } catch (error) {
    typingIndicator.classList.add('hidden');
    console.error('Frontend communication error:', error);
    
    // Friendly user alerts
    let displayError = "I am having trouble reaching Aura's backend right now.";
    if (!isServerOnline) {
      displayError = "Aura's backend is currently offline. Please go to your terminal in the backend directory (mental_awareness_backend) and run <strong>npm run dev</strong> or <strong>npm start</strong> to establish a connection.";
    } else {
      displayError = `An error occurred: ${error.message}. Please try again shortly.`;
    }
    
    appendMessage('alert', displayError);
  }
}

// Form Submission Hook
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = userInput.value;
  handleSendMessage(text);
});

// Suggested Prompt Chips Hooks
suggestionCards.forEach(card => {
  card.addEventListener('click', () => {
    const promptText = card.getAttribute('data-prompt');
    handleSendMessage(promptText);
  });
});

// Periodic connectivity loop (every 4 seconds)
checkServerHealth();
setInterval(checkServerHealth, 4000);
