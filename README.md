# BEL Mechanical Engineering CBT Mock Simulator

Interactive TCS iON–pattern Computer-Based Test (CBT) mock simulator for **Bharat Electronics Limited (BEL) — Probationary Engineer (Mechanical)**.

## Exam Structure
- **Total Questions:** 125 MCQs across 3 sections:
  1. **General Aptitude:** 12 Questions
  2. **Reasoning:** 13 Questions
  3. **Mechanical Engineering:** 100 Questions
- **Duration:** 120 Minutes (drift-free wall-clock countdown timer)
- **Marking Scheme:** `+1` for correct, `−0.25` for incorrect, `0` for unattempted

## Included Papers (500 Questions + 55 Weak-Topic Practice Questions)
1. **BEL Probationary Engineer (Mechanical) — Official PYQ 2023** (`17/12/2023`, 125 Qs)
2. **BEL Exam Practise Set 01 (TCS Pattern)** (125 Qs)
3. **BEL Exam Practise Set 03 (TCS Pattern)** (125 Qs)
4. **BEL Mechanical Internet & YouTube Marathon Mock 01** (125 Qs)

## Features
- Authentic TCS iON 3-section CBT UI with question palette status tracking (`Answered`, `Not Answered`, `Not Visited`, `Marked for Review`, `Answered & Marked`)
- Built-in Scientific Calculator & Full Question Paper viewer
- Full Question & Answer Bank Study Mode
- Post-submit diagnostic dashboard:
  - Paper Difficulty Rating (`1–10` scale)
  - Net Score, Percentage, Accuracy, Section-wise & Topic-wise Breakdown
  - Weak Topics & Prioritized Study Plan
  - **Downloadable Short Notes + 5 Extra PYQ/Internet Questions per Weak Topic** (`.html`/Print-to-PDF & `.md`)
- JSON Paper Importer to push new mock papers directly into the app

## Running Locally
```bash
npm install
npm run dev
```

## Adding New Papers to Codebase
Add new `MockTest` modules inside `src/data/tests/` and register them in `src/data/tests/index.ts`.
