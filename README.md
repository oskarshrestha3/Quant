# QuantLens

A minimal, dark-mode interactive web app prototype that helps beginners learn quantitative finance directly from realistic stock data. No backend, no build step, and zero external JS dependencies.

## Features

- **3 Local Stocks**: `AAPL` (Apple), `MSFT` (Microsoft), and `NVDA` (NVIDIA), each with 90 trading days of sample daily closing prices and static fundamental data.
- **Beginner Mode Toggle**: Highlights every learnable metric with subtle dotted underlines and contextual cues.
- **Interactive SVG Price Chart**:
  - Live-calculated **SMA 20** and **SMA 50** overlays with toggle buttons.
  - Automatic **Golden / Death Cross** marker dots when both moving averages are enabled.
  - Crosshair hover/touch tooltip displaying date, close price, daily change %, SMA 20, and SMA 50.
- **Metric Cards Grid**: Current Price, SMA 20, SMA 50, EPS (TTM), P/E Ratio, and Debt-to-Equity — plus clickable header fundamentals (Market Cap, Revenue Growth YoY, Dividend Yield).
- **Dynamic Learn Panel**:
  - Clicking any metric pins it in the right-hand drawer (or bottom sheet on mobile); hovering on desktop previews it smoothly.
  - Shows a plain-English definition, symbolic formula with **live numbers plugged in**, rule-based signal interpretation, and a key limitation to watch out for.
  - Keyboard shortcuts: `←` / `→` to step through metrics, `Esc` to close.

## Project Structure

```
quantlens/
├── index.html   # Clean semantic page shell and Learn Panel drawer
├── styles.css   # Dark-mode design tokens, responsive grid, and drawer transitions
├── app.js       # Local dataset, SMA calculation, interpretation engine, and SVG chart
└── README.md
```

## Quick Start

Open `index.html` directly in any modern browser — no server or `npm install` required.

## Disclaimer

> Educational prototype using sample data — not financial advice.
