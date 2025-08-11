
async function api(path, options={}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  });
  return res.json();
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    const out = document.getElementById('loginMsg');
    const resp = await api('/api/login', { method: 'POST', body: JSON.stringify({ email, password, remember }) });
    if (resp.success) {
      // BUG: Remember-me checkbox doesn't do anything.
      window.location.href = '/dashboard';
    } else {
      // BUG: generic message ok; but server misuses 200 for failures.
      out.textContent = resp.message || 'Login failed';
    }
  });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' });
    window.location.href = '/';
  });
}

async function renderTx() {
  const tbody = document.querySelector('#txTable tbody');
  if (!tbody) return;
  const from = document.getElementById('from').value;
  const to = document.getElementById('to').value;
  const sort = document.getElementById('sort').value;
  const q = new URLSearchParams({ from, to, sort });
  const resp = await api('/api/transactions?' + q.toString());
  tbody.innerHTML = '';
  resp.data.forEach(tx => {
    // BUG: amount treated as string; formatting inconsistent
    const tr = document.createElement('tr');
    const amt = tx.amount;
    tr.innerHTML = `<td>${tx.date}</td><td>${tx.description}</td><td class="right">${amt}</td>`;
    tbody.appendChild(tr);
  });
}

const filterBtn = document.getElementById('filterBtn');
if (filterBtn) {
  filterBtn.addEventListener('click', renderTx);
  renderTx();
}

const transferForm = document.getElementById('transferForm');
if (transferForm) {
  transferForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const toAccount = document.getElementById('toAccount').value;
    const amount = document.getElementById('amount').value;
    const msg = document.getElementById('transferMsg');

    // Client-side validation only: BUG: allows negative/zero/huge amounts to pass
    if (!toAccount || !amount) {
      msg.textContent = 'Please fill all fields';
      return;
    }
    const resp = await api('/api/transfer', { method: 'POST', body: JSON.stringify({ toAccount, amount }) });
    msg.textContent = resp.success ? 'Transfer scheduled' : (resp.message || 'Error');
    await renderTx();
  });
}
