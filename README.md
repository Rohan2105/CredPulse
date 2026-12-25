# CredPulse — Personal Credit Score Optimizer

A privacy-first, client-side CIBIL credit score improvement dashboard, what-if simulator, and dynamic action-plan tracker built with React, Vite, and Tailwind CSS.

CredPulse runs entirely in the browser using real user inputs—no demo data, no backend servers, no login, and no PAN or banking credentials required.

## Key Features

- **4-Step Guided Onboarding Wizard:** Collects actual credit profile inputs including current CIBIL score (300–900), active credit cards (limit, balance, due date), active loans (type, sanctioned amount, remaining balance, monthly EMI), payment history (30/60/90+ day late payments), hard inquiries (last 6 months), and oldest credit account age.
- **New-to-Credit Starter Blueprint:** Dedicated 5-step checklist for first-time borrowers with no credit score yet (NH / -1 status), covering secured FD-backed cards, utilization limits, auto-pay, inquiry spacing, and CIBIL report verification.
- **Dynamic Score Gauge & Factor Breakdown:** Visualizes your self-reported CIBIL score against standard scoring weights (Payment History 35%, Utilization 30%, Credit Age 15%, Credit Mix 10%, Hard Inquiries 10%) along with key metrics in INR (₹).
- **Interactive What-If Score Simulator:** Test exact credit card paydown amounts, credit limit increases, on-time payment streaks (3, 6, or 12 months), and new hard inquiries to see projected score changes based on your real balances.
- **Personalized Action Plan Tracker:** Generates prioritized, checkable recommendations tailored to your actual card utilization, late payments, inquiries, and credit age, with live progress tracking.
- **100% Local Privacy & Portable Backups:** All data stays inside browser `localStorage` (`credpulse_user_profile_v1`). Includes built-in **JSON Export**, **JSON Import**, **Edit Profile**, and **Reset Data** controls.

## Tech Stack

- **Frontend:** React 18, Vite 6
- **Styling:** Tailwind CSS 3, PostCSS, Autoprefixer
- **Icons:** Lucide React
- **Storage:** Browser `localStorage` (client-side only)
- **Deployment:** Vercel (configured with `vercel.json` SPA rewrites)

## Project Structure

```text
credpulse/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── .gitignore
└── src/
    ├── main.jsx
    ├── index.css
    └── App.jsx
