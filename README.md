# Expense Tracker – DOM-Based Web Application

A fully functional, interactive **Expense Tracker web application** built using **Vanilla JavaScript**, HTML, and CSS.  
This project demonstrates strong fundamentals in **DOM manipulation, event-driven programming, and client-side state management** without using any frontend frameworks.

---

## Live Project

The application is hosted and accessible at:  
https://expense-tracker-alpha1.vercel.app/

---

## Problem Statement

Managing daily income and expenses manually can be inefficient and error-prone.  
This project aims to provide a simple, browser-based solution that allows users to:

- Track income and expenses  
- Monitor budget usage  
- Analyze spending patterns  
- Maintain persistent financial data across sessions  

All functionality is implemented on the **client side** using core JavaScript concepts.

---

## Project Objectives

- Build a **real-world DOM-based web application**
- Apply **JavaScript application logic** without frameworks
- Use **LocalStorage** for persistent client-side state
- Dynamically update the UI based on user interactions
- Practice clean UI flow and modular logic

---

## Technologies Used

- **HTML5** – Structure and semantic layout  
- **CSS3** – Styling, Flexbox, Grid, responsive layout  
- **Vanilla JavaScript (ES6+)** – Core logic, DOM manipulation  
- **Browser APIs** – LocalStorage  
- **Chart.js (CDN)** – Data visualization for analytics  

No frontend frameworks (React, Angular, Vue, jQuery) were used.

---

## Features Implemented

- Add income and expense transactions  
- Delete transactions dynamically  
- Real-time balance, income, and expense calculation  
- Monthly budget tracking with visual progress indicator  
- Persistent data storage using LocalStorage  
- Search and filter transactions  
- Analytics dashboard with charts:
  - Income vs Expense
  - Expense distribution by category
  - Spending trend over time
- Modal-based UI for user interactions
- Login flow using Google Identity Services (client-side only)

---

## DOM Concepts Used

- Dynamic creation and removal of DOM elements  
- Conditional rendering of UI sections  
- Updating styles and attributes using JavaScript  
- Event handling for clicks and input changes  
- Real-time DOM updates based on application state  
- Rendering lists and charts from JavaScript data  

---

## Application State Management

The application maintains a centralized state object that stores:
- Transactions  
- Budget value  
- Search query  
- User session data  

State changes are:
- Persisted using `localStorage`  
- Reflected immediately in the UI through re-rendering functions  

---

## How to Run the Project

1. Clone the repository  
   ```bash
   git clone https://github.com/Hollenite/Expense-tracker.git
   ```

2. Open `index.html` in any modern web browser  
   No server or build tools are required.

---

## Project Structure

```
├── index.html     # Main HTML file
├── styles.css     # Application styling
├── app.js         # JavaScript logic and DOM manipulation
├── README.md      # Project documentation
```

---

## Known Limitations

- Data is stored locally in the browser only  
- No backend or database integration  
- Charts depend on external CDN availability  
- Limited keyboard accessibility support  

---

## Demo Video

A demo video demonstrating:
- Key features  
- User interactions  
- Live DOM updates  

Demo video link:
https://www.youtube.com/watch?v=V9bywU9Qgq4

---

## Submission Details

This project was created as part of the **Web Dev II – Final Project (Batch 2029)** and follows all submission guidelines, including:
- Vanilla JavaScript usage  
- DOM-centric architecture  
- Client-side state handling  

---

## Author

Name: *Ariyan Pradhan*  
Course: Web Dev II  
Batch: 2029  
