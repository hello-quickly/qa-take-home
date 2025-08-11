# Quickly QA Engineer Take‑Home (≤ 4 hours)

Welcome! This is a small fintech‑themed demo app with intentional defects. Your goal is to demonstrate how you test, report, and (optionally) automate.

## What to do

### Part 1 — Test Case Design (≈45 min)

Feature: **Password Reset via Email** (spec below). Write at least **5 positive** and **5 negative/boundary** test cases and note any missing/ambiguous requirements. Include test data.

**Spec**

- Users enter their email to request a reset link.
- If the email is registered, the system sends a reset link that expires in **24 hours**.
- If the email is **not** registered, show: `Email address not found.`
- The reset link should **only work once**.

Deliver as a Markdown/Doc file.

### Part 2 — Bug Hunt (60–75 min)

Run the app and explore Login → Dashboard → Transactions and Transfer.

- Log as many defects as you can.
- For each defect, include: **Title, Steps to reproduce, Expected, Actual, Severity (High/Med/Low)**, and optionally a screenshot.
- Put your reports in a single file or folder (Markdown is fine).

### Part 3 — Optional Automation (60–75 min)

Using your preferred framework (Cypress, Playwright, Selenium, etc.), automate:

- Successful login with valid credentials
- Invalid login shows an error

Include instructions to run your test(s).

### Part 4 — Prioritization (15 min)

You’ll receive a list of **10 example defects** (in the repo `prioritization-defects.json`). Rank High/Med/Low and briefly explain why.

## How to run the demo app

**Requirements**

- Node.js 20+
- macOS, Linux, or Windows

**Setup**

```bash
cd app
npm install
npm start
# App runs at http://localhost:3000
```

**Demo Account**

- Email: `demo@quicklyinc.com`
- Password: `Password123`

> Note: This is a demo. Do not enter real banking information.

## What to submit

- Test cases for Part 1
- Bug reports for Part 2
- (Optional) Automation code + run instructions for Part 3
- Prioritization list for Part 4
- A brief summary (1–2 paragraphs) of your approach

## Timebox

Please keep your total effort to **≤ 4 hours**. It’s okay if you can’t finish everything—prioritize quality and clarity.

## Questions?

If something is unclear, document assumptions and proceed.
