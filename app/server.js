
import express from 'express';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- Mock data ---
let users = [
  { id: 1, email: 'demo@quicklyinc.com', password: 'Password123', name: 'Demo User', balance: 12500.55 }
];

let transactions = [
  // Some mixed positive/negative, with dates as strings
  { id: 101, date: '2025-07-31', description: 'Client Payment', amount: '1500.00' },
  { id: 102, date: '2025-07-29', description: 'Wire Fee', amount: '-15.00' },
  { id: 103, date: '2025-07-30', description: 'Early Payment Fee', amount: '-123.4' }, // 1 dp to test formatting
  { id: 104, date: '2025-08-01', description: 'Payout', amount: '10000' }, // int string
  { id: 105, date: '2025-08-01', description: 'Refund', amount: '200.5' },
  { id: 106, date: '2025-08-02', description: 'Adjustment', amount: '-2.005' } // 3 dp
];

// --- Auth helpers (INTENTIONAL BUGS INCLUDED) ---
// BUG: Weak login check - only validates email domain, not password properly.
function isValidLogin(email, password) {
  if (!email || !email.includes('@')) return false;
  const domain = email.split('@')[1] || '';
  if (domain.toLowerCase() === 'quicklyinc.com') {
    // Intended: check actual password. BUG: ignores password unless it's literally blank.
    return password !== ''; // Any non-empty password passes if domain matches.
  }
  // Intended: verify exact user + password; BUG: Fallback always false for non-quicklyinc domains.
  return false;
}

// BUG: Session cookie not marked HttpOnly or Secure.
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const ok = isValidLogin(email, password);
  const user = users.find(u => u.email.toLowerCase() == (email || '').toLowerCase());
  if (ok && user) {
    res.cookie('session', JSON.stringify({ email: user.email, name: user.name }), { path: '/' }); // BUG: not HttpOnly/Secure
    // BUG: returns 200 even when partial failures happen; here ok so 200 is fine.
    return res.json({ success: true, name: user.name });
  }
  // BUG: returns 200 with success:false instead of 401 for invalid login.
  return res.json({ success: false, message: 'Invalid credentials' });
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('session', { path: '/' });
  res.json({ success: true });
});

// Return transactions, with optional date filter (?from=YYYY-MM-DD&to=YYYY-MM-DD)
app.get('/api/transactions', (req, res) => {
  let { from, to, sort } = req.query;
  let data = [...transactions];

  // BUG: Uses local date conversion inconsistently leading to off-by-one for some timezones.
  const toDate = (s) => s ? new Date(s) : null;

  if (from) {
    const f = toDate(from);
    data = data.filter(t => toDate(t.date) >= f);
  }
  if (to) {
    const t = toDate(to);
    data = data.filter(tn => toDate(tn.date) <= t);
  }

  // BUG: Sort amounts lexicographically when sort=amount, rather than numerically.
  if (sort === 'amount') {
    data.sort((a, b) => (a.amount > b.amount ? 1 : -1));
  } else if (sort === 'date') {
    data.sort((a, b) => (a.date > b.date ? 1 : -1));
  }

  res.json({ success: true, data });
});

// Transfer endpoint (INTENTIONAL BUGS)
app.post('/api/transfer', (req, res) => {
  const { toAccount, amount } = req.body;
  // BUG: Missing server-side validation for amount <= 0 and large transfers.
  const amt = Number(amount);
  if (isNaN(amt)) {
    return res.status(400).json({ success: false, message: 'Amount must be a number' });
  }
  // BUG: No authentication check for session; anyone can post transfers.
  // BUG: No CSRF protection.
  // Simulate a transfer by pushing a transaction (could be negative or positive).
  transactions.push({
    id: Math.floor(Math.random() * 100000),
    date: new Date().toISOString().slice(0, 10),
    description: `Transfer to ${toAccount || 'UNKNOWN'}`,
    amount: '-' + amt.toString()
  });
  res.json({ success: true, message: 'Transfer scheduled' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Serve "app" pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`QA demo running on http://localhost:${PORT}`));
