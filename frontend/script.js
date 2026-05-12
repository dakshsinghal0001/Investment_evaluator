

// Backend URL
const API_BASE = 'http://localhost:3000';

// ============================================================
// CURRENT USER
// ============================================================
let currentUser = null;

// ============================================================
// NAVBAR SCROLL EFFECT
// ============================================================
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ============================================================
// MENU
// ============================================================
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

// ============================================================
// SCROLL
// ============================================================
function scrollTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// ============================================================
// MODALS
// ============================================================
function openModal(id) {
  document.getElementById(id).classList.add('active');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['loginModal','registerModal','toolModal'].forEach(closeModal);
  }
});

// ============================================================
// TOAST
// ============================================================
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ============================================================
// LOGIN
// ============================================================
async function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPass').value.trim();

  const res  = await fetch(`${API_BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pass })
  });

  const data = await res.json();

  if (res.ok) {
    currentUser = data.user;
    closeModal('loginModal');
    showToast(`Welcome ${currentUser.name}`);
    updateNavForUser();
  }
}

// ============================================================
// REGISTER
// ============================================================
async function register() {
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass  = document.getElementById('regPass').value.trim();

  const res  = await fetch(`${API_BASE}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password: pass })
  });

  const data = await res.json();

  if (res.ok) {
    currentUser = data.user;
    closeModal('registerModal');
    showToast(`Welcome ${currentUser.name}`);
    updateNavForUser();
  }
}

// ============================================================
// NAV UPDATE
// ============================================================
function updateNavForUser() {
  const actions = document.querySelector('.nav-actions');
  if (currentUser) {
    actions.innerHTML = `
      <span>👋 ${currentUser.name}</span>
      <button onclick="logout()">Logout</button>
    `;
  }
}

function logout() {
  currentUser = null;
  location.reload();
}

// ============================================================
// TOOL CONFIG
// ============================================================
let activeTool = '';

const toolConfig = {
  investment: {
    prompt: (idea) => `
Give response ONLY in this format:

Investment:
- item wise investment

Labour:
- required staff with salary

Capital Sources:
- funding options

Startup Idea: ${idea}
`
  }
};

// ============================================================
// OPEN TOOL
// ============================================================
function openTool(tool) {
  activeTool = tool;
  document.getElementById('toolInput1').value = '';
  document.getElementById('toolResult').textContent = '';
  openModal('toolModal');
}

// ============================================================
// 🚀 RUN TOOL (GROQ API)
// ============================================================
async function runTool() {
  const idea = document.getElementById('toolInput1').value.trim();
  if (!idea) return showToast("Enter idea first");

  const prompt = toolConfig[activeTool].prompt(idea);

  const btn = document.getElementById('toolBtnText');
  btn.textContent = "⏳ Generating...";
  document.getElementById('toolRunBtn').disabled = true;

  const resBox = document.getElementById('toolResult');
  resBox.textContent = "";

  try {
    const response = await fetch("http://localhost:3000/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    resBox.innerHTML = formatResult(data.result);

  } catch (err) {
    resBox.textContent = "⚠️ Backend not connected";
  }

  btn.textContent = "Generate with AI ✨";
  document.getElementById('toolRunBtn').disabled = false;
}
function closeModalOut(e, id) {
  if (e.target.id === id) {
    closeModal(id);
  }
}

function formatResult(text) {
  if (!text) return "No result";

  // Clean markdown symbols
  text = text.replace(/\*\*/g, "");

  // Extract sections
  const investmentMatch = text.match(/investment[\s\S]*?(?=labour|capital|$)/i);
  const labourMatch = text.match(/labour[\s\S]*?(?=capital|$)/i);
  const capitalMatch = text.match(/capital[\s\S]*$/i);

  return `
    <div class="result-card">
      <h3>💰 Investment</h3>
      <p>${investmentMatch ? investmentMatch[0] : "Not available"}</p>
    </div>

    <div class="result-card">
      <h3>👨‍💻 Labour</h3>
      <p>${labourMatch ? labourMatch[0] : "Not available"}</p>
    </div>

    <div class="result-card">
      <h3>🏦 Capital Sources</h3>
      <p>${capitalMatch ? capitalMatch[0] : "Not available"}</p>
    </div>
  `;
}