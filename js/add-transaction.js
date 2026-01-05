// Access control
if (localStorage.getItem("isLoggedIn") !== "true") {
  window.location.href = "index.html";
}

let selectedType = null;

const incomeBtn = document.getElementById("incomeBtn");
const expenseBtn = document.getElementById("expenseBtn");
const form = document.getElementById("transactionForm");

incomeBtn.addEventListener("click", () => {
  selectedType = "income";
  incomeBtn.classList.add("active");
  expenseBtn.classList.remove("active");
});

expenseBtn.addEventListener("click", () => {
  selectedType = "expense";
  expenseBtn.classList.add("active");
  incomeBtn.classList.remove("active");
});

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!selectedType) {
    alert("Please select Income or Expense");
    return;
  }

  const transaction = {
    id: generateId(),
    type: selectedType,
    amount: Number(document.getElementById("amount").value),
    category: document.getElementById("category").value.trim(),
    date: new Date().toISOString().split("T")[0], // auto date
    note: document.getElementById("note").value.trim()
  };

  addTransaction(transaction);
  window.location.href = "dashboard.html";
});
