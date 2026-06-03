# Route Calculator

A React SPA that lets users select two points on a map, calculates the distance and travel price, and generates a QR code linking to a Stripe payment form.

## Features

- **Interactive Map** – Click to select start (green) and end (red) points
- **Path Finder** – Shortest road route via OSRM (driving); distance is route distance, not straight line
- **Price Calculation** – Configurable price per km with real-time total
- **QR Code** – Scannable code encoding your Stripe Payment Link with amount & distance params

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Stripe (optional)**
   - Create a [Stripe Payment Link](https://dashboard.stripe.com/payment-links)
   - Copy the URL (e.g. `https://buy.stripe.com/xxxxxxxxxxxxx`)
   - Create a `.env` file:
     ```
     VITE_STRIPE_PAYMENT_URL=https://buy.stripe.com/your-link
     ```

3. **Run the app**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## How It Works

- First click on the map sets the **start point** (green marker)
- Second click sets the **end point** (red marker); the app fetches the **shortest road route** (OSRM) and draws it on the map
- **Distance** is the actual route length in km (driving), not straight-line
- Adjust **Price per km** to change the total
- Once both points are set, a **QR code** appears linking to your Stripe form
- The URL includes `amount` and `distance_km` as query params for your backend (if needed)

## Tech Stack

- React 19 + TypeScript
- Vite
- MUI (Material UI)
- Leaflet / react-leaflet (map)
- OSRM (router.project-osrm.org) for road routing
- qrcode.react (QR codes)

## Stripe Integration Note

Standard Stripe Payment Links have a fixed price. To charge the calculated amount dynamically:

1. Use a backend to create a [Checkout Session](https://stripe.com/docs/checkout) with the dynamic amount, or
2. Use the `amount` query param from the QR link in a serverless function to create a Checkout Session and redirect

The QR code passes `?amount=XX.XX&distance_km=YY.YY` for this purpose.
