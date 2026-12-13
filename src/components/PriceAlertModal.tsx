import React, { useState, useMemo } from 'react';
import {
  Bell,
  BellRing,
  BellOff,
  Trash2,
  X,
  TrendingUp,
  TrendingDown,
  FlaskConical,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  AlertTriangle,
  ShieldAlert,
  Download
} from 'lucide-react';
import {
  StockData,
  PriceAlert,
  AnomalyDetectionConfig,
  AnomalyAlertEvent,
  AnomalySensitivity
} from '../types';
import { analyzeVolatilityAnomaly } from '../utils/anomalyDetection';

interface PriceAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStock: StockData;
  alerts: PriceAlert[];
  onAddAlert: (newAlert: Omit<PriceAlert, 'id' | 'createdAt' | 'isActive'>) => void;
  onDeleteAlert: (id: string) => void;
  onToggleAlert: (id: string) => void;
  onSimulateTick: (direction: 'UP' | 'DOWN', percent: number) => void;
  anomalyConfig: AnomalyDetectionConfig;
  onUpdateAnomalyConfig: (patch: Partial<AnomalyDetectionConfig>) => void;
  anomalyEvents: AnomalyAlertEvent[];
  onClearAnomalyEvents: () => void;
  onScanWatchlistAnomalies: () => void;
  onExportAlertsCSV: () => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  isOpen,
  onClose,
  currentStock,
  alerts,
  onAddAlert,
  onDeleteAlert,
  onToggleAlert,
  onSimulateTick,
  anomalyConfig,
  onUpdateAnomalyConfig,
  anomalyEvents,
  onClearAnomalyEvents,
  onScanWatchlistAnomalies,
  onExportAlertsCSV
}) => {
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [targetPrice, setTargetPrice] = useState<string>(
    (currentStock.price * 1.02).toFixed(2)
  );
  const [note, setNote] = useState('Resistance breakout target');

  const currentDiagnostics = useMemo(
    () => analyzeVolatilityAnomaly(currentStock, anomalyConfig.sensitivity),
    [currentStock, anomalyConfig.sensitivity]
  );

  if (!isOpen) return null;

  const currentPrice = currentStock.price;
  const numTargetPrice = parseFloat(targetPrice) || currentPrice;
  const deltaRupees = numTargetPrice - currentPrice;
  const deltaPercent = (deltaRupees / currentPrice) * 100;

  const handlePreset = (pct: number) => {
    const calculated = currentPrice * (1 + pct / 100);
    setTargetPrice(calculated.toFixed(2));
    if (pct > 0) {
      setCondition('ABOVE');
      setNote('Take Profit / Bullish Target');
    } else {
      setCondition('BELOW');
      setNote('Stop-Loss Protection Floor');
    }
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPrice || isNaN(numTargetPrice) || numTargetPrice <= 0) return;

    onAddAlert({
      ticker: currentStock.ticker,
      condition,
      targetPrice: numTargetPrice,
      createdPrice: currentPrice,
      note: note.trim() || undefined
    });

    // Reset default to +2%
    setTargetPrice((currentPrice * 1.02).toFixed(2));
    setNote('');
  };

  const stockAlerts = alerts.filter((a) => a.ticker === currentStock.ticker);
  const otherAlerts = alerts.filter((a) => a.ticker !== currentStock.ticker);

  const sensitivityOptions: { id: AnomalySensitivity; label: string; sigma: string }[] = [
    { id: 'AGGRESSIVE', label: 'Sensitive', sigma: '1.5σ' },
    { id: 'BALANCED', label: 'Balanced', sigma: '2.0σ' },
    { id: 'CONSERVATIVE', label: 'Strict', sigma: '2.5σ' }
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0c1524] w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] text-slate-800 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-[#121c2d]/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-200/70 dark:border-amber-800">
              <Bell className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Price Trigger & ML Anomaly Alerts
              </h2>
              <span className="text-xs text-slate-400 block font-mono">
                {currentStock.ticker} · Threshold & Volatility Deviation Engine
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close alerts modal"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Current Stock Context Display */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold font-mono text-sm border border-teal-200/70 dark:border-teal-800 shrink-0">
                {currentStock.ticker.slice(0, 3)}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {currentStock.ticker}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {currentStock.exchange}
                  </span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {currentStock.name}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end shrink-0">
              <span className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white">
                ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span
                className={`font-mono tabular-nums text-xs font-semibold flex items-center gap-0.5 ${
                  currentStock.changePercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {currentStock.changePercent >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {currentStock.changePercent >= 0 ? '+' : ''}{currentStock.changePercent.toFixed(2)}%
              </span>
            </div>
          </div>

          {/* ==============================================================
              ML VOLATILITY ANOMALY DETECTION TOGGLE & DIAGNOSTICS
              ============================================================== */}
          <div
            className={`rounded-2xl p-4 border transition-all space-y-3.5 ${
              anomalyConfig.enabled
                ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800/70'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                    anomalyConfig.enabled
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      ML Anomaly Detection
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        anomalyConfig.enabled
                          ? 'text-teal-700 dark:text-teal-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {anomalyConfig.enabled ? 'Active' : 'Off'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    Notify automatically when price deviates sharply from its historical daily volatility profile.
                  </p>
                </div>
              </div>

              {/* Accessible Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={anomalyConfig.enabled}
                aria-label="Toggle ML Anomaly Detection"
                onClick={() => onUpdateAnomalyConfig({ enabled: !anomalyConfig.enabled })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  anomalyConfig.enabled ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    anomalyConfig.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {anomalyConfig.enabled && (
              <div className="space-y-3 pt-2 border-t border-teal-200/50 dark:border-teal-800/40 animate-in fade-in duration-150">
                {/* Historical Volatility Profile Readout */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-200/70 dark:border-slate-800/80 text-xs">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      1σ Daily Vol
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-0.5">
                      ±{currentDiagnostics.historicalDailyVol.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Trigger Band ({currentDiagnostics.thresholdSigma}σ)
                    </span>
                    <span className="font-mono tabular-nums font-bold text-teal-700 dark:text-teal-300 mt-0.5">
                      ±{currentDiagnostics.triggerThresholdPct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Current Deviation
                    </span>
                    <span
                      className={`font-mono tabular-nums font-bold mt-0.5 flex items-center gap-1 ${
                        currentDiagnostics.isAnomaly
                          ? 'text-rose-600 dark:text-rose-400'
                          : currentDiagnostics.compositeZScore >= 1.2
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {currentDiagnostics.compositeZScore.toFixed(2)}σ
                      <span className="font-sans text-[11px] font-medium">
                        ({currentDiagnostics.isAnomaly ? 'Anomaly' : 'Normal'})
                      </span>
                    </span>
                  </div>
                </div>

                {/* Sensitivity & Scope Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Deviation Sensitivity
                    </span>
                    <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      {sensitivityOptions.map((opt) => {
                        const active = anomalyConfig.sensitivity === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateAnomalyConfig({ sensitivity: opt.id })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-white dark:bg-[#121c2d] text-teal-700 dark:text-teal-300 shadow-xs'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {opt.label} ({opt.sigma})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Scan Scope
                    </span>
                    <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => onUpdateAnomalyConfig({ scope: 'CURRENT' })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          anomalyConfig.scope === 'CURRENT'
                            ? 'bg-white dark:bg-[#121c2d] text-teal-700 dark:text-teal-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Active Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateAnomalyConfig({ scope: 'WATCHLIST' })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          anomalyConfig.scope === 'WATCHLIST'
                            ? 'bg-white dark:bg-[#121c2d] text-teal-700 dark:text-teal-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Watchlist
                      </button>
                    </div>
                  </div>
                </div>

                {/* Plain-English Diagnostic Line + Quick Watchlist Scan */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="leading-snug">{currentDiagnostics.summary}</span>
                  <button
                    type="button"
                    onClick={onScanWatchlistAnomalies}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Scan Now
                  </button>
                </div>

                {/* Detected Anomaly Feed */}
                {anomalyEvents.length > 0 && (
                  <div className="pt-2 border-t border-teal-200/50 dark:border-teal-800/40 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                        <span>Detected Volatility Anomalies ({anomalyEvents.length})</span>
                      </span>
                      <button
                        type="button"
                        onClick={onClearAnomalyEvents}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium cursor-pointer"
                      >
                        Clear Log
                      </button>
                    </div>
                    <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto">
                      {anomalyEvents.slice(0, 5).map((ev) => (
                        <div
                          key={ev.id}
                          className="p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-rose-200/70 dark:border-rose-900/50 flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {ev.ticker}
                                </span>
                                <span className="font-mono tabular-nums text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                  {ev.zScore.toFixed(2)}σ ({ev.movePercent >= 0 ? '+' : ''}{ev.movePercent.toFixed(2)}%)
                                </span>
                                <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                  · {ev.severity}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                {ev.explanation}
                              </span>
                            </div>
                          </div>
                          <span className="font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                            ₹{ev.price.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Alert Configuration Form */}
          <form onSubmit={handleCreateAlert} className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 border border-slate-200/70 dark:border-slate-800 space-y-3.5">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Set Custom Price Trigger
            </span>

            {/* Condition Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-slate-200/60 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCondition('ABOVE')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  condition === 'ABOVE'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shadow-xs border border-emerald-200 dark:border-emerald-800'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Rises Above (≥)</span>
              </button>
              <button
                type="button"
                onClick={() => setCondition('BELOW')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  condition === 'BELOW'
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 shadow-xs border border-rose-200 dark:border-rose-800'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Drops Below (≤)</span>
              </button>
            </div>

            {/* Target Price Input with Delta Preview */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="text-slate-700 dark:text-slate-300 font-semibold" htmlFor="targetPriceInput">
                  Target Trigger Price (₹)
                </label>
                <span
                  className={`font-mono tabular-nums text-xs font-bold ${
                    deltaRupees >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {deltaRupees >= 0 ? '+' : ''}₹{deltaRupees.toFixed(2)} ({deltaPercent >= 0 ? '+' : ''}{deltaPercent.toFixed(2)}%)
                </span>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400 font-mono font-bold text-sm">
                  ₹
                </span>
                <input
                  id="targetPriceInput"
                  type="number"
                  step="0.05"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="Enter target price..."
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono tabular-nums text-sm font-bold border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  required
                />
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[11px] text-slate-400 font-semibold shrink-0 mr-1">
                Presets:
              </span>
              {[
                { label: '+1%', val: 1 },
                { label: '+2%', val: 2 },
                { label: '+5%', val: 5 },
                { label: '-1%', val: -1 },
                { label: '-2%', val: -2 },
                { label: '-5%', val: -5 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handlePreset(p.val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all border shrink-0 cursor-pointer ${
                    p.val > 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Note Input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-medium" htmlFor="alertNoteInput">
                Execution Memo (Optional)
              </label>
              <input
                id="alertNoteInput"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Key resistance breakout, stop loss exit..."
                className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-[0.99]"
            >
              <BellRing className="w-4 h-4" />
              <span>Set Alert at ₹{numTargetPrice.toFixed(2)}</span>
            </button>
          </form>

          {/* Test Sandbox: Simulate Mock Market Fluctuation & Anomaly Shock */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-300">
                <FlaskConical className="w-4 h-4" />
                <span className="text-xs font-bold">
                  Test Alert & Anomaly Engine
                </span>
              </div>
              <span className="text-[11px] font-mono text-emerald-600 font-semibold">Live Simulator</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              Simulate sudden price swings to test threshold triggers and ML volatility anomaly notifications:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onSimulateTick('UP', 2.5)}
                className="h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 text-xs font-semibold font-mono flex items-center justify-center gap-1 border border-emerald-200 dark:border-emerald-800 active:scale-95 transition-all cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+2.5% Spike</span>
              </button>
              <button
                type="button"
                onClick={() => onSimulateTick('DOWN', 2.5)}
                className="h-9 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold font-mono flex items-center justify-center gap-1 border border-rose-200 dark:border-rose-800 active:scale-95 transition-all cursor-pointer"
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>-2.5% Dip</span>
              </button>
              <button
                type="button"
                onClick={() => onSimulateTick('DOWN', 4.2)}
                className="h-9 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-700 dark:text-amber-300 text-xs font-semibold font-mono flex items-center justify-center gap-1 border border-amber-200 dark:border-amber-800 active:scale-95 transition-all cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>-4.2% Shock</span>
              </button>
            </div>
          </div>

          {/* Active Alerts List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Active Price Triggers ({stockAlerts.length})
              </span>
              <span className="text-[11px] text-slate-400 font-mono">Saved locally</span>
            </div>

            {stockAlerts.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-center text-slate-400 text-xs">
                No price alerts set for {currentStock.ticker} yet. Configure one above!
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {stockAlerts.map((a) => {
                  const isAbove = a.condition === 'ABOVE';
                  const distance = ((a.targetPrice - currentPrice) / currentPrice) * 100;

                  return (
                    <div
                      key={a.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                        a.isActive
                          ? 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                          : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isAbove
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600'
                          }`}
                        >
                          {isAbove ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-white">
                              {isAbove ? '≥' : '≤'} ₹{a.targetPrice.toFixed(2)}
                            </span>
                            <span
                              className={`text-[11px] font-mono tabular-nums font-semibold ${
                                isAbove
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              · {distance >= 0 ? '+' : ''}{distance.toFixed(1)}% away
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {a.note || `Base price: ₹${a.createdPrice.toFixed(2)}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleAlert(a.id)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            a.isActive
                              ? 'text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40'
                              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          title={a.isActive ? 'Active watcher' : 'Muted'}
                        >
                          {a.isActive ? <BellRing className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAlert(a.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete alert"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Other Active Equities with Alerts */}
            {otherAlerts.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] text-slate-400 font-mono block pb-1">
                  Other Monitored Stocks ({otherAlerts.length}):{' '}
                  {otherAlerts.map((oa) => `${oa.ticker} (${oa.condition === 'ABOVE' ? '≥' : '≤'} ₹${oa.targetPrice})`).join(' · ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50/50 dark:bg-[#121c2d]/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {anomalyConfig.enabled
              ? `ML Monitor: ${currentDiagnostics.thresholdSigma}σ · ${alerts.filter((a) => a.isActive).length} active · ${anomalyEvents.length} logs`
              : `${alerts.filter((a) => a.isActive).length} active alerts · ${anomalyEvents.length} anomaly logs`}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onExportAlertsCSV}
              title="Export active price alerts and anomaly detection logs to CSV"
              aria-label="Export active price alerts and anomaly detection logs to CSV"
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/80 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
