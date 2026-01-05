const searchInput = document.getElementById("searchInput");
const transactionList = document.getElementById("transactionList");
const incomeEl = document.getElementById("totalIncome");
const expenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");

// Load everything
renderDashboard();

function renderDashboard() {
    const transactions = getTransactions();
    renderTransactions(transactions);
    updateSummary(transactions);
    renderCharts(transactions);
}

searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    const transactions = getTransactions();

    const filtered = transactions.filter(tx =>
        tx.category.toLowerCase().includes(query) ||
        (tx.note && tx.note.toLowerCase().includes(query))
    );

    renderTransactions(filtered);
    updateSummary(filtered);
    renderCharts(filtered);
});

/* Render transaction list */
function renderTransactions(transactions) {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `
  <p style="color:#64748b; text-align:center;">
    No transactions yet. Add your first one.
  </p>
`;
        return;
    }

    transactions
        .slice()
        .reverse()
        .forEach(tx => {
            const li = document.createElement("li");
            li.className = tx.type;

            li.innerHTML = `
        <span>${tx.category} - ${tx.note || ""}</span>
        <span>
          ${tx.type === "expense" ? "-" : "+"}${formatCurrency(tx.amount)}
          <button onclick="removeTransaction(${tx.id})">❌</button>
        </span>
      `;

            transactionList.appendChild(li);
        });
}

/* Update summary cards */
function updateSummary(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(tx => {
        if (tx.type === "income") income += tx.amount;
        else expense += tx.amount;
    });

    incomeEl.textContent = formatCurrency(income);
    expenseEl.textContent = formatCurrency(expense);
    balanceEl.textContent = formatCurrency(income - expense);
}

/* Delete transaction */
function removeTransaction(id) {
    deleteTransaction(id);
    renderDashboard();
}
