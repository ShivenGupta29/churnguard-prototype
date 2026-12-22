# ChurnGuard — Customer Risk Detection System (Prototype)

An interactive web prototype for **Assignment 6: Prototyping for Engineers**, built by **Team 404: New Era**.

**ChurnGuard** helps subscription businesses (broadband, telecom, SaaS, OTT) identify customers at risk of cancelling *before* they churn by combining a daily **0–100 ML Risk Score**, the **top 3 plain-language warning reasons**, a **ranked call list**, and **human-in-the-loop recovery workflows**.

---

## Team 404: New Era

| Member | Student ID | GitHub |
|---|---|---|
| Shiven Gupta | 241001001286 | Project Owner |
| Purvi Gupta | 241001001162 | [@purvig847-pixel](https://github.com/purvig847-pixel) |
| Parna Ray | 241001001191 | [@rayparna2004-mr](https://github.com/rayparna2004-mr) |
| Rishika Jha | 241001001289 | [@jha-rishika](https://github.com/jha-rishika) |

---

## Prototype Screens & Features

1. **Role Selection (`Screen 0`):** Enter as **Retention Manager (Riya · Owner)** or **Retention Agent (Karan · Operator)** and switch roles anytime.
2. **Overview Dashboard:** Daily Summary Alert banner (with email preview modal), live KPIs (*High-Risk*, *Customers Saved*, *Pending Follow-Ups*, *Scoring Mode*), SVG Risk Band Distribution chart, and Top Churn Warning Signals.
3. **Ranked Call List:** Search by name, ID, plan, or reason; filter by risk band (*High / Medium / Low / Pending Follow-Up / Do Not Contact*) or signal type; sort by score, MRR, or name.
4. **Customer Risk Profile:** Radial 0–100 score gauge, top 3 plain-language churn reasons, human-reviewed suggested action, 6-week usage trend chart, account timeline, and a live **Outcome Logger** (*Retained*, *Follow-Up Scheduled*, *Unreachable*, *False Alarm*, *Churned*) persisted in `localStorage`.
5. **Recovery & Edge Cases (4 Unexpected Situations):**
   - **Stale Data Feed (>24h late):** Displays a global warning banner and switches to **Rule-Based Backup flags** (*14+ days no login*, *2+ complaints*, *failed payment*).
   - **Customer Unreachable:** Automatically queues an **SMS retry in 3 days**.
   - **False Alarm Feedback:** Logs feedback for monthly ML retraining.
   - **Do Not Contact (DPDP Act 2023):** Locks outreach buttons and allows internal compliance review only.
6. **Manager Insights & Prototype Checklist:** Live saved/at-risk monthly revenue, outcome breakdown, cross-role activity log, and an in-app **Prototype Checklist** modal.

---

## Color Palette

| Role | Hex |
|---|---|
| Background / Cream | `#FFF3E7` |
| Accent / Blush | `#EECAC1` |
| Primary Action / Sage | `#527553` |
| Typography & Sidebar / Pine | `#3C4D3E` |

---

## Project Structure

```text
├── index.html       # Multi-screen app shell, modals & role entry
├── styles.css       # Custom theme & responsive layout
├── data.js          # Mock subscriber dataset & activity log
├── app.js           # Interactive state, charts, filters & edge cases
├── vercel.json      # Static hosting config & security headers for Vercel
├── .vercelignore    # Ignored files for Vercel uploads
├── .gitignore       # Ignored files for Git/GitHub
└── README.md        # Project documentation
```

---

## Running Locally

Because this is a zero-dependency static web app, you can run it either way:

- **Option 1:** Double-click `index.html` to open it in any browser.
- **Option 2 (Local Server):**
  ```bash
  npx serve .
  ```
  Then open the URL printed in your terminal (e.g. `http://localhost:3000`).

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your GitHub repository.
3. Keep **Framework Preset** as **Other** and leave **Build Command** empty.
4. Click **Deploy** — `vercel.json` handles clean URLs and security headers automatically.

---

## Team Collaboration Workflow

1. Pull the latest `main` branch before starting work:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create a branch for your task (for example, `feature/update-data` or `fix/mobile-layout`):
   ```bash
   git checkout -b feature/your-task
   ```
3. Make changes, commit, and push your branch:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push -u origin feature/your-task
   ```
4. Open a **Pull Request (PR)** on GitHub into `main` so a teammate can review and merge it cleanly.
