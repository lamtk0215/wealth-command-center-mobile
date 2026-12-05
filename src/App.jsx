import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CreditCard,
  Globe2,
  LogOut,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { fetchDashboard, fetchProfiles, triggerSync } from "./api";
import DeploymentSimulator from "./components/DeploymentSimulator";
import ProfileGate from "./components/ProfileGate";
import QuickUpdateModal from "./components/QuickUpdateModal";

const ALL_11_CURRENCIES = [
  "HKD",
  "USD",
  "GBP",
  "EUR",
  "CHF",
  "CAD",
  "AUD",
  "CNY",
  "NZD",
  "JPY",
  "SGD",
];

const BAR_COLORS = [
  "#0F172A",
  "#2563EB",
  "#0D9488",
  "#4F46E5",
  "#0284C7",
  "#64748B",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#94A3B8",
];

const fmtHKD = (val) =>
  `HK$${Math.round(Number(val || 0)).toLocaleString("en-US")}`;

const fmtNative = (val, ccy = "HKD") => {
  const num = Number(val || 0);
  const formatted = num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return ccy === "HKD" ? `HK$${formatted}` : `${ccy} ${formatted}`;
};

export default function App() {
  const { t, i18n } = useTranslation();
  const [lang, setLang] = useState(i18n.language || "zh-HK");
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [showQuickUpdate, setShowQuickUpdate] = useState(false);

  const loadProfiles = useCallback(async () => {
    try {
      const res = await fetchProfiles();
      setProfiles(res.profiles || []);
    } catch (err) {
      setError(err.message || "Unable to reach backend at http://localhost:8000");
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const loadDashboard = useCallback(async (authToken, targetLang) => {
    if (!authToken) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchDashboard(authToken, targetLang);
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggleLang = async (nextLang) => {
    setLang(nextLang);
    await i18n.changeLanguage(nextLang);
    if (token) {
      loadDashboard(token, nextLang);
    }
  };

  const handleAuthenticated = (profile, authToken) => {
    setActiveProfile(profile);
    setToken(authToken);
    loadDashboard(authToken, lang);
  };

  const handleSync = async () => {
    if (!token || syncing) return;
    setSyncing(true);
    setError("");
    try {
      const data = await triggerSync(token, lang, true);
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    setActiveProfile(null);
    setToken(null);
    setDashboard(null);
    loadProfiles();
  };

  const snapshot = dashboard?.snapshot;
  const summary = snapshot?.summary || {};
  const strategist = dashboard?.strategist;
  const cashTiers = strategist?.cash_tiers;
  const ccTracker = strategist?.credit_card_tracker;
  const ml = snapshot?.mortgage_link || {};

  const currencyRows = useMemo(() => {
    const exp = snapshot?.currency_exposure_hkd || {};
    const total = Object.values(exp).reduce((acc, v) => acc + Number(v || 0), 0);
    return ALL_11_CURRENCIES.map((ccy) => {
      const hkd = Number(exp[ccy] || 0);
      return {
        currency: ccy,
        hkd,
        pct: total > 0 ? Number(((hkd / total) * 100).toFixed(1)) : 0,
        rate: snapshot?.fx_rates?.[ccy] ?? 1.0,
      };
    }).sort((a, b) => b.hkd - a.hkd);
  }, [snapshot]);

  const activeCurrencyBars = useMemo(
    () => currencyRows.filter((r) => r.hkd > 0),
    [currencyRows]
  );

  if (!activeProfile || !token) {
    return (
      <ProfileGate
        profiles={profiles}
        onAuthenticated={handleAuthenticated}
        onProfileCreated={(p) => setProfiles((prev) => [...prev, p])}
        lang={lang}
        onToggleLang={handleToggleLang}
      />
    );
  }

  const netWorthExclProperty =
    Number(summary.net_worth_hkd || 0) - Number(summary.property_equity_hkd || 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate">
                  {t("appTitle")}
                </h1>
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-slate-100 border border-[#E2E8F0] text-slate-700">
                  {activeProfile.display_name}
                </span>
              </div>
              {snapshot?.synced_at && (
                <p className="text-[11px] text-slate-500 tabular-nums truncate">
                  {t("lastSynced")}: {snapshot.snapshot_date}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowQuickUpdate(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-[#0F172A] transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("quickUpdate")}</span>
            </button>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium disabled:opacity-50 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">
                {syncing ? t("syncing") : t("syncNow")}
              </span>
            </button>

            {/* Top-right 繁體中文 | EN switcher */}
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => handleToggleLang("zh-HK")}
                className={`px-2.5 py-1 rounded-md transition ${
                  lang === "zh-HK"
                    ? "bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]"
                    : "text-slate-500 hover:text-[#0F172A]"
                }`}
              >
                繁體中文
              </button>
              <button
                type="button"
                onClick={() => handleToggleLang("en")}
                className={`px-2.5 py-1 rounded-md transition ${
                  lang === "en"
                    ? "bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]"
                    : "text-slate-500 hover:text-[#0F172A]"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title={t("switchProfile")}
              className="p-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-600 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        {loading && !dashboard ? (
          <div className="rounded-xl bg-white border border-[#E2E8F0] p-12 text-center text-sm text-slate-500">
            Loading...
          </div>
        ) : (
          <>
            {/* 4 KPI Cards */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* KPI 1: Total Net Worth */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {t("totalNetWorth")}
                  </span>
                  <Wallet className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums mt-3">
                  {fmtHKD(summary.net_worth_hkd)}
                </div>
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {t("grossAssets")}: {fmtHKD(summary.gross_assets_hkd)}
                  </span>
                  <span>
                    {t("liabilities")}: {fmtHKD(summary.total_liabilities_hkd)}
                  </span>
                </div>
              </div>

              {/* KPI 2: Net Worth Excl. Property */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {t("netWorthExclProperty")}
                  </span>
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums mt-3">
                  {fmtHKD(netWorthExclProperty)}
                </div>
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {t("propertyEquity")}: {fmtHKD(summary.property_equity_hkd)}
                  </span>
                  <span>
                    MPF/Ins: {fmtHKD(summary.mpf_insurance_hkd)}
                  </span>
                </div>
              </div>

              {/* KPI 3: Investable Liquid Assets */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {t("investableLiquidAssets")}
                  </span>
                  <Banknote className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums mt-3">
                  {fmtHKD(summary.liquid_assets_hkd)}
                </div>
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>{t("holdingsPlusCash")}</span>
                  <span>
                    Cash/TD: {fmtHKD(summary.total_cash_and_tds_hkd)}
                  </span>
                </div>
              </div>

              {/* KPI 4: 11-Currency Exposure */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {t("currencyExposure")}
                  </span>
                  <Globe2 className="w-4 h-4 text-slate-400" />
                </div>
                <div className="h-24 mt-2">
                  {activeCurrencyBars.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={activeCurrencyBars.slice(0, 6)}
                        margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
                      >
                        <XAxis
                          dataKey="currency"
                          tick={{ fontSize: 10, fill: "#64748B" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis hide />
                        <Tooltip
                          formatter={(v) => [fmtHKD(v), "HKD"]}
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#E2E8F0",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                        />
                        <Bar dataKey="hkd" radius={[4, 4, 0, 0]}>
                          {activeCurrencyBars.slice(0, 6).map((entry, idx) => (
                            <Cell
                              key={entry.currency}
                              fill={BAR_COLORS[idx % BAR_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      0 HKD
                    </div>
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex flex-wrap gap-x-2.5 gap-y-1 text-[10px] text-slate-600 tabular-nums">
                  {currencyRows.map((row) => (
                    <span key={row.currency} className={row.hkd > 0 ? "font-medium text-[#0F172A]" : "text-slate-400"}>
                      {row.currency} {row.pct}%
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* 3-Tier Cash Architecture & HSBC Mortgage Link */}
            <section className="rounded-xl bg-white border border-[#E2E8F0] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  {t("cashTiersTitle")}
                </h2>
                <div className="text-xs text-slate-500 tabular-nums">
                  {t("mortgageLinkCap")}:{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {fmtHKD(ml.cap_hkd)}
                  </span>{" "}
                  ({ml.utilization_pct || 0}%)
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <div className="text-xs text-slate-500">{t("protectedBuffer")}</div>
                  <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
                    {fmtHKD(cashTiers?.protected_buffer?.total_hkd)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    ML: {fmtHKD(cashTiers?.protected_buffer?.mortgage_link_earning_hkd)} · Bills:{" "}
                    {fmtHKD(cashTiers?.protected_buffer?.operating_and_bill_reserve_hkd)}
                  </div>
                </div>

                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <div className="text-xs text-slate-500">{t("deployableIdleCash")}</div>
                  <div className="text-xl font-bold text-blue-700 tabular-nums mt-1">
                    {fmtHKD(cashTiers?.deployable_idle_cash?.total_hkd)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    {(cashTiers?.deployable_idle_cash?.by_currency || [])
                      .slice(0, 4)
                      .map((c) => `${c.currency} ${Math.round(c.native_amount).toLocaleString()}`)
                      .join(" · ") || "—"}
                  </div>
                </div>

                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4">
                  <div className="text-xs text-slate-500">{t("maturing14dTds")}</div>
                  <div className="text-xl font-bold text-amber-700 tabular-nums mt-1">
                    {fmtHKD(cashTiers?.maturing_14d_tds?.total_hkd)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    {cashTiers?.maturing_14d_tds?.count || 0} TDs / CPIs
                  </div>
                </div>
              </div>

              {/* Mortgage Link progress bar */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden border border-[#E2E8F0]">
                  <div
                    className="h-full bg-[#0F172A] rounded-full transition-all"
                    style={{ width: `${Math.min(100, Number(ml.utilization_pct || 0))}%` }}
                  />
                </div>
                <div className="flex flex-wrap justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {t("mortgageLinkUsed")}: {fmtHKD(ml.current_balance_hkd)}
                  </span>
                  <span className="text-emerald-700 font-medium">
                    {t("mortgageLinkHeadroom")}: {fmtHKD(ml.remaining_headroom_hkd)}
                  </span>
                  {Number(ml.excess_over_cap_hkd || 0) > 0 && (
                    <span className="text-amber-700 font-medium">
                      {t("mortgageLinkExcess")}: {fmtHKD(ml.excess_over_cap_hkd)}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Action Radar: 14-day TD Renewals, Credit Card Due Dates, Idle Cash Alerts */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Maturing TDs */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <CalendarClock className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {t("maturingTdTitle")}
                  </h3>
                </div>
                {(cashTiers?.maturing_14d_tds?.items || []).length > 0 ? (
                  <ul className="space-y-2.5">
                    {cashTiers.maturing_14d_tds.items.map((td, idx) => (
                      <li
                        key={`${td.institution}-${td.product_name}-${idx}`}
                        className="rounded-lg bg-amber-50/60 border border-amber-200 p-3 text-xs"
                      >
                        <div className="flex justify-between font-medium text-[#0F172A]">
                          <span>
                            {td.institution} · {td.product_name}
                          </span>
                          <span className="tabular-nums">
                            {fmtNative(td.principal, td.currency)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-600 mt-1 tabular-nums">
                          <span>
                            {td.interest_rate}% · {td.maturity_date}
                          </span>
                          <span className="text-amber-700 font-semibold">
                            {t("daysLeft", { count: td.days_to_maturity })}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">{t("noMaturingTd")}</p>
                    {(cashTiers?.next_maturing_tds || []).length > 0 && (
                      <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
                        <div className="text-[11px] font-medium text-slate-500">
                          {t("nextUpcomingTds")}
                        </div>
                        {cashTiers.next_maturing_tds.slice(0, 3).map((td, i) => (
                          <div
                            key={i}
                            className="flex justify-between text-xs text-slate-700 tabular-nums"
                          >
                            <span className="truncate pr-2">
                              {td.institution} ({td.currency})
                            </span>
                            <span className="shrink-0 text-slate-500">
                              {fmtNative(td.principal, td.currency)} · {td.maturity_date}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Credit Card Bills Due */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-rose-600" />
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {t("creditCardDueTitle")}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#0F172A] tabular-nums">
                    {fmtHKD(ccTracker?.total_due_hkd)}
                  </span>
                </div>
                {(ccTracker?.cards || []).length > 0 ? (
                  <ul className="space-y-2">
                    {ccTracker.cards.map((card, idx) => {
                      const badge =
                        card.status === "overdue"
                          ? "bg-rose-100 text-rose-700"
                          : card.status === "due_soon"
                          ? "bg-amber-100 text-amber-800"
                          : card.status === "paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600";
                      return (
                        <li
                          key={`${card.institution}-${card.card_name}-${idx}`}
                          className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs"
                        >
                          <div className="flex justify-between font-medium">
                            <span>
                              {card.institution} {card.card_name}
                            </span>
                            <span className="tabular-nums">
                              {fmtNative(card.statement_balance, card.currency)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-1.5 text-[11px] text-slate-500 tabular-nums">
                            <span>Due: {card.due_date || "—"}</span>
                            <span className={`px-2 py-0.5 rounded-full font-medium ${badge}`}>
                              {t(
                                card.status === "due_soon"
                                  ? "dueSoon"
                                  : card.status
                              )}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">{t("noCreditCards")}</p>
                )}
              </div>

              {/* Idle Cash Alerts */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {t("idleCashAlertsTitle")}
                  </h3>
                </div>
                {(cashTiers?.deployable_idle_cash?.by_currency || []).length > 0 ? (
                  <ul className="space-y-2">
                    {cashTiers.deployable_idle_cash.by_currency.map((item) => (
                      <li
                        key={item.currency}
                        className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs"
                      >
                        <div className="flex justify-between font-semibold text-[#0F172A] tabular-nums">
                          <span>{item.currency}</span>
                          <span>
                            {fmtNative(item.native_amount, item.currency)} (
                            {fmtHKD(item.hkd_value)})
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 truncate">
                          {(item.sources || []).join(", ")}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">{t("noIdleCash")}</p>
                )}
              </div>
            </section>

            {/* Ranked Investment Ideas + What-If Deployment Simulator */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 rounded-xl bg-white border border-[#E2E8F0] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-[#0F172A]" />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {t("rankedIdeasTitle")}
                  </h3>
                </div>
                <div className="space-y-3">
                  {(strategist?.ranked_ideas || []).map((idea) => (
                    <div
                      key={idea.rank}
                      className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                            {idea.rank}
                          </span>
                          <h4 className="text-sm font-semibold text-[#0F172A]">
                            {idea.title}
                          </h4>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-slate-600 shrink-0 tabular-nums">
                          {idea.currency}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {idea.rationale}
                      </p>

                      <div className="mt-2.5 text-xs text-slate-700 bg-white rounded-lg border border-[#E2E8F0] px-3 py-2">
                        <span className="font-semibold">{t("actionPlan")}: </span>
                        {idea.action_plan}
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {(idea.suggested_instruments || []).map((inst) => (
                          <span
                            key={inst}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#0F172A]"
                          >
                            {inst}
                            <ArrowUpRight className="w-3 h-3 text-slate-400" />
                          </span>
                        ))}
                        {(idea.rule_tags || []).map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <DeploymentSimulator snapshot={snapshot} cashTiers={cashTiers} />

                {/* 11-Currency Table */}
                <div className="rounded-xl bg-white border border-[#E2E8F0] p-5">
                  <h3 className="text-sm font-semibold text-[#0F172A] mb-3">
                    {t("currencies11")}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-slate-500">
                          <th className="text-left py-2 font-medium">CCY</th>
                          <th className="text-right py-2 font-medium">FX → HKD</th>
                          <th className="text-right py-2 font-medium">HKD Equiv.</th>
                          <th className="text-right py-2 font-medium">%</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                        {currencyRows.map((r) => (
                          <tr key={r.currency} className="hover:bg-slate-50/70">
                            <td className="py-1.5 font-semibold text-[#0F172A]">
                              {r.currency}
                            </td>
                            <td className="py-1.5 text-right text-slate-500">
                              {Number(r.rate).toFixed(4)}
                            </td>
                            <td className="py-1.5 text-right font-medium text-[#0F172A]">
                              {fmtHKD(r.hkd)}
                            </td>
                            <td className="py-1.5 text-right text-slate-600">
                              {r.pct.toFixed(1)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>

            {/* Portfolio Holdings Table */}
            <section className="rounded-xl bg-white border border-[#E2E8F0] p-5">
              <h3 className="text-sm font-semibold text-[#0F172A] mb-3">
                {t("holdingsTitle")}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-slate-500">
                      <th className="text-left py-2.5 font-medium">{t("ticker")}</th>
                      <th className="text-left py-2.5 font-medium">{t("institution")}</th>
                      <th className="text-right py-2.5 font-medium">{t("shares")}</th>
                      <th className="text-right py-2.5 font-medium">{t("costBasis")}</th>
                      <th className="text-right py-2.5 font-medium">{t("marketPrice")}</th>
                      <th className="text-right py-2.5 font-medium">{t("marketValueHkd")}</th>
                      <th className="text-right py-2.5 font-medium">{t("unrealizedPnl")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                    {(snapshot?.holdings || []).map((h, i) => {
                      const pnl = Number(h.unrealized_pnl_hkd || 0);
                      return (
                        <tr key={`${h.ticker}-${i}`} className="hover:bg-slate-50/70">
                          <td className="py-2.5">
                            <div className="font-semibold text-[#0F172A] font-mono">
                              {h.ticker}
                            </div>
                            <div className="text-[11px] text-slate-500">{h.name}</div>
                          </td>
                          <td className="py-2.5 text-slate-600">{h.institution}</td>
                          <td className="py-2.5 text-right">{h.shares}</td>
                          <td className="py-2.5 text-right text-slate-600">
                            {fmtNative(h.cost_basis, h.currency)}
                          </td>
                          <td className="py-2.5 text-right font-medium">
                            {fmtNative(h.market_price, h.currency)}
                          </td>
                          <td className="py-2.5 text-right font-semibold text-[#0F172A]">
                            {fmtHKD(h.market_value_hkd)}
                          </td>
                          <td
                            className={`py-2.5 text-right font-medium ${
                              pnl >= 0 ? "text-emerald-700" : "text-rose-600"
                            }`}
                          >
                            {pnl >= 0 ? "+" : ""}
                            {fmtHKD(pnl)} ({h.unrealized_pnl_pct}%)
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      {showQuickUpdate && (
        <QuickUpdateModal
          token={token}
          lang={lang}
          onClose={() => setShowQuickUpdate(false)}
          onUpdated={(nextDashboard) => setDashboard(nextDashboard)}
        />
      )}
    </div>
  );
}
