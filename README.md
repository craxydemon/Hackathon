# Blue Dart — TruthGate ("No Proof, No Status")

A working hackathon prototype for **TruthGate**, a tamper-resistant delivery verification system built with **FastAPI (Python)** + in-memory state and a mobile-first **HTML/CSS/JS** frontend.

# Access the preview here:
https://prototype.ojasdsouza.in
## Quick Start

1. **Activate / use `.venv` and run the server**:
   ```powershell
   .\.venv\Scripts\uvicorn.exe app:app --reload --port 8000
   ```
2. **Optional — Set your test location**:
   Edit `TEST_CONSIGNEE_LAT` / `TEST_CONSIGNEE_LNG` at the top of `config.py` so Shipment #1 (`BD-8849201`) matches your physical location.
3. **Open the views**:
   - **Split-Screen Workspace (Rider + Customer + Dashboard)**: http://localhost:8000/
   - **Rider App (mobile)**: http://localhost:8000/rider
   - **Customer Phone (simulated)**: http://localhost:8000/customer
   - **Supervisor Dashboard**: http://localhost:8000/dashboard

---

## Live TruthGate Demo Flow

- **Case 1: PASS (On-Spot QR Flow)**
  1. Click **Case 1: PASS (QR Flow)** (or tap **ARRIVED** at valid GPS). Note the Customer Phone QR screen stays **blank** until presence is confirmed.
  2. Tap **Yes — Present** -> the 60s signed QR appears on `/customer`.
  3. Scan with camera or click **Simulate Scan (Customer Active QR)** -> **DELIVERED** (`+1` rider credit).
- **Customer Not There (4 Photos + ₹5/min Timer + Automated AI Call)**
  1. Tap **ARRIVED** -> tap **Not There** (Customer QR stays **blank**).
  2. A **₹5/min waiting timer (max 10 min)** starts and an **Automated AI Voice Call (2 × 15s rings)** rings on `/customer`.
     - If customer taps **Answer YES — I'm at location**, the call bridges live to the rider for pin/gate clarification.
     - If **Answer NO / Ring Out**, capture the 4 photos (**Flat / Door**, **The Parcel**, **Nearest Road**, **Building / Complex** — or click **Generate 4 Test Photos** in **Debug**) and submit.
  3. TruthGate scores **Geofencing (35)**, **Avg Speed & Timing (30)**, **Barometer/Altitude (20)**, and **Photo/Device Integrity (15)**. Score `>= 70` -> **Verified Undelivered = Verified Delivered** (`+1` equal credit + wait pay credited).
- **Case 2: FAIL (Instant Flag)**
  - Click **Case 2: FAIL (Instant Flag)** -> triggers Stage 1 integrity flags (rooted Android / mock GPS / far geofence) -> blocked and escalated to `/dashboard`.
- **Rider Incentive Protections**
  - **4–5 ★ Cushion**: Protects high-rated riders from flags on minor lateness (testable in **Debug** vs `3.5 ★`).
  - **Traffic? Drop 1–2 Orders**: No-fault carryover without bonus penalty.

---

## Hosting on Vercel Later

`vercel.json` and `.vercelignore` are configured for FastAPI on Vercel:
```bash
npm i -g vercel
vercel --prod
```
*(Note: Prototype state in `store.py` is in-memory; on Vercel serverless functions, state persists within a warm instance during a demo and resets on cold starts.)*
