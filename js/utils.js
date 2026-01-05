/* Generate unique ID */
function generateId() {
  return Date.now();
}

/* Format currency */
function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

/* Format date */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}
