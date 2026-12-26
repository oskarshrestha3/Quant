/* ============================================================================
   QuantLens — Client-Side Logic, Calculations & Dynamic Learn Panel
   ----------------------------------------------------------------------------
   Sections:
     1. Local Sample Dataset (90 trading days per stock)
     2. Quantitative Calculation Helpers (SMA, % change, formatters)
     3. Rule-Based Metric Interpretation Engine
     4. Application State & DOM References
     5. Interactive SVG Price Chart Renderer
     6. UI Rendering & Learn Panel Controller
     7. Event Listeners & Initialization
   ============================================================================ */

"use strict";

/* ============================================================================
   1. LOCAL SAMPLE DATASET
   ----------------------------------------------------------------------------
   Each stock stores:
     - 90 weekday closing prices (matching `TRADING_DATES`) so SMA 20 & SMA 50
       are computed dynamically from raw price arrays.
     - Static fundamental fields sized to realistic scales.
     - `price` is derived directly from the final closing price in `prices`
       so the chart, cards, and formulas always agree.
   ============================================================================ */

const TRADING_DATES = [
  "2026-08-21","2026-08-24","2026-08-25","2026-08-26","2026-08-27","2026-08-28","2026-08-31","2026-09-01","2026-09-02","2026-09-03",
  "2026-09-04","2026-09-07","2026-09-08","2026-09-09","2026-09-10","2026-09-11","2026-09-14","2026-09-15","2026-09-16","2026-09-17",
  "2026-09-18","2026-09-21","2026-09-22","2026-09-23","2026-09-24","2026-09-25","2026-09-28","2026-09-29","2026-09-30","2026-10-01",
  "2026-10-02","2026-10-05","2026-10-06","2026-10-07","2026-10-08","2026-10-09","2026-10-12","2026-10-13","2026-10-14","2026-10-15",
  "2026-10-16","2026-10-19","2026-10-20","2026-10-21","2026-10-22","2026-10-23","2026-10-26","2026-10-27","2026-10-28","2026-10-29",
  "2026-10-30","2026-11-02","2026-11-03","2026-11-04","2026-11-05","2026-11-06","2026-11-09","2026-11-10","2026-11-11","2026-11-12",
  "2026-11-13","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20","2026-11-23","2026-11-24","2026-11-25","2026-11-26",
  "2026-11-27","2026-11-30","2026-12-01","2026-12-02","2026-12-03","2026-12-04","2026-12-07","2026-12-08","2026-12-09","2026-12-10",
  "2026-12-11","2026-12-14","2026-12-15","2026-12-16","2026-12-17","2026-12-18","2026-12-21","2026-12-22","2026-12-23","2026-12-24"
];

const STOCK_DATA = {
  AAPL: {
    symbol: "AAPL",
    name: "Apple Inc.",
    sector: "Consumer Technology",
    marketCap: 3412, // in $ billions ($3.41T)
    peRatio: 28.6,
    eps: 7.85,
    revenueGrowth: 6.4, // % YoY
    debtToEquity: 1.45,
    dividendYield: 0.44, // %
    // 90 mock daily closing prices showing a steady uptrend (Price > SMA 20 > SMA 50)
    prices: [
      196.47,199.51,198.97,199.80,199.11,200.81,200.77,202.75,200.06,199.83,
      201.52,203.64,202.34,204.78,203.50,202.36,202.56,204.45,203.22,204.32,
      207.09,205.44,204.94,207.82,205.68,208.38,205.87,207.23,208.76,206.73,
      207.78,208.27,206.78,204.19,204.32,204.01,205.32,202.90,205.35,202.92,
      202.88,202.07,205.67,203.22,201.76,204.13,202.88,205.19,203.50,205.15,
      207.63,204.90,206.03,207.96,209.98,208.38,208.66,210.88,208.75,212.31,
      212.01,212.36,212.40,214.76,213.18,213.13,213.44,214.75,216.61,217.01,
      215.10,215.58,218.78,216.45,219.38,219.50,219.63,218.59,220.51,221.26,
      221.69,222.67,220.37,223.70,223.88,223.44,223.80,223.94,222.83,224.51
    ]
  },
  MSFT: {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    sector: "Enterprise Software & Cloud",
    marketCap: 3064, // $3.06T
    peRatio: 33.2,
    eps: 12.42,
    revenueGrowth: 15.8,
    debtToEquity: 0.32,
    dividendYield: 0.78,
    // 90 mock daily closing prices showing an early rally followed by a pullback (Price < SMA 20 < SMA 50)
    prices: [
      401.33,408.12,403.55,406.32,406.16,406.46,408.62,408.50,408.66,408.25,
      409.69,413.86,414.28,415.58,413.33,415.82,413.82,420.54,417.04,416.70,
      421.66,417.62,421.13,421.73,424.43,420.76,427.20,427.51,427.03,429.24,
      424.55,427.93,426.47,431.90,426.22,428.09,429.04,433.79,433.23,432.45,
      434.08,432.52,431.15,430.37,435.27,434.81,438.17,438.31,433.48,438.85,
      433.66,440.69,438.69,436.68,437.55,439.67,439.67,437.74,435.95,433.54,
      433.66,436.19,433.07,435.63,432.01,434.86,432.60,433.51,432.76,431.56,
      432.57,431.18,430.22,425.15,427.07,426.85,427.99,423.95,426.70,420.56,
      422.82,423.52,421.03,416.53,418.69,412.99,413.36,412.28,410.88,412.34
    ]
  },
  NVDA: {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    sector: "Semiconductors & AI Compute",
    marketCap: 3368, // $3.37T
    peRatio: 49.8,
    eps: 2.76,
    revenueGrowth: 93.6,
    debtToEquity: 0.17,
    dividendYield: 0.03,
    // 90 mock daily closing prices showing high volatility, mid-period dip, and breakout rebound
    prices: [
      110.76,110.74,108.62,110.47,110.29,113.00,111.64,112.69,112.31,114.97,
      116.52,116.77,118.66,118.36,117.44,122.77,117.70,121.89,122.89,122.90,
      123.31,124.64,122.00,124.45,119.22,118.62,120.69,118.24,114.56,113.74,
      116.02,116.36,115.66,116.51,113.38,111.11,109.27,110.01,112.08,110.97,
      105.34,104.00,103.89,109.41,110.07,108.76,112.76,112.99,114.95,110.37,
      114.13,114.19,116.88,118.41,118.58,119.87,122.63,121.55,124.65,126.13,
      121.77,125.91,128.37,126.75,125.32,129.14,126.73,129.77,129.68,131.43,
      126.57,132.77,130.56,128.05,130.01,129.50,132.58,129.21,134.46,136.08,
      132.90,133.42,136.07,133.41,137.02,138.17,139.23,136.30,134.32,137.45
    ]
  }
};

/* Primary order for the 6 Metric Cards Grid */
const PRIMARY_METRICS = ["price", "sma20", "sma50", "eps", "peRatio", "debtToEquity"];

/* Complete navigation order inside the Learn Panel (all 9 learnable metrics) */
const ALL_METRICS = [
  "price",
  "sma20",
  "sma50",
  "eps",
  "peRatio",
  "debtToEquity",
  "marketCap",
  "revenueGrowth",
  "dividendYield"
];

/* ============================================================================
   2. QUANTITATIVE CALCULATION HELPERS
   ============================================================================ */

/**
 * Computes a rolling Simple Moving Average (SMA) series for a given window size.
 *
 * How it works:
 * - For each day index `i`, if fewer than `period` days exist yet, we emit `null`
 *   (there isn't enough history to calculate an honest average).
 * - Once `i >= period - 1`, we maintain a running sum by adding the newest close
 *   and subtracting the close that just fell out of the window — O(n) total time.
 *
 * @param {number[]} prices - Ordered array of daily closing prices.
 * @param {number} period   - Window length (e.g., 20 or 50 trading days).
 * @returns {(number|null)[]} Array of the same length containing SMA values.
 */
function calculateSMA(prices, period) {
  const result = new Array(prices.length).fill(null);
  let rollingSum = 0;

  for (let i = 0; i < prices.length; i++) {
    rollingSum += prices[i];

    // Remove the price that just left the sliding window
    if (i >= period) {
      rollingSum -= prices[i - period];
    }

    // Record the average only once we have a full window of `period` days
    if (i >= period - 1) {
      result[i] = rollingSum / period;
    }
  }

  return result;
}

/**
 * Finds indices where SMA 20 crosses above ("golden") or below ("death") SMA 50.
 * Ignores ultra-brief 1-day whipsaws so visual crossover markers stay uncluttered.
 */
function findSMACrossovers(sma20, sma50) {
  const crosses = [];
  for (let i = 1; i < sma20.length; i++) {
    if (sma20[i - 1] === null || sma50[i - 1] === null) continue;
    const prevDiff = sma20[i - 1] - sma50[i - 1];
    const currDiff = sma20[i] - sma50[i];

    let type = null;
    if (prevDiff <= 0 && currDiff > 0) type = "golden";
    else if (prevDiff >= 0 && currDiff < 0) type = "death";

    if (type) {
      const last = crosses[crosses.length - 1];
      if (last && i - last.index <= 2) {
        crosses.pop(); // cancel immediate back-to-back noise flip
      } else {
        crosses.push({ index: i, type, value: sma20[i] });
      }
    }
  }
  return crosses;
}

/** Calculates percentage difference between `current` and `reference`. */
function pctDiff(current, reference) {
  return ((current - reference) / reference) * 100;
}

/** Formatting helpers for consistent monospace presentation. */
const fmt = {
  currency: (n) => `$${n.toFixed(2)}`,
  signedCurrency: (n) => `${n >= 0 ? "+" : "-"}$${Math.abs(n).toFixed(2)}`,
  signedPct: (n, digits = 2) => `${n >= 0 ? "+" : ""}${n.toFixed(digits)}%`,
  marketCap: (billions) =>
    billions >= 1000 ? `$${(billions / 1000).toFixed(2)}T` : `$${billions.toFixed(0)}B`,
  shortDate: (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[m - 1]} ${d}`;
  },
  fullDate: (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[m - 1]} ${d}, ${y}`;
  }
};

/* ============================================================================
   3. RULE-BASED METRIC INTERPRETATION ENGINE
   ----------------------------------------------------------------------------
   Every metric returns the 4 structured fields for the Learn Panel:
     a) definition     — plain-English 1–2 sentence explanation
     b) formula        — clean symbolic formula (+ live substituted calculation)
     c) interpretation — dynamic rule-based takeaway for THIS stock's value
     d) limitation     — 1 sentence on what to watch out for
   ============================================================================ */

function buildComputedStock(symbol) {
  const stock = STOCK_DATA[symbol];
  const prices = stock.prices;
  const sma20Series = calculateSMA(prices, 20);
  const sma50Series = calculateSMA(prices, 50);

  const currentPrice = prices[prices.length - 1];
  const prevPrice = prices[prices.length - 2];
  const startPrice = prices[0];

  const sma20 = sma20Series[sma20Series.length - 1];
  const sma50 = sma50Series[sma50Series.length - 1];

  return {
    ...stock,
    currentPrice,
    prevPrice,
    dailyChange: currentPrice - prevPrice,
    dailyChangePct: pctDiff(currentPrice, prevPrice),
    periodChangePct: pctDiff(currentPrice, startPrice),
    periodLow: Math.min(...prices),
    periodHigh: Math.max(...prices),
    sma20Series,
    sma50Series,
    sma20,
    sma50,
    crossovers: findSMACrossovers(sma20Series, sma50Series)
  };
}

function evaluateMetric(metricKey, data) {
  const { symbol, name, currentPrice, prevPrice, periodChangePct, periodLow, periodHigh, sma20, sma50 } = data;

  switch (metricKey) {
    case "price": {
      const vsSma50 = pctDiff(currentPrice, sma50);
      const posInRange = ((currentPrice - periodLow) / (periodHigh - periodLow)) * 100;
      const tone = vsSma50 >= 2 ? "positive" : vsSma50 >= -2 ? "caution" : "negative";
      const signal = vsSma50 >= 2 ? "Uptrend" : vsSma50 >= -2 ? "Consolidating" : "Pullback";

      let interpretation = "";
      if (currentPrice > sma50 && currentPrice > sma20) {
        interpretation = `${name} trades ${fmt.signedPct(vsSma50)} above its SMA 50 and sits near ${posInRange.toFixed(0)}% of its 90-day range, showing healthy upward momentum across short and medium timeframes.`;
      } else if (currentPrice < sma50 && currentPrice < sma20) {
        interpretation = `${name} trades ${fmt.signedPct(vsSma50)} below its SMA 50 (${posInRange.toFixed(0)}% of its 90-day range). Buyers have stepped back recently, signaling caution until price stabilizes above its moving averages.`;
      } else {
        interpretation = `${name} is trading between its SMA 20 and SMA 50, a classic consolidation phase where short-term and medium-term momentum are sending mixed signals.`;
      }

      return {
        title: "Current Price",
        category: "Market Data",
        valueText: fmt.currency(currentPrice),
        signal,
        tone,
        context: `${fmt.signedPct(periodChangePct)} over 90 days · ${posInRange.toFixed(0)}% of range`,
        definition: "The latest daily closing price — the last agreed price between a buyer and a seller during regular trading hours.",
        formula: "Daily Return % = ((Closeₜ − Closeₜ₋₁) ÷ Closeₜ₋₁) × 100",
        formulaLive: `((${fmt.currency(currentPrice)} − ${fmt.currency(prevPrice)}) ÷ ${fmt.currency(prevPrice)}) × 100 = ${fmt.signedPct(data.dailyChangePct)}`,
        interpretation,
        limitation: "A share price alone never tells you whether a stock is cheap or expensive — a $400 stock can be a better value than a $15 stock depending on earnings and share count."
      };
    }

    case "sma20": {
      const diff = currentPrice - sma20;
      const diffPct = pctDiff(currentPrice, sma20);
      const isAbove = currentPrice >= sma20;
      const tone = isAbove ? "positive" : "caution";
      const signal = isAbove ? "Above SMA 20" : "Below SMA 20";

      const interpretation = isAbove
        ? `${symbol} is trading ${fmt.signedPct(diffPct)} above its 20-day average. Because price holds above the last month of typical closes, short-term demand looks supportive.`
        : `${symbol} has slipped ${fmt.signedPct(diffPct)} below its 20-day average. Short-term momentum has cooled, so traders watch whether the stock quickly reclaims ${fmt.currency(sma20)}.`;

      return {
        title: "SMA 20",
        category: "Technical Indicator",
        valueText: fmt.currency(sma20),
        signal,
        tone,
        context: `${fmt.signedPct(diffPct)} vs current price`,
        definition: "The 20-day Simple Moving Average averages the last ~1 month of closing prices (20 trading days) to track short-term trend direction.",
        formula: "SMA 20 = (P₁ + P₂ + … + P₂₀) ÷ 20",
        formulaLive: `Latest 20 closes sum ÷ 20 = ${fmt.currency(sma20)}  (Price Δ: ${fmt.signedCurrency(diff)})`,
        interpretation,
        limitation: "Because SMA 20 looks backward equally at every day in the last month, it lags sudden news or sharp reversals and can generate false signals in sideways markets."
      };
    }

    case "sma50": {
      const diff = currentPrice - sma50;
      const diffPct = pctDiff(currentPrice, sma50);
      const smaSpread = pctDiff(sma20, sma50);
      const isAbove = currentPrice >= sma50;
      const tone = isAbove ? "positive" : "negative";
      const signal = isAbove ? "Bullish Trend" : "Below Trend";

      let interpretation = isAbove
        ? `At ${fmt.signedPct(diffPct)} above its SMA 50, ${symbol} exhibits bullish medium-term trend momentum. `
        : `At ${fmt.signedPct(diffPct)} below its SMA 50, ${symbol} is showing weakened medium-term momentum and potential downside caution. `;

      interpretation += sma20 > sma50
        ? `The SMA 20 also sits ${fmt.signedPct(smaSpread)} above the SMA 50 — a constructive trend alignment.`
        : `With the SMA 20 ${fmt.signedPct(smaSpread)} below the SMA 50, the shorter trend is pulling down on the broader average.`;

      return {
        title: "SMA 50",
        category: "Technical Indicator",
        valueText: fmt.currency(sma50),
        signal,
        tone,
        context: `${fmt.signedPct(diffPct)} vs current price`,
        definition: "The 50-day Simple Moving Average smooths out roughly 2.5 months of daily price noise to reveal the medium-term trend and common institutional support/resistance.",
        formula: "SMA 50 = (P₁ + P₂ + … + P₅₀) ÷ 50",
        formulaLive: `Latest 50 closes sum ÷ 50 = ${fmt.currency(sma50)}  (Price Δ: ${fmt.signedCurrency(diff)})`,
        interpretation,
        limitation: "Moving averages describe past price action rather than predicting the future — major macro shocks or earnings surprises routinely slice right through the SMA 50."
      };
    }

    case "eps": {
      const eps = data.eps;
      const tone = eps > 0 ? "positive" : "negative";
      const signal = eps >= 5 ? "Strong Profit" : eps > 0 ? "Profitable" : "Unprofitable";
      const earningsYield = (eps / currentPrice) * 100;

      const interpretation =
        eps > 0
          ? `${name} generated ${fmt.currency(eps)} in net profit per share over the last 12 months. Comparing EPS to price implies an earnings yield of ${earningsYield.toFixed(2)}% per share.`
          : `${name} posted a negative EPS (${fmt.currency(eps)}), meaning it lost money per share over the trailing year — common in early-stage growth firms, but riskier during downturns.`;

      return {
        title: "EPS (TTM)",
        category: "Fundamental Metric",
        valueText: fmt.currency(eps),
        signal,
        tone,
        context: `${earningsYield.toFixed(2)}% earnings yield`,
        definition: "Earnings Per Share (Trailing Twelve Months) measures how much net profit a company earned for each outstanding share over the past 12 months.",
        formula: "EPS = (Net Income − Preferred Dividends) ÷ Diluted Shares",
        formulaLive: `Implied Price ÷ P/E: ${fmt.currency(currentPrice)} ÷ ${data.peRatio.toFixed(1)}× = ${fmt.currency(eps)}`,
        interpretation,
        limitation: "EPS can be boosted by share buybacks or one-time accounting gains without core sales actually growing, and doesn't tell you how much cash flow the business truly generates."
      };
    }

    case "peRatio": {
      const pe = data.peRatio;
      let signal = "Moderate";
      let tone = "positive";
      let interpretation = "";

      if (pe > 40) {
        signal = "High Valuation";
        tone = "negative";
        interpretation = `At ${pe.toFixed(1)}× trailing earnings, investors are paying nearly $${Math.round(pe)} for every $1 of current profit. That prices in aggressive future growth — if ${symbol}'s growth slows even slightly, the stock faces sharp valuation compression risk.`;
      } else if (pe > 30) {
        signal = "Elevated";
        tone = "caution";
        interpretation = `A P/E of ${pe.toFixed(1)}× sits above the traditional 30× growth threshold. The market expects ${name} to keep compounding earnings faster than the broad market, leaving less margin of safety if results disappoint.`;
      } else {
        signal = "Balanced";
        tone = "positive";
        interpretation = `A P/E of ${pe.toFixed(1)}× is below 30×, reflecting steady expectations for a mature market leader like ${name}. Investors are paying a more measured multiple for each dollar of earnings.`;
      }

      return {
        title: "P/E Ratio",
        category: "Valuation Metric",
        valueText: `${pe.toFixed(1)}×`,
        signal,
        tone,
        context: `Pay $${pe.toFixed(1)} per $1 of EPS`,
        definition: "The Price-to-Earnings ratio shows how many dollars investors are willing to pay today for $1 of the company's annual earnings.",
        formula: "P/E Ratio = Share Price ÷ EPS (TTM)",
        formulaLive: `${fmt.currency(currentPrice)} ÷ ${fmt.currency(data.eps)} = ${(currentPrice / data.eps).toFixed(2)}×`,
        interpretation,
        limitation: "A high P/E isn't automatically 'bad' if earnings are doubling quickly, and a low P/E can signal a shrinking business rather than a bargain ('value trap')."
      };
    }

    case "debtToEquity": {
      const de = data.debtToEquity;
      let signal = "Low Debt";
      let tone = "positive";
      let interpretation = "";

      if (de > 1.0) {
        signal = "Higher Leverage";
        tone = "caution";
        interpretation = `${symbol}'s Debt-to-Equity of ${de.toFixed(2)} means it carries $${de.toFixed(2)} of debt for every $1 of shareholder equity. For cash-rich giants this is often intentional (low-rate debt funding share buybacks), though higher rates increase interest costs.`;
      } else if (de > 0.5) {
        signal = "Moderate Debt";
        tone = "caution";
        interpretation = `With a D/E ratio of ${de.toFixed(2)}, ${name} uses a balanced mix of debt and equity financing — generally manageable as long as operating cash flows stay steady.`;
      } else {
        signal = "Conservative";
        tone = "positive";
        interpretation = `At just ${de.toFixed(2)}, ${name} holds only $${de.toFixed(2)} in debt per $1 of equity. This conservative balance sheet offers strong resilience if interest rates stay high or revenues dip temporarily.`;
      }

      return {
        title: "Debt-to-Equity",
        category: "Balance Sheet Risk",
        valueText: de.toFixed(2),
        signal,
        tone,
        context: `$${de.toFixed(2)} debt per $1 equity`,
        definition: "Debt-to-Equity (D/E) measures financial leverage by comparing total liabilities/debt owed by the company against shareholders' equity.",
        formula: "D/E = Total Debt ÷ Total Shareholders' Equity",
        formulaLive: `Current ratio for ${symbol}: ${de.toFixed(2)} (${(de * 100).toFixed(0)}% of equity)`,
        interpretation,
        limitation: "Healthy D/E norms vary wildly by sector — utilities and banks carry much higher debt safely, and share buybacks shrink book equity, which can make D/E look riskier than it is."
      };
    }

    case "marketCap": {
      const mc = data.marketCap;
      return {
        title: "Market Cap",
        category: "Company Size",
        valueText: fmt.marketCap(mc),
        signal: "Mega-Cap",
        tone: "neutral",
        context: "Top-tier global valuation",
        definition: "Market Capitalization is the total dollar value the stock market assigns to all of a company's outstanding shares combined.",
        formula: "Market Cap = Share Price × Total Shares Outstanding",
        formulaLive: `Sample total equity value for ${symbol}: ${fmt.marketCap(mc)}`,
        interpretation: `${name} is a mega-cap company valued at ${fmt.marketCap(mc)}. Mega-caps tend to be more liquid and stable than small-caps, though it takes much larger dollar gains to double their size.`,
        limitation: "Market cap measures only equity value and ignores debt and cash — investors use Enterprise Value (EV) to compare total takeover cost across companies."
      };
    }

    case "revenueGrowth": {
      const g = data.revenueGrowth;
      const tone = g >= 15 ? "positive" : g >= 0 ? "neutral" : "negative";
      const signal = g >= 40 ? "Hypergrowth" : g >= 15 ? "Strong Growth" : g >= 0 ? "Steady" : "Shrinking";

      const interpretation =
        g >= 40
          ? `${name}'s top line is surging ${fmt.signedPct(g, 1)} year-over-year — exceptional expansion that helps explain why investors are willing to pay a higher P/E multiple.`
          : g >= 15
          ? `Growing sales ${fmt.signedPct(g, 1)} YoY shows strong demand for ${name}'s products at an already massive revenue base.`
          : `${fmt.signedPct(g, 1)} YoY growth reflects steady, mature expansion typical of an entrenched global franchise where margins and buybacks drive much of shareholder return.`;

      return {
        title: "Revenue Growth (YoY)",
        category: "Growth Metric",
        valueText: fmt.signedPct(g, 1),
        signal,
        tone,
        context: "Year-over-year top line",
        definition: "Year-over-Year Revenue Growth measures how fast a company's total sales expanded compared to the exact same period a year earlier.",
        formula: "Rev Growth % = ((Revₜ − Revₜ₋₁) ÷ Revₜ₋₁) × 100",
        formulaLive: `${symbol} trailing YoY sales change: ${fmt.signedPct(g, 1)}`,
        interpretation,
        limitation: "Fast revenue growth doesn't guarantee profits — a company can double sales by underpricing products while burning cash or diluting shareholders."
      };
    }

    case "dividendYield": {
      const y = data.dividendYield;
      const tone = y >= 1.5 ? "positive" : "neutral";
      const signal = y >= 1.5 ? "Income" : y > 0.2 ? "Modest Yield" : "Reinvestment";
      const annualDiv = (currentPrice * y) / 100;

      const interpretation =
        y < 0.2
          ? `At ${y.toFixed(2)}%, ${name} pays a token dividend and keeps nearly all profits to reinvest in R&D and rapid expansion rather than cash payouts.`
          : `${symbol} pays roughly ${fmt.currency(annualDiv)} per share annually in dividends (${y.toFixed(2)}% yield). Like many tech leaders, it pairs a small dividend with share buybacks and price growth.`;

      return {
        title: "Dividend Yield",
        category: "Shareholder Return",
        valueText: `${y.toFixed(2)}%`,
        signal,
        tone,
        context: `≈ ${fmt.currency(annualDiv)} / share / year`,
        definition: "Dividend Yield shows the annual cash dividend paid to shareholders as a percentage of the current share price.",
        formula: "Dividend Yield = (Annual Dividend ÷ Share Price) × 100",
        formulaLive: `(${fmt.currency(annualDiv)} ÷ ${fmt.currency(currentPrice)}) × 100 = ${y.toFixed(2)}%`,
        interpretation,
        limitation: "An unusually high dividend yield can actually be a warning sign — if a stock price crashes, the yield jumps artificially right before management may cut the dividend."
      };
    }

    default:
      return null;
  }
}

/* ============================================================================
   4. APPLICATION STATE & DOM REFERENCES
   ============================================================================ */

const state = {
  symbol: "AAPL",
  beginnerMode: true,
  showSMA20: true,
  showSMA50: true,
  activeMetric: null, // currently displayed metric key in the Learn Panel
  isPinned: false,    // true when user clicked a card; false during hover preview
  hoverTimer: null
};

const dom = {
  stockPills: document.querySelectorAll(".stock-pill"),
  beginnerToggle: document.getElementById("beginner-toggle"),

  stockName: document.getElementById("stock-name"),
  stockTicker: document.getElementById("stock-ticker"),
  stockSector: document.getElementById("stock-sector"),
  heroPrice: document.getElementById("hero-price"),
  heroChange: document.getElementById("hero-change"),
  heroDaily: document.getElementById("hero-daily"),

  statMarketCap: document.getElementById("stat-market-cap"),
  statRevenueGrowth: document.getElementById("stat-revenue-growth"),
  statDividendYield: document.getElementById("stat-dividend-yield"),
  quickStatButtons: document.querySelectorAll(".quick-stat"),

  toggleSMA20: document.getElementById("toggle-sma20"),
  toggleSMA50: document.getElementById("toggle-sma50"),
  legendSMA20: document.getElementById("legend-sma20"),
  legendSMA50: document.getElementById("legend-sma50"),
  chartRangeLabel: document.getElementById("chart-range-label"),
  chartBounds: document.getElementById("chart-bounds"),
  chartStage: document.getElementById("chart-stage"),
  chartSvg: document.getElementById("price-chart"),
  chartTooltip: document.getElementById("chart-tooltip"),
  crossLegend: document.getElementById("cross-legend"),

  metricsGrid: document.getElementById("metrics-grid"),

  backdrop: document.getElementById("drawer-backdrop"),
  learnPanel: document.getElementById("learn-panel"),
  panelTicker: document.getElementById("panel-ticker"),
  panelPinStatus: document.getElementById("panel-pin-status"),
  panelClose: document.getElementById("panel-close"),
  panelCategory: document.getElementById("panel-category"),
  panelTitle: document.getElementById("panel-title"),
  panelValue: document.getElementById("panel-value"),
  panelSignal: document.getElementById("panel-signal"),
  panelContext: document.getElementById("panel-context"),
  panelDefinition: document.getElementById("panel-definition"),
  panelFormula: document.getElementById("panel-formula"),
  panelFormulaLive: document.getElementById("panel-formula-live"),
  panelInsightBox: document.getElementById("panel-insight-box"),
  panelInterpretation: document.getElementById("panel-interpretation"),
  panelLimitation: document.getElementById("panel-limitation"),
  panelPrev: document.getElementById("panel-prev"),
  panelNext: document.getElementById("panel-next"),
  panelProgress: document.getElementById("panel-progress")
};

const desktopHoverQuery = window.matchMedia("(hover: hover) and (min-width: 1024px)");

/* ============================================================================
   5. INTERACTIVE SVG PRICE CHART RENDERER
   ----------------------------------------------------------------------------
   Lightweight, dependency-free SVG chart with:
     - Crisp horizontal gridlines & monospace axis ticks
     - Dynamic SMA 20 (sky blue) and SMA 50 (amber) overlays
     - Automatic Golden / Death crossover dot markers
     - Interactive crosshair + tooltip following pointer or touch
   ============================================================================ */

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function buildLinePath(series, xAt, yAt) {
  let d = "";
  let started = false;
  for (let i = 0; i < series.length; i++) {
    const val = series[i];
    if (val === null || val === undefined) continue;
    const x = xAt(i).toFixed(2);
    const y = yAt(val).toFixed(2);
    d += started ? ` L ${x} ${y}` : `M ${x} ${y}`;
    started = true;
  }
  return d;
}

function renderChart(data) {
  const rect = dom.chartStage.getBoundingClientRect();
  const width = Math.max(rect.width, 320);
  const height = Math.max(rect.height, 210);
  const pad = { top: 18, right: 16, bottom: 30, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const svg = dom.chartSvg;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = "";

  // Collect all visible values so Y-axis auto-scales gracefully
  const visibleValues = [...data.prices];
  if (state.showSMA20) visibleValues.push(...data.sma20Series.filter((v) => v !== null));
  if (state.showSMA50) visibleValues.push(...data.sma50Series.filter((v) => v !== null));

  const rawMin = Math.min(...visibleValues);
  const rawMax = Math.max(...visibleValues);
  const spread = Math.max(rawMax - rawMin, 1);
  const yMin = rawMin - spread * 0.1;
  const yMax = rawMax + spread * 0.1;

  const count = data.prices.length;
  const xAt = (i) => pad.left + (i / (count - 1)) * plotW;
  const yAt = (val) => pad.top + ((yMax - val) / (yMax - yMin)) * plotH;

  // Color main line emerald if 90D change is positive, muted red if negative
  const isPositive = data.periodChangePct >= 0;
  const lineColor = isPositive ? "#34d399" : "#f87171";

  // Gradient definition for subtle area fill below the closing price
  const defs = createSvgEl("defs");
  const grad = createSvgEl("linearGradient", { id: "priceFillGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
  grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": lineColor, "stop-opacity": "0.22" }));
  grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": lineColor, "stop-opacity": "0" }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  // Horizontal gridlines & Y-axis labels
  const ticks = 4;
  for (let t = 0; t <= ticks; t++) {
    const val = yMin + ((yMax - yMin) * t) / ticks;
    const y = yAt(val);
    svg.appendChild(
      createSvgEl("line", {
        x1: pad.left,
        y1: y,
        x2: width - pad.right,
        y2: y,
        stroke: "rgba(148, 163, 184, 0.1)",
        "stroke-dasharray": t === 0 ? "none" : "3 4"
      })
    );
    const label = createSvgEl("text", {
      x: pad.left - 10,
      y: y + 4,
      "text-anchor": "end",
      fill: "#64748b",
      "font-size": "11",
      "font-family": "JetBrains Mono, Consolas, monospace"
    });
    label.textContent = `$${val.toFixed(0)}`;
    svg.appendChild(label);
  }

  // X-axis date ticks (evenly spaced)
  const xTickCount = width < 520 ? 3 : 5;
  for (let t = 0; t < xTickCount; t++) {
    const idx = Math.round((t / (xTickCount - 1)) * (count - 1));
    const label = createSvgEl("text", {
      x: xAt(idx),
      y: height - 8,
      "text-anchor": t === 0 ? "start" : t === xTickCount - 1 ? "end" : "middle",
      fill: "#64748b",
      "font-size": "11",
      "font-family": "JetBrains Mono, Consolas, monospace"
    });
    label.textContent = fmt.shortDate(TRADING_DATES[idx]);
    svg.appendChild(label);
  }

  // Area fill under closing price line
  const pricePath = buildLinePath(data.prices, xAt, yAt);
  const areaPath = `${pricePath} L ${xAt(count - 1).toFixed(2)} ${(pad.top + plotH).toFixed(2)} L ${xAt(0).toFixed(2)} ${(pad.top + plotH).toFixed(2)} Z`;
  svg.appendChild(createSvgEl("path", { d: areaPath, fill: "url(#priceFillGrad)" }));

  // Overlay SMA 50 (amber) first so SMA 20 and price draw cleanly on top
  if (state.showSMA50) {
    svg.appendChild(
      createSvgEl("path", {
        d: buildLinePath(data.sma50Series, xAt, yAt),
        fill: "none",
        stroke: "#f59e0b",
        "stroke-width": "1.75",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: "0.9"
      })
    );
  }

  // Overlay SMA 20 (sky blue)
  if (state.showSMA20) {
    svg.appendChild(
      createSvgEl("path", {
        d: buildLinePath(data.sma20Series, xAt, yAt),
        fill: "none",
        stroke: "#38bdf8",
        "stroke-width": "1.75",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: "0.95"
      })
    );
  }

  // Main closing price line
  svg.appendChild(
    createSvgEl("path", {
      d: pricePath,
      fill: "none",
      stroke: lineColor,
      "stroke-width": "2.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    })
  );

  // Subtle SMA Crossover dots (only shown when both moving averages are enabled)
  const showCrosses = state.showSMA20 && state.showSMA50 && data.crossovers.length > 0;
  dom.crossLegend.hidden = !showCrosses;
  if (showCrosses) {
    data.crossovers.forEach((cross) => {
      svg.appendChild(
        createSvgEl("circle", {
          cx: xAt(cross.index),
          cy: yAt(cross.value),
          r: 4.5,
          fill: "#0b1220",
          stroke: cross.type === "golden" ? "#34d399" : "#f87171",
          "stroke-width": "2"
        })
      );
    });
  }

  // Highlight latest closing point with a crisp ring
  const lastX = xAt(count - 1);
  const lastY = yAt(data.currentPrice);
  svg.appendChild(createSvgEl("circle", { cx: lastX, cy: lastY, r: 6, fill: lineColor, opacity: "0.22" }));
  svg.appendChild(createSvgEl("circle", { cx: lastX, cy: lastY, r: 3.5, fill: lineColor, stroke: "#0b1220", "stroke-width": "1.5" }));

  // Interactive hover crosshair group (initially hidden)
  const hoverLine = createSvgEl("line", {
    x1: 0,
    y1: pad.top,
    x2: 0,
    y2: pad.top + plotH,
    stroke: "rgba(148, 163, 184, 0.4)",
    "stroke-width": "1",
    "stroke-dasharray": "3 3",
    visibility: "hidden"
  });
  const hoverDot = createSvgEl("circle", {
    r: 4.5,
    fill: lineColor,
    stroke: "#f1f5f9",
    "stroke-width": "1.5",
    visibility: "hidden"
  });
  svg.appendChild(hoverLine);
  svg.appendChild(hoverDot);

  // Transparent hit target capturing mouse & touch movement smoothly
  const hitRect = createSvgEl("rect", {
    x: pad.left,
    y: pad.top,
    width: plotW,
    height: plotH,
    fill: "transparent",
    style: "cursor: crosshair;"
  });

  function updateTooltip(clientX) {
    const svgRect = svg.getBoundingClientRect();
    const relX = clientX - svgRect.left - pad.left;
    const clamped = Math.max(0, Math.min(plotW, relX));
    const idx = Math.round((clamped / plotW) * (count - 1));
    const cx = xAt(idx);
    const cy = yAt(data.prices[idx]);

    hoverLine.setAttribute("x1", cx);
    hoverLine.setAttribute("x2", cx);
    hoverLine.setAttribute("visibility", "visible");
    hoverDot.setAttribute("cx", cx);
    hoverDot.setAttribute("cy", cy);
    hoverDot.setAttribute("visibility", "visible");

    const closeVal = data.prices[idx];
    const sma20Val = data.sma20Series[idx];
    const sma50Val = data.sma50Series[idx];
    const prevVal = idx > 0 ? data.prices[idx - 1] : closeVal;
    const dayPct = idx > 0 ? pctDiff(closeVal, prevVal) : 0;
    const dayColor = dayPct >= 0 ? "var(--emerald-bright)" : "var(--red)";

    let html = `<div class="tooltip-date mono">${fmt.fullDate(TRADING_DATES[idx])}</div>`;
    html += `<div class="tooltip-row"><span class="tooltip-label"><span class="swatch swatch-price" style="background:${lineColor}"></span>Close</span><span class="tooltip-val mono">${fmt.currency(closeVal)}</span></div>`;
    html += `<div class="tooltip-row"><span class="tooltip-label">Daily Δ</span><span class="tooltip-val mono" style="color:${dayColor}">${fmt.signedPct(dayPct)}</span></div>`;
    if (state.showSMA20) {
      html += `<div class="tooltip-row"><span class="tooltip-label"><span class="swatch swatch-sma20"></span>SMA 20</span><span class="tooltip-val mono">${sma20Val !== null ? fmt.currency(sma20Val) : "—"}</span></div>`;
    }
    if (state.showSMA50) {
      html += `<div class="tooltip-row"><span class="tooltip-label"><span class="swatch swatch-sma50"></span>SMA 50</span><span class="tooltip-val mono">${sma50Val !== null ? fmt.currency(sma50Val) : "—"}</span></div>`;
    }
    if (state.showSMA20 && state.showSMA50) {
      const cross = data.crossovers.find((c) => c.index === idx);
      if (cross) {
        const crossColor = cross.type === "golden" ? "var(--emerald-bright)" : "var(--red)";
        const crossName = cross.type === "golden" ? "Golden Cross" : "Death Cross";
        html += `<div class="tooltip-row" style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(148,163,184,0.2);"><span class="tooltip-label" style="color:${crossColor};font-weight:600;">${crossName}</span></div>`;
      }
    }

    dom.chartTooltip.innerHTML = html;
    dom.chartTooltip.hidden = false;

    // Position tooltip intelligently so it never clips outside the chart card
    const tipWidth = 185;
    const flipLeft = cx > width - tipWidth - 28;
    const leftPos = flipLeft ? cx - tipWidth - 16 : cx + 16;
    dom.chartTooltip.style.left = `${Math.max(8, leftPos)}px`;
  }

  function hideTooltip() {
    hoverLine.setAttribute("visibility", "hidden");
    hoverDot.setAttribute("visibility", "hidden");
    dom.chartTooltip.hidden = true;
  }

  hitRect.addEventListener("pointermove", (e) => updateTooltip(e.clientX));
  hitRect.addEventListener("pointerdown", (e) => updateTooltip(e.clientX));
  hitRect.addEventListener("pointerleave", hideTooltip);

  svg.appendChild(hitRect);
}

/* ============================================================================
   6. UI RENDERING & LEARN PANEL CONTROLLER
   ============================================================================ */

function renderApp() {
  const data = buildComputedStock(state.symbol);

  // Top bar active pill state
  dom.stockPills.forEach((pill) => {
    const active = pill.dataset.symbol === state.symbol;
    pill.classList.toggle("is-active", active);
    pill.setAttribute("aria-pressed", String(active));
  });

  // Overview header
  dom.stockName.textContent = data.name;
  dom.stockTicker.textContent = data.symbol;
  dom.stockSector.textContent = data.sector;
  dom.heroPrice.textContent = fmt.currency(data.currentPrice);

  dom.heroChange.textContent = `${fmt.signedPct(data.periodChangePct)} (90D)`;
  dom.heroChange.className = `period-badge mono ${data.periodChangePct >= 0 ? "tone-positive" : "tone-negative"}`;

  dom.heroDaily.textContent = `${fmt.signedCurrency(data.dailyChange)} (${fmt.signedPct(data.dailyChangePct)}) last session`;

  // Secondary fundamental strip
  dom.statMarketCap.textContent = fmt.marketCap(data.marketCap);
  dom.statRevenueGrowth.textContent = fmt.signedPct(data.revenueGrowth, 1);
  dom.statRevenueGrowth.style.color = data.revenueGrowth >= 15 ? "var(--emerald-bright)" : "var(--text-primary)";
  dom.statDividendYield.textContent = `${data.dividendYield.toFixed(2)}%`;

  // Chart metadata & SMA live legend values
  dom.legendSMA20.textContent = fmt.currency(data.sma20);
  dom.legendSMA50.textContent = fmt.currency(data.sma50);
  dom.chartRangeLabel.textContent = `90 trading days · ${fmt.shortDate(TRADING_DATES[0])} – ${fmt.fullDate(TRADING_DATES[TRADING_DATES.length - 1])}`;
  dom.chartBounds.innerHTML = `<span>90D Low: ${fmt.currency(data.periodLow)}</span><span>90D High: ${fmt.currency(data.periodHigh)}</span>`;

  renderChart(data);
  renderMetricCards(data);
  syncActiveSelection();

  // Refresh open Learn Panel immediately when switching stocks
  if (state.activeMetric) {
    populateLearnPanel(state.activeMetric, data);
  }
}

function renderMetricCards(data) {
  dom.metricsGrid.innerHTML = "";

  PRIMARY_METRICS.forEach((metricKey) => {
    const info = evaluateMetric(metricKey, data);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "metric-card learn-trigger";
    card.dataset.metric = metricKey;

    card.innerHTML = `
      <div class="metric-card-top">
        <span class="metric-label learnable">${info.title}</span>
        <span class="signal-badge tone-${info.tone}">${info.signal}</span>
      </div>
      <div class="metric-value mono">${info.valueText}</div>
      <p class="metric-context mono">${info.context}</p>
      <span class="metric-learn-cue">Learn formula &amp; signal →</span>
    `;

    attachLearnListeners(card, metricKey);
    dom.metricsGrid.appendChild(card);
  });
}

function syncActiveSelection() {
  document.querySelectorAll(".learn-trigger").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.metric === state.activeMetric);
  });
}

function populateLearnPanel(metricKey, data = buildComputedStock(state.symbol)) {
  const info = evaluateMetric(metricKey, data);
  if (!info) return;

  const idx = ALL_METRICS.indexOf(metricKey);

  dom.panelTicker.textContent = data.symbol;
  dom.panelPinStatus.textContent = state.isPinned ? "Pinned" : "Hover Preview";
  dom.panelPinStatus.classList.toggle("is-pinned", state.isPinned);

  dom.panelCategory.textContent = info.category;
  dom.panelTitle.textContent = info.title;
  dom.panelValue.textContent = info.valueText;
  dom.panelSignal.textContent = info.signal;
  dom.panelSignal.className = `signal-badge tone-${info.tone}`;
  dom.panelContext.textContent = info.context;

  dom.panelDefinition.textContent = info.definition;
  dom.panelFormula.textContent = info.formula;
  dom.panelFormulaLive.textContent = info.formulaLive;
  dom.panelInsightBox.className = `insight-box tone-${info.tone}`;
  dom.panelInterpretation.textContent = info.interpretation;
  dom.panelLimitation.textContent = info.limitation;

  dom.panelProgress.textContent = `${idx + 1} / ${ALL_METRICS.length}`;
}

function openLearnPanel(metricKey, { pin = false } = {}) {
  state.activeMetric = metricKey;
  if (pin) state.isPinned = true;

  populateLearnPanel(metricKey);
  syncActiveSelection();

  dom.learnPanel.classList.add("is-open");
  dom.learnPanel.setAttribute("aria-hidden", "false");
  dom.backdrop.classList.add("is-open");
  document.body.classList.add("panel-open");
  document.body.classList.toggle("panel-pinned", state.isPinned);
}

function closeLearnPanel() {
  clearTimeout(state.hoverTimer);
  state.activeMetric = null;
  state.isPinned = false;

  dom.learnPanel.classList.remove("is-open");
  dom.learnPanel.setAttribute("aria-hidden", "true");
  dom.backdrop.classList.remove("is-open");
  document.body.classList.remove("panel-open", "panel-pinned");
  syncActiveSelection();
}

function stepLearnPanel(delta) {
  const currentIdx = state.activeMetric ? ALL_METRICS.indexOf(state.activeMetric) : 0;
  const nextIdx = (currentIdx + delta + ALL_METRICS.length) % ALL_METRICS.length;
  openLearnPanel(ALL_METRICS[nextIdx], { pin: true });
}

function attachLearnListeners(el, metricKey) {
  // Click always opens and pins the metric in the Learn Panel
  el.addEventListener("click", () => {
    clearTimeout(state.hoverTimer);
    if (state.isPinned && state.activeMetric === metricKey) {
      closeLearnPanel();
    } else {
      openLearnPanel(metricKey, { pin: true });
    }
  });

  // Gentle desktop hover-intent preview (doesn't override a pinned selection)
  el.addEventListener("mouseenter", () => {
    if (!desktopHoverQuery.matches || state.isPinned) return;
    clearTimeout(state.hoverTimer);
    state.hoverTimer = setTimeout(() => {
      openLearnPanel(metricKey, { pin: false });
    }, 110);
  });

  el.addEventListener("mouseleave", () => {
    clearTimeout(state.hoverTimer);
  });
}

/* ============================================================================
   7. EVENT LISTENERS & INITIALIZATION
   ============================================================================ */

function init() {
  // Stock selector pills
  dom.stockPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      if (state.symbol === pill.dataset.symbol) return;
      state.symbol = pill.dataset.symbol;
      renderApp();
    });
  });

  // Beginner Mode toggle
  dom.beginnerToggle.addEventListener("click", () => {
    state.beginnerMode = !state.beginnerMode;
    document.body.classList.toggle("beginner-mode", state.beginnerMode);
    dom.beginnerToggle.setAttribute("aria-checked", String(state.beginnerMode));
  });

  // Secondary fundamental pills in header
  dom.quickStatButtons.forEach((btn) => {
    attachLearnListeners(btn, btn.dataset.metric);
  });

  // Chart moving average overlays
  dom.toggleSMA20.addEventListener("click", () => {
    state.showSMA20 = !state.showSMA20;
    dom.toggleSMA20.classList.toggle("is-active", state.showSMA20);
    dom.toggleSMA20.setAttribute("aria-pressed", String(state.showSMA20));
    renderChart(buildComputedStock(state.symbol));
  });

  dom.toggleSMA50.addEventListener("click", () => {
    state.showSMA50 = !state.showSMA50;
    dom.toggleSMA50.classList.toggle("is-active", state.showSMA50);
    dom.toggleSMA50.setAttribute("aria-pressed", String(state.showSMA50));
    renderChart(buildComputedStock(state.symbol));
  });

  // Learn Panel controls
  dom.panelClose.addEventListener("click", closeLearnPanel);
  dom.backdrop.addEventListener("click", closeLearnPanel);
  dom.panelPrev.addEventListener("click", () => stepLearnPanel(-1));
  dom.panelNext.addEventListener("click", () => stepLearnPanel(1));

  // Keyboard shortcuts for smooth learning
  document.addEventListener("keydown", (e) => {
    if (!dom.learnPanel.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLearnPanel();
    if (e.key === "ArrowRight") stepLearnPanel(1);
    if (e.key === "ArrowLeft") stepLearnPanel(-1);
  });

  // Keep SVG chart crisp across window resizes and panel slide transitions
  let resizeFrame = null;
  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      renderChart(buildComputedStock(state.symbol));
    });
  });
  resizeObserver.observe(dom.chartStage);

  // First render
  renderApp();
}

init();
