// ---------- APP STATE ----------
let state = {
  transactions: JSON.parse(localStorage.getItem("transactions")) || [],
  budget: Number(localStorage.getItem("budget")) || 8000,
  search: "",
  type: "income",
  user: JSON.parse(localStorage.getItem("user_session")) || null // Check if already logged in
};

// ---------- DOM ELEMENTS ----------
const loginOverlay = document.getElementById("loginOverlay");
const appUI = document.getElementById("appUI");
const userGreeting = document.getElementById("userGreeting");

// Core Elements
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const balanceEl = document.getElementById("balance");
const budgetInput = document.getElementById("budgetInput");
const budgetFill = document.getElementById("budgetFill");
const budgetText = document.getElementById("budgetText");
const list = document.getElementById("list");
const topList = document.getElementById("top");
const insightsList = document.getElementById("insightsList");
const modal = document.getElementById("modal");

// Inputs
const amountInput = document.getElementById("amountInput");
const categoryInput = document.getElementById("categoryInput");
const noteInput = document.getElementById("noteInput");
const searchInput = document.getElementById("search");

// Sections
const dashboardSection = document.getElementById("dashboardSection");
const analyticsSection = document.getElementById("analyticsSection");
const navDashboard = document.getElementById("navDashboard");
const navAnalytics = document.getElementById("navAnalytics");

// Charts
const incomeExpenseChartCanvas = document.getElementById("incomeExpenseChart");
const categoryChartCanvas = document.getElementById("categoryChart");
const trendChartCanvas = document.getElementById("trendChart");

// Set initial budget
budgetInput.value = state.budget;

// ---------- AUTH (GOOGLE IDENTITY SERVICES) ----------

// 1. Check if user is already logged in on load
if (state.user) {
  enableApp(state.user);
} else {
  // Show login overlay
  loginOverlay.style.display = "flex";
}

// 2. Callback function for Google (Must be global)
window.handleCredentialResponse = function(response) {
  try {
    // decodeJwtResponse is a custom function (defined below)
    const responsePayload = decodeJwtResponse(response.credential);
    
    console.log("ID: " + responsePayload.sub);
    console.log('Full Name: ' + responsePayload.name);
    console.log('Given Name: ' + responsePayload.given_name);
    console.log('Image URL: ' + responsePayload.picture);
    console.log('Email: ' + responsePayload.email);

    // Save user to state and local storage
    state.user = responsePayload;
    localStorage.setItem("user_session", JSON.stringify(state.user));

    enableApp(state.user);
  } catch (e) {
    console.error("Error decoding JWT", e);
  }
}

// 3. Helper to decode the Google JWT (JSON Web Token)
function decodeJwtResponse(token) {
    var base64Url = token.split('.')[1];
    var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
}

// 4. Update UI after login
function enableApp(user) {
  loginOverlay.style.display = "none";
  appUI.style.filter = "none";
  appUI.style.pointerEvents = "auto";
  userGreeting.textContent = `Welcome back, ${user.given_name || user.name}!`;
  renderDashboard();
}

// 5. Logout
function logout() {
  state.user = null;
  localStorage.removeItem("user_session");
  // Reload page to reset Google button and state
  window.location.reload();
}


// ---------- NAV ----------
function showDashboard() {
  dashboardSection.style.display = "block";
  analyticsSection.style.display = "none";
  navDashboard.classList.add("active");
  navAnalytics.classList.remove("active");
}

function showAnalytics() {
  dashboardSection.style.display = "none";
  analyticsSection.style.display = "block";
  navAnalytics.classList.add("active");
  navDashboard.classList.remove("active");
  
  // Slight delay to ensure DOM is ready for Chart.js
  setTimeout(renderAnalytics, 100);
}

// ---------- SEARCH ----------
searchInput.addEventListener("input", e => {
  state.search = e.target.value.toLowerCase();
  renderDashboard();
});

// ---------- MODAL ----------
function openModal() { modal.style.display = "flex"; }
function closeModal() { modal.style.display = "none"; }

// ---------- TYPE ----------
function setType(type) {
  state.type = type;
  document.querySelectorAll(".type-btns button").forEach(b => b.classList.remove("active"));
  document.querySelector(`.type-btns .${type}`).classList.add("active");
}

// ---------- BUDGET ----------
function saveBudget() {
  const value = Number(budgetInput.value);
  if (value <= 0) return;
  state.budget = value;
  localStorage.setItem("budget", value);
  renderDashboard();
}

// ---------- TRANSACTIONS ----------
function addTransaction() {
  const amount = Number(amountInput.value);
  const category = categoryInput.value.trim();
  const note = noteInput.value.trim();

  if (amount <= 0 || !category) {
    alert("Please enter a valid amount and category");
    return;
  }

  state.transactions.push({
    id: Date.now(),
    type: state.type,
    amount,
    category,
    note
  });

  localStorage.setItem("transactions", JSON.stringify(state.transactions));
  
  amountInput.value = "";
  categoryInput.value = "";
  noteInput.value = "";
  closeModal();
  renderDashboard();
}

function deleteTx(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(state.transactions));
  renderDashboard();
}

// ---------- RENDER FUNCTIONS ----------
function renderDashboard() {
  const txs = state.transactions.filter(t =>
    t.category.toLowerCase().includes(state.search) ||
    (t.note || "").toLowerCase().includes(state.search)
  );

  const income = txs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = txs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);

  incomeEl.textContent = "₹" + income;
  expenseEl.textContent = "₹" + expense;
  balanceEl.textContent = "₹" + (income - expense);

  const raw = state.budget > 0 ? (expense / state.budget) * 100 : 0;
  const percent = Math.min(raw, 100);
  
  budgetFill.style.width = percent + "%";
  budgetFill.style.background = percent < 70 ? "#22c55e" : percent < 90 ? "#f59e0b" : "#ef4444";

  budgetText.textContent =
    raw < 70 ? `✓ Within budget (${raw.toFixed(0)}%)` :
    raw < 100 ? `⚠ Approaching limit (${raw.toFixed(0)}%)` :
    `⚠ Budget exceeded by ₹${expense - state.budget}`;

  list.innerHTML = "";
  const sortedTxs = [...txs].sort((a,b) => b.id - a.id);
  
  sortedTxs.forEach(t => {
    list.innerHTML += `
      <div class="tx ${t.type}">
        <span>${t.category} (${t.note || "—"})</span>
        <span>${t.type==="income"?"+":"-"}₹${t.amount}
          <button style="border:none; background:none; cursor:pointer;" onclick="deleteTx(${t.id})">✖</button>
        </span>
      </div>`;
  });

  const map = {};
  txs.filter(t=>t.type==="expense").forEach(t=>{
    map[t.category]=(map[t.category]||0)+t.amount;
  });

  topList.innerHTML = Object.entries(map)
    .sort((a,b)=>b[1]-a[1])
    .slice(0,3)
    .map(([c,a],i)=>`<div>${i+1}. ${c} — ₹${a}</div>`)
    .join("");
}

let incomeExpenseChart, categoryChart, trendChart;

function renderAnalytics() {
  const txs = state.transactions;
  const income = txs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = txs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);

  if (incomeExpenseChart) incomeExpenseChart.destroy();
  if (categoryChart) categoryChart.destroy();
  if (trendChart) trendChart.destroy();

  // 1. Income vs Expense
  incomeExpenseChart = new Chart(incomeExpenseChartCanvas, {
    type: "bar",
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        label: "Amount",
        data: [income, expense],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderRadius: 10
      }]
    },
    options: { 
      responsive: true,
      maintainAspectRatio: false 
    }
  });

  // 2. Categories
  const catMap = {};
  txs.filter(t=>t.type==="expense").forEach(t=>{
    catMap[t.category]=(catMap[t.category]||0)+t.amount;
  });

  categoryChart = new Chart(categoryChartCanvas, {
    type: "doughnut",
    data: {
      labels: Object.keys(catMap),
      datasets: [{
        data: Object.values(catMap),
        backgroundColor: ["#f87171", "#fb923c", "#fbbf24", "#a3e635", "#34d399", "#22d3ee", "#818cf8"],
        borderWidth: 0
      }]
    },
    options: { 
      responsive: true, 
      maintainAspectRatio: false 
    }
  });

  // 3. Trend Line (Robust Fix)
  const expenseTxs = txs
    .filter(t => t.type === "expense")
    .sort((a, b) => a.id - b.id);

  const labels = expenseTxs.map((_, i) => `Tx ${i + 1}`);
  const dataPoints = expenseTxs.map(t => t.amount);

  trendChart = new Chart(trendChartCanvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Expense History",
        data: dataPoints,
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.2)",
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  insightsList.innerHTML = `
    <li>${expense > income ? "⚠ Expenses exceed income" : "✓ Income exceeds expenses"}</li>
    <li>📌 Total transactions: ${txs.length}</li>
    <li>💰 Net Balance: ₹${income - expense}</li>
  `;
}