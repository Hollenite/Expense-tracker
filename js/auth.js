function handleCredentialResponse(response) {
  // Decode JWT token
  const data = parseJwt(response.credential);

  // Save login state
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("userName", data.name);
  localStorage.setItem("userEmail", data.email);
  localStorage.setItem("userPic", data.picture);

  // Redirect to dashboard
  window.location.href = "dashboard.html";
}

// JWT decoder
function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(base64));
}

// Auto redirect if already logged in
if (localStorage.getItem("isLoggedIn") === "true") {
  window.location.href = "dashboard.html";
}
