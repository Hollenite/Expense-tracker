let monthlyChartInstance = null;
let categoryChartInstance = null;

function renderCharts(transactions) {
  renderMonthlyChart(transactions);
  renderCategoryChart(transactions);
}

/* MONTHLY EXPENSE LINE CHART */
function renderMonthlyChart(transactions) {
  const ctx = document.getElementById("monthlyChart");

  let balance = 0;
  const balanceData = [];
  const labels = [];

  transactions.forEach((tx, index) => {
    if (tx.type === "income") {
      balance += tx.amount;
    } else {
      balance -= tx.amount;
    }

    balanceData.push(balance);
    labels.push(`Txn ${index + 1}`);
  });

  if (monthlyChartInstance) monthlyChartInstance.destroy();

  monthlyChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Balance Progression",
          data: balanceData,
          borderColor: "#4f46e5",
          backgroundColor: "rgba(79,70,229,0.2)",
          tension: 0.4
        }
      ]
    }
  });
}


/* CATEGORY DOUGHNUT CHART */
function renderCategoryChart(transactions) {
  const ctx = document.getElementById("categoryChart");

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(tx => {
    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  });

  if (categoryChartInstance) categoryChartInstance.destroy();

  categoryChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Income", "Expense"],
      datasets: [
        {
          data: [totalIncome, totalExpense],
          backgroundColor: ["#22c55e", "#ef4444"]
        }
      ]
    }
  });
}

