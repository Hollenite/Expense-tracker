const STORAGE_KEY = "transactions";

/* Get all transactions */
function getTransactions() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

/* Save transactions */
function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/* Add a transaction */
function addTransaction(transaction) {
  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);
}

/* Delete a transaction by id */
function deleteTransaction(id) {
  let transactions = getTransactions();
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions(transactions);
}

/* Clear all transactions (on logout if needed) */
function clearTransactions() {
  localStorage.removeItem(STORAGE_KEY);
}
