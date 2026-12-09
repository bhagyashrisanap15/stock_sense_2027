import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bell,
  User,
  ChevronDown,
  Download,
  Keyboard,
  Menu,
  Wallet,
  CandlestickChart,
  BookOpen,
  X,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal
} from 'lucide-react';
import { ScreenTab, UserProfile, StockData } from '../types';
import { getAllIndianStocks } from '../data/stocks';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onNotificationClick: () => void;
  onExportCSV?: () => void;
  onOpenShortcuts?: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onToggleMobileMenu?: () => void;
  currentTab: ScreenTab;
  currentStockTicker?: string;
  onSelectTab: (tab: ScreenTab) => void;
  onSelectStock?: (stock: StockData) => void;
  userProfile?: UserProfile;
  activeAlertsCount?: number;
  anomalyTriggeredCount?: number;
}

const TAB_TITLES: Record<ScreenTab, { title: string; subtitle?: string }> = {
  dashboard: { title: 'Home', subtitle: 'Market Overview' },
  markets: { title: 'Markets', subtitle: 'NSE & BSE Live Tracking' },
  watchlist: { title: 'My Watchlist', subtitle: 'Saved Stocks' },
  'ai-predict': { title: 'AI Insights', subtitle: 'Explainable Price Predictions' },
  portfolio: { title: 'Portfolio', subtitle: 'Holdings & Asset Allocation' },
  learn: { title: 'Learn', subtitle: "Beginner's Academy" },
  'paper-trading': { title: 'Practice Trading', subtitle: '₹10L Virtual Sandbox' },
  'risk-radar': { title: 'Risk Radar', subtitle: 'Volatility & Safety Metrics' },
  screener: { title: 'Stock Finder', subtitle: 'Filter Indian Equities' },
  'technical-analysis': { title: 'Technical Charts', subtitle: 'Indicators & Oscillators' },
  heatmap: { title: 'Sector Heatmap', subtitle: 'Performance by Industry' },
  'news-sentiment': { title: 'Market News', subtitle: 'Live Sentiment Analysis' },
  backtesting: { title: 'Strategy Tester', subtitle: 'Historical Backtesting' },
  overview: { title: 'Market Summary', subtitle: 'Broad Market Trends' },
  profile: { title: 'My Profile', subtitle: 'Account & Trading Settings' }
};

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenAuth,
  onNotificationClick,
  onExportCSV,
  onOpenShortcuts,
  theme,
  toggleTheme,
  onToggleMobileMenu,
  currentTab,
  currentStockTicker = 'RELIANCE',
  onSelectTab,
  onSelectStock,
  userProfile,
  activeAlertsCount = 0,
  anomalyTriggeredCount = 0
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const allStocks = useMemo(() => getAllIndianStocks(), []);

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allStocks.slice(0, 5);
    return allStocks
      .filter(
        (s) =>
          s.ticker.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.sector.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allStocks, searchQuery]);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickSelect = (stock: StockData) => {
    if (onSelectStock) {
      onSelectStock(stock);
    } else {
      onOpenSearch();
    }
    setSearchQuery('');
    setIsSearchFocused(false);
  };

  const tabInfo = TAB_TITLES[currentTab] || { title: 'Dashboard', subtitle: 'StockSense' };
  const totalNotifications = activeAlertsCount + anomalyTriggeredCount;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0c1524]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors shadow-xs">
      <div className="w-full px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left: Mobile Drawer Hamburger & Page Breadcrumb / Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          {/* Hamburger for mobile slide-out drawer */}
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              aria-label="Open sidebar drawer"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Breadcrumb / Page Title */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-sm min-w-0">
            <span className="font-bold text-sm sm:text-base md:text-lg text-slate-900 dark:text-white tracking-tight truncate whitespace-nowrap">
              {tabInfo.title}
            </span>

            {/* Optional breadcrumb ticker context */}
            {(currentTab === 'dashboard' || currentTab === 'ai-predict' || currentTab === 'markets' || currentTab === 'technical-analysis') && currentStockTicker && (
              <div className="hidden lg:flex items-center gap-1.5 min-w-0 shrink-0">
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                  NSE: {currentStockTicker}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Redesigned Interactive Header Search Bar (sm and up) */}
        <div ref={searchRef} className="hidden sm:flex flex-1 max-w-md lg:max-w-lg mx-2 relative">
          <div
            className={`w-full h-10 px-3 rounded-xl border flex items-center gap-2.5 transition-all duration-150 ${
              isSearchFocused
                ? 'bg-white dark:bg-[#121c2d] border-teal-500 ring-2 ring-teal-500/15 shadow-sm'
                : 'bg-slate-100/80 dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <Search
              className={`w-4 h-4 shrink-0 transition-colors ${
                isSearchFocused ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && quickResults.length > 0) {
                  e.preventDefault();
                  handleQuickSelect(quickResults[0]);
                } else if (e.key === 'Escape') {
                  setIsSearchFocused(false);
                }
              }}
              placeholder="Search NSE / BSE stocks, companies..."
              aria-label="Search stocks or companies"
              className="w-full bg-transparent text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none min-w-0"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSearch}
                title="Open full stock search & filters (⌘K)"
                className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-300 hover:border-teal-400/50 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                ⌘K
              </button>
            )}
          </div>

          {/* Instant Live Quick-Search Popover */}
          {isSearchFocused && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-[#121c2d] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-medium text-slate-400">
                <span>{searchQuery.trim() ? 'Matching Equities' : 'Popular NSE Stocks'}</span>
                <span className="font-mono tabular-nums">{quickResults.length} shown</span>
              </div>

              {quickResults.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-72 overflow-y-auto">
                  {quickResults.map((stock) => {
                    const isPos = stock.changePercent >= 0;
                    return (
                      <button
                        key={stock.ticker}
                        type="button"
                        onClick={() => handleQuickSelect(stock)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60 flex items-center justify-center font-mono font-bold text-[11px] shrink-0">
                            {stock.ticker.slice(0, 3)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {stock.ticker}
                              </span>
                              <span className="text-[11px] text-slate-400 truncate">
                                {stock.sector}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {stock.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0">
                          <span className="font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-white">
                            ₹{stock.price.toFixed(2)}
                          </span>
                          <span
                            className={`font-mono tabular-nums text-[11px] font-semibold flex items-center gap-0.5 ${
                              isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {isPos ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-6 text-center text-xs text-slate-400">
                  No matching stocks for "{searchQuery}"
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsSearchFocused(false);
                  onOpenSearch();
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50/60 dark:hover:bg-teal-950/30 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Open full screener & sector filters</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">⌘K</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Mobile Search Icon, Export, Bell, Theme, Profile Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Compact Mobile Search Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="sm:hidden w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Search stocks"
            aria-label="Search stocks"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Export CSV Button */}
          {onExportCSV && (
            <button
              type="button"
              onClick={onExportCSV}
              title="Download financial spreadsheet (CSV)"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Export</span>
            </button>
          )}

          {/* Notifications & Anomaly Alerts Bell */}
          <button
            type="button"
            onClick={onNotificationClick}
            title={
              anomalyTriggeredCount > 0
                ? `${anomalyTriggeredCount} volatility anomaly alerts triggered`
                : 'Price Alerts & ML Anomaly Detection'
            }
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors relative cursor-pointer"
          >
            <Bell className={`w-4 h-4 ${anomalyTriggeredCount > 0 ? 'text-amber-500' : ''}`} />
            {totalNotifications > 0 && (
              <span
                className={`min-w-[16px] h-4 px-1 rounded-full text-[10px] font-mono font-bold text-white flex items-center justify-center absolute -top-1 -right-1 ring-2 ring-white dark:ring-[#0c1524] ${
                  anomalyTriggeredCount > 0 ? 'bg-rose-500' : 'bg-teal-600'
                }`}
              >
                {totalNotifications > 9 ? '9+' : totalNotifications}
              </span>
            )}
          </button>

          {/* Theme Toggle (Light / Dark) */}
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-teal-600" />
            )}
          </button>

          {/* Profile / Account Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none cursor-pointer"
              title="My Account & Profile"
            >
              <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-xs border border-teal-200 dark:border-teal-800">
                {userProfile ? userProfile.name.charAt(0).toUpperCase() : 'P'}
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-[#121c2d] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50 flex flex-col gap-2 animate-in fade-in zoom-in-95 duration-100">
                <div
                  onClick={() => {
                    onSelectTab('profile');
                    setIsProfileOpen(false);
                  }}
                  className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {userProfile ? userProfile.name.charAt(0).toUpperCase() : 'P'}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {userProfile ? userProfile.name : 'Pooja Bhagwat'}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {userProfile?.accountType || (userProfile?.isGuest ? 'Guest Explorer' : 'Investor (Pro)')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-xs text-slate-700 dark:text-slate-300">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('profile');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer font-semibold text-teal-700 dark:text-teal-300"
                  >
                    <User className="w-3.5 h-3.5 text-teal-600" />
                    <span>My Profile & Demat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('portfolio');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5 text-teal-600" />
                    <span>My Portfolio Holdings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('paper-trading');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <CandlestickChart className="w-3.5 h-3.5 text-teal-600" />
                    <span>Practice Trading (₹10L)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('learn');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                    <span>Beginner's Academy</span>
                  </button>

                  {onOpenShortcuts && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenShortcuts();
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Keyboard className="w-3.5 h-3.5 text-slate-400" />
                      <span>Keyboard Shortcuts (?)</span>
                    </button>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth();
                      setIsProfileOpen(false);
                    }}
                    className="w-full py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-center transition-colors cursor-pointer"
                  >
                    {userProfile?.isGuest ? 'Log In / Create Account' : 'Switch Account / Sign In'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
