# AutoVerse — 5-Minute Live Demonstration Script

Use this structured flow during FSD evaluation to showcase every core MERN capability clearly.

## 0:00 – 0:45 | Introduction & Homepage

- Open the live AutoVerse URL.
- Highlight the brand identity (*AutoVerse — Discover. Compare. Drive.*), original SVG logo, dark/light theme toggle, responsive navbar, and live MongoDB catalog counters.
- Search for `"Electric"` or `"SUV"` from the hero search bar to jump into discovery.

## 0:45 – 1:35 | Vehicle Discovery & Details

- On `/explore`, apply multiple filters (e.g., Fuel Type = `Electric`, Sort = `Power: High to Low`).
- Show how URL query parameters update so filtered views are shareable.
- Open a vehicle's detail page (`/cars/:slug`), show normalized specifications, INR pricing notice, features, and conditional EV vs. ICE specs.

## 1:35 – 2:30 | Advanced Comparison Engine

- Add 2 or 3 vehicles (e.g., an EV and a Petrol SUV) to compare using the card compare icon.
- Open `/compare`. Point out:
  - Separate rows for EV range (`km`) vs. ICE mileage (`km/l`).
  - Toggle **Show differences only**.
  - Scroll down to the interactive Recharts visualizations (Horsepower & Torque, Pricing in Lakhs, 0–100 km/h).
  - Emphasize no arbitrary "overall winner" score.

## 2:30 – 3:15 | Rule-Based Recommendation Quiz

- Navigate to `/recommend`.
- Select Budget = `₹35 Lakh`, Body = `SUV`, Fuel = `Electric`, Seats = `5+`, Driving = `City Commute`, Priority = `Safety`, `Efficiency`.
- Click **Get Recommendations** and explain the transparent scoring algorithm (`matchPercentage`, supporting reasons, and honest trade-offs — explicitly rule-based, not fake AI).

## 3:15 – 4:15 | Auth, My Garage & Reviews

- Register a new user (or sign in) at `/login`.
- Save a vehicle to **My Garage** (`/garage`), save a comparison to **Comparison History** (`/comparisons`), and post a review on a vehicle detail page.
- Refresh the page to prove real MongoDB persistence (not `localStorage` mocks).
- Edit/delete the review in **My Reviews** (`/my-reviews`).

## 4:15 – 5:00 | Admin Console & Wrap-Up

- Sign in as Administrator and navigate to `/admin`.
- Show live MongoDB analytics (KPI cards + Brand BarChart + Fuel PieChart).
- Briefly open **Vehicles** (`/admin/vehicles`) to demonstrate CRUD and delete confirmation dialog, and **Review Moderation** (`/admin/reviews`).
- Mention GitHub commit history, automated Vitest/Supertest/RTL tests, GitHub Actions CI, and conclude with the submission links.
