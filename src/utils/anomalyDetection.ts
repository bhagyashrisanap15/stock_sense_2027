import {
  StockData,
  AnomalySensitivity,
  AnomalyAlertEvent
} from '../types';

export interface VolatilityDiagnostics {
  historicalDailyVol: number; // 1-sigma daily % move derived from annualized volatility
  thresholdSigma: number; // 1.5, 2.0, or 2.5
  expectedRangePct: number; // 1-sigma band (+/- %)
  triggerThresholdPct: number; // thresholdSigma * historicalDailyVol
  intradayZScore: number; // |changePercent| / historicalDailyVol
  bollingerZScore: number; // |price - sma20| / estPriceStdDev
  varBreachRatio: number; // |changePercent| / |var95|
  compositeZScore: number; // ML ensemble deviation score
  isAnomaly: boolean;
  severity: 'NORMAL' | 'MODERATE' | 'HIGH' | 'EXTREME';
  direction: 'SPIKE' | 'DROP';
  summary: string;
}

export function getSigmaThreshold(sensitivity: AnomalySensitivity): number {
  switch (sensitivity) {
    case 'AGGRESSIVE':
      return 1.5;
    case 'CONSERVATIVE':
      return 2.5;
    case 'BALANCED':
    default:
      return 2.0;
  }
}

/**
 * Evaluates whether a stock's current price movement deviates significantly
 * from its historical volatility profile using multi-feature statistical
 * scoring (daily return Z-score, Bollinger dispersion Z-score, and 95% VaR breach).
 */
export function analyzeVolatilityAnomaly(
  stock: StockData,
  sensitivity: AnomalySensitivity,
  tickShockPercent?: number
): VolatilityDiagnostics {
  // Annualized volatility to daily volatility (sqrt(252) trading days)
  const annVol = Math.max(8, stock.annVolatility || 16);
  const historicalDailyVol = Math.round((annVol / Math.sqrt(252)) * 100) / 100;
  const thresholdSigma = getSigmaThreshold(sensitivity);
  const triggerThresholdPct = Math.round(historicalDailyVol * thresholdSigma * 100) / 100;

  // 1. Intraday return Z-score (and sudden tick shock if simulated/live tick fired)
  const effectiveMovePct =
    tickShockPercent !== undefined && Math.abs(tickShockPercent) > Math.abs(stock.changePercent)
      ? tickShockPercent
      : stock.changePercent;

  const intradayZScore = Math.abs(effectiveMovePct) / Math.max(0.35, historicalDailyVol);

  // 2. Price deviation relative to 20D SMA and Bollinger Band 2-sigma width
  const bbHalfWidth = Math.max(
    stock.price * 0.01,
    ((stock.bollinger?.upper || stock.price * 1.04) - (stock.bollinger?.lower || stock.price * 0.96)) / 2
  );
  const estPriceStdDev = bbHalfWidth / 2;
  const bollingerZScore = Math.abs(stock.price - (stock.sma20 || stock.price)) / Math.max(1, estPriceStdDev);

  // 3. Value-at-Risk (95% confidence) breach weighting
  const varFloor = Math.max(1.0, Math.abs(stock.var95 || 3.0));
  const varBreachRatio = Math.abs(effectiveMovePct) / varFloor;

  // Ensemble ML anomaly score (weighted combination favoring acute intraday moves & structural band breakouts)
  const rawComposite = Math.max(
    intradayZScore,
    intradayZScore * 0.65 + bollingerZScore * 0.35 + (varBreachRatio > 1 ? (varBreachRatio - 1) * 0.5 : 0)
  );
  const compositeZScore = Math.round(rawComposite * 100) / 100;

  const isAnomaly = compositeZScore >= thresholdSigma;
  const direction: 'SPIKE' | 'DROP' = effectiveMovePct >= 0 ? 'SPIKE' : 'DROP';

  let severity: VolatilityDiagnostics['severity'] = 'NORMAL';
  if (compositeZScore >= 3.0) {
    severity = 'EXTREME';
  } else if (compositeZScore >= 2.2) {
    severity = 'HIGH';
  } else if (compositeZScore >= thresholdSigma) {
    severity = 'MODERATE';
  }

  const moveVerb = direction === 'SPIKE' ? 'surged' : 'dropped';
  const summary = isAnomaly
    ? `${stock.ticker} ${moveVerb} ${Math.abs(effectiveMovePct).toFixed(2)}% (${compositeZScore.toFixed(2)}σ), exceeding its normal ±${triggerThresholdPct.toFixed(2)}% daily volatility band.`
    : `${stock.ticker} is trading within its expected ±${triggerThresholdPct.toFixed(2)}% volatility profile (${compositeZScore.toFixed(2)}σ).`;

  return {
    historicalDailyVol,
    thresholdSigma,
    expectedRangePct: historicalDailyVol,
    triggerThresholdPct,
    intradayZScore: Math.round(intradayZScore * 100) / 100,
    bollingerZScore: Math.round(bollingerZScore * 100) / 100,
    varBreachRatio: Math.round(varBreachRatio * 100) / 100,
    compositeZScore,
    isAnomaly,
    severity,
    direction,
    summary
  };
}

export function buildAnomalyEvent(
  stock: StockData,
  diagnostics: VolatilityDiagnostics,
  overrideMovePct?: number
): AnomalyAlertEvent {
  const movePct = overrideMovePct !== undefined ? overrideMovePct : stock.changePercent;
  const severity: AnomalyAlertEvent['severity'] =
    diagnostics.severity === 'NORMAL' ? 'MODERATE' : diagnostics.severity;

  return {
    id: `anom-${stock.ticker}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ticker: stock.ticker,
    companyName: stock.name,
    price: stock.price,
    movePercent: Math.round(movePct * 100) / 100,
    zScore: diagnostics.compositeZScore,
    historicalDailyVol: diagnostics.historicalDailyVol,
    thresholdSigma: diagnostics.thresholdSigma,
    direction: diagnostics.direction,
    severity,
    explanation: diagnostics.summary,
    timestamp: new Date().toISOString()
  };
}
