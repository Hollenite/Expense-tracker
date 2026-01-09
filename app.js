let state = {
  transactions: JSON.parse(localStorage.getItem("transactions")) || [],
  budget: Number(localStorage.getItem("budget")) || 8000,
  search: "",
  type: "income",
  user: JSON.parse(localStorage.getItem("user_session")) || null // Check if already logged in
};

const loginOverlay = document.getElementById("loginOverlay");
const appUI = document.getElementById("appUI");
const userGreeting = document.getElementById("userGreeting");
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
const amountInput = document.getElementById("amountInput");
const categoryInput = document.getElementById("categoryInput");
const noteInput = document.getElementById("noteInput");
const searchInput = document.getElementById("search");
const dashboardSection = document.getElementById("dashboardSection");
const analyticsSection = document.getElementById("analyticsSection");
const navDashboard = document.getElementById("navDashboard");
const navAnalytics = document.getElementById("navAnalytics");
const incomeExpenseChartCanvas = document.getElementById("incomeExpenseChart");
const categoryChartCanvas = document.getElementById("categoryChart");
const trendChartCanvas = document.getElementById("trendChart");

budgetInput.value = state.budget;
if (state.user) {
  enableApp(state.user);
} else {
  loginOverlay.style.display = "flex";
}

window.handleCredentialResponse = function(response) {
  try {
    const responsePayload = decodeJwtResponse(response.credential);
    console.log("ID: " + responsePayload.sub);
    console.log('Full Name: ' + responsePayload.name);
    console.log('Given Name: ' + responsePayload.given_name);
    console.log('Image URL: ' + responsePayload.picture);
    console.log('Email: ' + responsePayload.email);
    state.user = responsePayload;
    localStorage.setItem("user_session", JSON.stringify(state.user));
    enableApp(state.user);
  } catch (e) {
    console.error("Error decoding JWT", e);
  }
}

function decodeJwtResponse(token) {
    var base64Url = token.split('.')[1];
    var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
}

function enableApp(user) {
  loginOverlay.style.display = "none";
  appUI.style.filter = "none";
  appUI.style.pointerEvents = "auto";
  userGreeting.textContent = `Welcome back, ${user.given_name || user.name}!`;
  renderDashboard();
}

function logout() {
  state.user = null;
  localStorage.removeItem("user_session");
  window.location.reload();
}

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
  setTimeout(renderAnalytics, 100);
}

searchInput.addEventListener("input", e => {
  state.search = e.target.value.toLowerCase();
  renderDashboard();
});

function openModal() { modal.style.display = "flex"; }
function closeModal() { modal.style.display = "none"; }

function setType(type) {
  state.type = type;
  document.querySelectorAll(".type-btns button").forEach(b => b.classList.remove("active"));
  document.querySelector(`.type-btns .${type}`).classList.add("active");
}

function saveBudget() {
  const value = Number(budgetInput.value);
  if (value <= 0) return;
  state.budget = value;
  localStorage.setItem("budget", value);
  renderDashboard();
}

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

function renderDashboard() {
  const txs = state.transactions.filter(t =>
    t.category.toLowerCase().includes(state.search) ||
    (t.note || "").toLowerCase().includes(state.search)
  );

  const income = txs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = txs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);

  incomeEl.textContent = "₹" + income.toLocaleString();
  expenseEl.textContent = "₹" + expense.toLocaleString();
  balanceEl.textContent = "₹" + (income - expense).toLocaleString();

  const raw = state.budget > 0 ? (expense / state.budget) * 100 : 0;
  const percent = Math.min(raw, 100);
  
  budgetFill.style.width = percent + "%";
  budgetFill.style.background = percent < 70 ? "#22c55e" : percent < 90 ? "#f59e0b" : "#ef4444";

  budgetText.textContent =
    raw < 70 ? `✓ Within budget (${raw.toFixed(0)}%)` :
    raw < 100 ? `⚠ Approaching limit (${raw.toFixed(0)}%)` :
    `⚠ Budget exceeded by ₹${(expense - state.budget).toLocaleString()}`;


    list.innerHTML = "";
  const sortedTxs = [...txs].sort((a,b) => b.id - a.id);
  
  if (sortedTxs.length === 0) {
    list.innerHTML = `<div style="text-align:center; color:#9ca3af; padding: 20px;">No transactions found.</div>`;
  } else {
    sortedTxs.forEach(t => {
      const isIncome = t.type === "income";
      list.innerHTML += `
        <div class="tx">
          <div class="tx-left">
            <div class="tx-icon ${t.type}">
              ${isIncome ? "↓" : "↑"}
            </div>
            <div class="tx-details">
              <span class="tx-category">${t.category}</span>
              <span class="tx-note">${t.note || "No details"}</span>
            </div>
          </div>
          <div style="display:flex; align-items:center;">
             <span class="tx-amount ${t.type}">${isIncome ? "+" : "-"}₹${t.amount.toLocaleString()}</span>
             <button class="delete-btn" onclick="deleteTx(${t.id})" title="Delete">✕</button>
          </div>
        </div>`;
    });
  }

  const map = {};
  txs.filter(t=>t.type==="expense").forEach(t=>{
    map[t.category]=(map[t.category]||0)+t.amount;
  });

  const sortedExpenses = Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const maxVal = sortedExpenses.length > 0 ? sortedExpenses[0][1] : 1; // avoid divide by zero

  topList.innerHTML = sortedExpenses.length === 0 
    ? `<div style="color:#9ca3af; font-size:14px;">No expenses yet.</div>`
    : sortedExpenses.map(([c,a],i)=> {
        const barWidth = (a / maxVal) * 100;
        return `
        <div class="top-item">
            <div class="rank-badge">${i+1}</div>
            <div class="top-details">
                <div class="top-cat">
                    <span>${c}</span>
                    <span>₹${a.toLocaleString()}</span>
                </div>
                <div class="bar-bg">
                    <div class="bar-fill" style="width: ${barWidth}%"></div>
                </div>
            </div>
        </div>`;
    }).join("");
}
let incomeExpenseChart, categoryChart, trendChart;

function renderAnalytics() {
  const txs = state.transactions;
  const income = txs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = txs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);

  if (incomeExpenseChart) incomeExpenseChart.destroy();
  if (categoryChart) categoryChart.destroy();
  if (trendChart) trendChart.destroy();

  incomeExpenseChart = new Chart(incomeExpenseChartCanvas, {
    type: "bar",
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        label: "Amount",
        data: [income, expense],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderRadius: 8,
        barThickness: 40
      }]
    },
    options: { 
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } }
    }
  });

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
        borderWidth: 0,
        hoverOffset: 10
      }]
    },
    options: { 
      responsive: true, 
      maintainAspectRatio: false,
      cutout: '70%'
    }
  });

  const expenseTxs = txs.filter(t => t.type === "expense").sort((a, b) => a.id - b.id);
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
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: "#fff",
        pointBorderColor: "#6366f1",
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { borderDash: [5, 5] } }
      }
    }
  });

  const balance = income - expense;
  const isNegative = balance < 0;
  
  insightsList.innerHTML = `
    <div class="insight-card ${isNegative ? 'warning' : 'success'}">
        <div class="insight-icon">${isNegative ? '⚠' : '✓'}</div>
        <div class="insight-text">
            <h4>Health</h4>
            <p>${isNegative ? "Expenses exceed income" : "Healthy balance"}</p>
        </div>
    </div>
    
    <div class="insight-card info">
        <div class="insight-icon">📌</div>
        <div class="insight-text">
            <h4>Activity</h4>
            <p>${txs.length} Transactions</p>
        </div>
    </div>

    <div class="insight-card info">
        <div class="insight-icon">💰</div>
        <div class="insight-text">
            <h4>Net Balance</h4>
            <p>₹${balance.toLocaleString()}</p>
        </div>
    </div>
  `;
}