# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A responsive, zero-login peer skill-sharing web application built with **HTML5, CSS3, and Vanilla JavaScript**. Students teach skills they know, learn what they need, and pay each other in time credits instead of money—with strict booking validation, a 2-hour cancellation refund policy, and a fully reconciled credit ledger persisted in `localStorage`.

---

## Features Implemented

### Core Modules
1. **Skill Marketplace**
   - Displays **14 peer skill offers** (exceeding the 12-offer minimum) with title, mentor name, category, level (`Beginner`, `Intermediate`, `Advanced`), duration (`30` or `60` min), credit cost (`1–5`), average rating, and live open slot count.
   - Simultaneous **search** (by skill title, mentor name, or category), **category & level filters**, and **sorting** (featured, credit cost low/high, highest rated, most open slots).
   - **Fully Booked** badge and disabled booking action when no open future slots remain.
   - **Self-booking prevention** (`Your Offer` indicator + explicit validation block).

2. **Credit Wallet & Reconciled Ledger**
   - Every member starts with **10 credits**.
   - Live balance always equals `10 + sum(ledger entries)` with an explicit reconciliation formula banner.
   - Complete transaction ledger recording every `booking`, `refund`, and `earning` with timestamp, session ID, description, and signed amount.
   - Filterable ledger tabs (`All`, `Bookings`, `Refunds`, `Earnings`) and **CSV Export**.

3. **Session Booking & Strict Validation**
   - Multi-day time slots over the next 7 days; 1 learner per slot.
   - Booking immediately deducts credits, records a `booking` ledger entry, and displays a confirmation modal with a unique **Booking ID** (`BK-XXXX`).
   - Enforces all 5 mandatory booking blocks with clear messages:
     1. Self-booking blocked
     2. Slot already taken or in the past blocked
     3. Maximum **3 active bookings** per learner enforced
     4. Overlapping session time intervals blocked
     5. Insufficient credit balance blocked

4. **My Sessions**
   - Lists learner sessions with Booking ID, skill, mentor, scheduled time, credit cost, and status (`Booked`, `Completed`, `Cancelled`).
   - **2-Hour Cancellation Rule**:
     - `>= 2 hours` before start: **100% full refund**
     - `< 2 hours` before start: **50% refund, rounded down** (`Math.floor(cost * 0.5)`)
     - Cancelling frees the time slot immediately and logs a `refund` entry in the ledger.
   - **Single 1–5 Star Rating**: Learners can rate a `Completed` session once; the offer's average rating updates immediately and duplicate ratings are blocked.

5. **Mentor Desk**
   - **Create Skill Offer** form with full validation (non-empty title, category, level, 30/60 min duration, 1–5 credits, and at least one future non-overlapping slot within 7 days).
   - **Bookings on My Offers** sorted chronologically by start time.
   - **Mark Completed** allowed only on `Booked` sessions **after** their start time (blocks pre-start completions and `Cancelled` sessions); credits move to the mentor's wallet with an `earning` ledger entry.

### Differentiators & Optional Enhancements
- **Demo Member Switcher** across 6 pre-seeded members (`Aarav Sharma`, `Maya Lin`, `Rohan Verma`, `Sofia Patel`, `Liam O'Connor`, `Zara Khan`) so both learner and mentor flows can be tested immediately.
- **Roll Number Display** prominently shown in the landing header, hero banner, and footer (click the Roll No pill to update it directly and persist it).
- **Reset Demo** control restoring initial seeded state cleanly.
- **Recommended for You** strip suggesting open offers in categories a member has previously booked.
- **7-Day Calendar View** toggle in My Sessions.
- **Top Mentors Leaderboard** ranked by completed sessions, average rating, and credits earned.
- **CSV Ledger Export** in Credit Wallet.
- **Light & Dark Mode** toggle persisted in `localStorage`.

---

## Project Structure

```text
skillswap/
├── index.html      # Application shell, navigation, module views, and accessible modals
├── styles.css      # Responsive startup-grade UI styles & light/dark theme tokens
├── js/
│   ├── store.js    # Centralized state, localStorage persistence, and business rules engine
│   └── app.js      # UI rendering, event handling, modals, and toast notifications
└── README.md       # Setup, architecture, and verification guide
```

---

## Local Setup & Running

No build step or external dependencies are required.

### Option 1: Open via Local HTTP Server (Recommended)
```bash
cd skillswap
python3 -m http.server 8080
```
Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Option 2: Open Directly
Double-click `index.html` to open it directly in any modern browser (`file://` compatible).

### Customizing Your Roll Number
- Click the **Roll No** pill in the top header directly in the browser, **or**
- Update `DEFAULT_ROLL_NO` in `js/store.js`.

---

## Deployment Guide (Static Hosting)

This app runs 100% client-side with zero sign-in required:
- **Vercel**: Run `npx vercel` inside the project directory (or import the GitHub repo as a static site).
- **Netlify**: Drag and drop the `skillswap/` folder into Netlify Drop, or connect the repo with empty build command and publish directory `.`.
- **GitHub Pages**: Push to GitHub and enable **Settings → Pages → Deploy from branch (`main` / root)**.

---

## Verification Scenarios Included

Switch between pre-seeded members to verify every scenario immediately:
- **Aarav Sharma (`10 cr`, `0/3` active)**: Book a 3-credit session (`o1` at `+3h`) → balance becomes `7 cr`; try booking his own offer (`o6`) → blocked; try `o8`'s past slot → blocked; try `o7` → Fully Booked.
- **Maya Lin (`4 cr`, `2/3` active)**: Try booking a 5-credit session (`o2`) → blocked (not enough credits); try booking `o14` at `+5h` → blocked (time overlap with `BK-1005`); cancel `BK-1005` (`+5h`) → full `+3 cr` refund; cancel `BK-1004` (`+1h`) → `50%` rounded-down `+1 cr` refund.
- **Rohan Verma (`2 cr`, `3/3` active)**: Try booking a 4th session → blocked (3-booking limit reached); rate `BK-1002` (`Completed`) → average rating updates and second rating is blocked.
- **Sofia Patel (Mentor)**: Open **Mentor Desk** → mark `BK-1003` (`-45m`, already started) as **Completed** → Sofia's balance increases by `+3 cr`; try marking `BK-1004` (`+1h`) Completed → blocked before start time.
- **Page Refresh**: Reload the browser at any point — all balances, bookings, ratings, offers, theme, and roll number persist via `localStorage`.
