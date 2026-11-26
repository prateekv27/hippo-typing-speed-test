const loginForm = document.getElementById('loginForm');
const loginSection = document.getElementById('login-section');
const gameSection = document.getElementById('game-section');
const userBar = document.getElementById('user-bar');
const welcomeUser = document.getElementById('welcome-user');
const logoutBtn = document.getElementById('logoutBtn');

const usernameInput = document.getElementById('username');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

const usernameError = document.getElementById('usernameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

function setError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.classList.add('input-error');
}

function clearError(inputEl, errorEl) {
  errorEl.textContent = '';
  inputEl.classList.remove('input-error');
}

function validateForm() {
  let isValid = true;

  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;


  const usernameRegex = /^[a-zA-Z0-9_]{3,16}$/;
  if (username === '') {
    setError(usernameInput, usernameError, 'Username is required.');
    isValid = false;
  } else if (!usernameRegex.test(username)) {
    setError(usernameInput, usernameError, 'Use 3–16 characters (letters, numbers, or _).');
    isValid = false;
  } else {
    clearError(usernameInput, usernameError);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === '') {
    setError(emailInput, emailError, 'Email is required.');
    isValid = false;
  } else if (!emailRegex.test(email)) {
    setError(emailInput, emailError, 'Enter a valid email address.');
    isValid = false;
  } else {
    clearError(emailInput, emailError);
  }

  if (password === '') {
    setError(passwordInput, passwordError, 'Password is required.');
    isValid = false;
  } else if (password.length < 6) {
    setError(passwordInput, passwordError, 'Password must be at least 6 characters.');
    isValid = false;
  } else if (!/\d/.test(password)) {
    setError(passwordInput, passwordError, 'Password must include at least one number.');
    isValid = false;
  } else {
    clearError(passwordInput, passwordError);
  }

  return isValid;
}

function showGame(username) {
  loginSection.classList.add('hidden');
  gameSection.classList.remove('hidden');
  userBar.classList.remove('hidden');
  welcomeUser.textContent = `Hi, ${username}`;
  newGame();
}

function showLogin() {
  clearInterval(window.timer);
  gameSection.classList.add('hidden');
  userBar.classList.add('hidden');
  loginSection.classList.remove('hidden');
  loginForm.reset();
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Stops page reload so JS handles everything

  if (validateForm()) {
    const username = usernameInput.value.trim();
    localStorage.setItem('hippoUser', username);
    showGame(username);
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('hippoUser');
  showLogin();
});


const savedUser = localStorage.getItem('hippoUser');
if (savedUser) {
  showGame(savedUser);
} else {
  showLogin();
}