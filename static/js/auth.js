const API = 'http://localhost:5000/api';

// Redirect to dashboard if already logged in
if (localStorage.getItem('token')) window.location.href = '/dashboard';

function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('loginForm').style.display = isLogin ? 'block' : 'none';
  document.getElementById('signupForm').style.display = isLogin ? 'none' : 'block';
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', isLogin ? i === 0 : i === 1);
  });
  hideAlert();
}

function showAlert(msg, type = 'error') {
  const el = document.getElementById('alert');
  el.textContent = msg;
  el.className = `alert alert-${type} show`;
}

function hideAlert() {
  document.getElementById('alert').className = 'alert';
}

function setLoading(btnId, spinnerId, textId, loading, text) {
  document.getElementById(btnId).disabled = loading;
  document.getElementById(spinnerId).className = `spinner ${loading ? 'show' : ''}`;
  document.getElementById(textId).textContent = text;
}

async function handleLogin(e) {
  e.preventDefault();
  hideAlert();
  setLoading('loginBtn', 'loginSpinner', 'loginBtnText', true, 'Logging in...');

  try {
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    window.location.href = '/dashboard';
  } catch (err) {
    showAlert(err.message || 'Login failed. Try again.');
    setLoading('loginBtn', 'loginSpinner', 'loginBtnText', false, 'Login');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  hideAlert();
  setLoading('signupBtn', 'signupSpinner', 'signupBtnText', true, 'Creating account...');

  try {
    const res = await fetch(`${API}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('signupUsername').value,
        email: document.getElementById('signupEmail').value,
        password: document.getElementById('signupPassword').value
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    window.location.href = '/dashboard';
  } catch (err) {
    showAlert(err.message || 'Signup failed. Try again.');
    setLoading('signupBtn', 'signupSpinner', 'signupBtnText', false, 'Create Account');
  }
}
