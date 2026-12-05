/**
 * Pure client-side localStorage engine for Wealth Command Center Mobile.
 * All financial data stays 100% on the user's device — zero backend required.
 */

const STORAGE_KEY = "wcc_mobile_store_v1";

const DEFAULT_FX_RATES = {
  HKD: 1.0,
  USD: 7.78,
  GBP: 9.85,
  EUR: 8.22,
  CHF: 8.85,
  CAD: 5.55,
  AUD: 5.05,
  CNY: 1.07,
  NZD: 4.58,
  JPY: 0.052,
  SGD: 5.82,
};

const ALL_CURRENCIES = Object.keys(DEFAULT_FX_RATES);

function createBlankData() {
  return {
    holdings: [],
    bank_accounts: [
      {
        institution: "HSBC",
        account_name: "Primary Savings",
        account_type: "savings",
        currency: "HKD",
        balance: 0,
        interest_rate: 0.25,
        is_mortgage_link: false,
      },
    ],
    time_deposits_and_cpis: [],
    credit_cards: [],
    self_living_property: {
      name: "Primary Residence",
      currency: "HKD",
      market_value: 0,
      mortgage_principal: 0,
      mortgage_rate: 3.625,
      repayment_day: 1,
      mortgage_link_cap_ratio: 0.5,
    },
    mpf_and_insurance: [],
    receivables: [],
    tech_rules:
      "# Technical Trading & Entry Rules\n\n- Follow Weinstein Stage 2 uptrends (above rising 30-week MA).\n- Look for Wyckoff Spring accumulation triggers on expanding volume.\n- Anchor entries near key S&R levels with minimum R:R >= 2.5x.\n",
    fx_rates: { ...DEFAULT_FX_RATES },
    synced_at: new Date().toISOString(),
  };
}

function createDemoData() {
  const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const in20Days = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
  const in10Days = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
  return {
    holdings: [
      {
        ticker: "SGOV",
        name: "iShares 0-3 Month Treasury Bond ETF",
        asset_class: "Fixed Income ETF",
        shares: 300,
        cost_basis: 100.4,
        market_price: 100.65,
        currency: "USD",
        institution: "IBKR",
      },
      {
        ticker: "VOO",
        name: "Vanguard S&P 500 ETF",
        asset_class: "US Equity ETF",
        shares: 45,
        cost_basis: 495.0,
        market_price: 548.2,
        currency: "USD",
        institution: "IBKR",
      },
      {
        ticker: "GLD",
        name: "SPDR Gold Shares",
        asset_class: "Commodity ETF",
        shares: 30,
        cost_basis: 225.0,
        market_price: 246.5,
        currency: "USD",
        institution: "IBKR",
      },
      {
        ticker: "2800.HK",
        name: "Tracker Fund of Hong Kong",
        asset_class: "HK Equity ETF",
        shares: 4000,
        cost_basis: 19.2,
        market_price: 20.8,
        currency: "HKD",
        institution: "Futu",
      },
    ],
    bank_accounts: [
      {
        institution: "HSBC",
        account_name: "Mortgage-Link Savings",
        account_type: "savings",
        currency: "HKD",
        balance: 450000,
        interest_rate: 3.625,
        is_mortgage_link: true,
      },
      {
        institution: "BOCHK",
        account_name: "Operating Cash",
        account_type: "savings",
        currency: "HKD",
        balance: 185000,
        interest_rate: 0.25,
        is_mortgage_link: false,
      },
      {
        institution: "IBKR",
        account_name: "USD Cash Sweep",
        account_type: "brokerage_cash",
        currency: "USD",
        balance: 18000,
        interest_rate: 4.1,
        is_mortgage_link: false,
      },
    ],
    time_deposits_and_cpis: [
      {
        institution: "ZA Bank",
        product_name: "3M HKD Time Deposit",
        product_type: "time_deposit",
        principal: 150000,
        currency: "HKD",
        interest_rate: 3.9,
        maturity_date: in7Days,
      },
      {
        institution: "HSBC",
        product_name: "6M USD Time Deposit",
        product_type: "time_deposit",
        principal: 15000,
        currency: "USD",
        interest_rate: 4.2,
        maturity_date: in20Days,
      },
    ],
    credit_cards: [
      {
        institution: "HSBC",
        card_name: "Visa Signature",
        currency: "HKD",
        statement_balance: 14800,
        credit_limit: 120000,
        due_date: in10Days,
      },
    ],
    self_living_property: {
      name: "Primary Residence (Demo)",
      currency: "HKD",
      market_value: 6800000,
      mortgage_principal: 2400000,
      mortgage_rate: 3.625,
      repayment_day: 15,
      mortgage_link_cap_ratio: 0.5,
    },
    mpf_and_insurance: [
      {
        provider: "HSBC MPF",
        plan_name: "Core Accumulation Fund",
        category: "mpf",
        currency: "HKD",
        current_value: 320000,
        last_updated: new Date().toISOString().slice(0, 10),
      },
    ],
    receivables: [],
    tech_rules:
      "# Technical Trading & Entry Rules\n\n- Follow Weinstein Stage 2 uptrends (above rising 30-week MA).\n- Look for Wyckoff Spring accumulation triggers on expanding volume.\n- Anchor entries near key S&R levels with minimum R:R >= 2.5x.\n",
    fx_rates: { ...DEFAULT_FX_RATES },
    synced_at: new Date().toISOString(),
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profiles) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  const initial = {
    profiles: {
      demo: {
        profile_id: "demo",
        display_name: "Demo 範例 (PIN: 000000)",
        pin: "000000",
        is_demo: true,
        created_at: new Date().toISOString(),
      },
    },
    data: {
      demo: createDemoData(),
    },
  };
  saveStore(initial);
  return initial;
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function toHKD(amount, currency, fxRates) {
  const rate = fxRates[currency] ?? DEFAULT_FX_RATES[currency] ?? 1.0;
  return Number(amount || 0) * rate;
}

function buildDashboard(profileId, profileMeta, data, lang = "zh-HK") {
  const fx = { ...DEFAULT_FX_RATES, ...(data.fx_rates || {}) };
  const currencyExposure = {};
  ALL_CURRENCIES.forEach((c) => {
    currencyExposure[c] = 0;
  });

  const addExposure = (ccy, hkdVal) => {
    const key = ALL_CURRENCIES.includes(ccy) ? ccy : "HKD";
    currencyExposure[key] = (currencyExposure[key] || 0) + hkdVal;
  };

  // Holdings
  let totalHoldingsHKD = 0;
  const holdings = (data.holdings || []).map((h) => {
    const shares = Number(h.shares || 0);
    const costBasis = Number(h.cost_basis || 0);
    const marketPrice = Number(h.market_price || costBasis || 0);
    const marketValNative = shares * marketPrice;
    const costValNative = shares * costBasis;
    const marketValHKD = toHKD(marketValNative, h.currency || "USD", fx);
    const pnlHKD = toHKD(marketValNative - costValNative, h.currency || "USD", fx);
    const pnlPct = costValNative > 0 ? ((marketValNative - costValNative) / costValNative) * 100 : 0;
    totalHoldingsHKD += marketValHKD;
    addExposure(h.currency || "USD", marketValHKD);
    return {
      ...h,
      shares,
      cost_basis: costBasis,
      market_price: marketPrice,
      market_value_native: marketValNative,
      market_value_hkd: marketValHKD,
      pnl_hkd: pnlHKD,
      pnl_pct: Number(pnlPct.toFixed(2)),
    };
  });

  // Bank accounts
  let totalBankHKD = 0;
  let mlBalanceHKD = 0;
  const idleByCurrencyMap = {};
  const bankAccounts = (data.bank_accounts || []).map((acc) => {
    const bal = Number(acc.balance || 0);
    const ccy = acc.currency || "HKD";
    const hkd = toHKD(bal, ccy, fx);
    totalBankHKD += hkd;
    addExposure(ccy, hkd);
    if (acc.is_mortgage_link) {
      mlBalanceHKD += hkd;
    } else if (bal > 0) {
      if (!idleByCurrencyMap[ccy]) {
        idleByCurrencyMap[ccy] = {
          currency: ccy,
          native_amount: 0,
          hkd_value: 0,
          sources: [],
        };
      }
      idleByCurrencyMap[ccy].native_amount += bal;
      idleByCurrencyMap[ccy].hkd_value += hkd;
      const srcLabel = [acc.institution, acc.account_name].filter(Boolean).join(" ");
      if (srcLabel && !idleByCurrencyMap[ccy].sources.includes(srcLabel)) {
        idleByCurrencyMap[ccy].sources.push(srcLabel);
      }
    }
    return { ...acc, balance: bal, balance_hkd: hkd };
  });
  const idleByCurrency = Object.values(idleByCurrencyMap).sort(
    (a, b) => b.hkd_value - a.hkd_value
  );

  // Time deposits & CPIs
  let totalTDHKD = 0;
  const maturing14d = [];
  const nextMaturing = [];
  const tds = (data.time_deposits_and_cpis || []).map((td) => {
    const principal = Number(td.principal || 0);
    const ccy = td.currency || "HKD";
    const hkd = toHKD(principal, ccy, fx);
    const dLeft = daysUntil(td.maturity_date);
    totalTDHKD += hkd;
    addExposure(ccy, hkd);
    const enriched = { ...td, principal, principal_hkd: hkd, days_to_maturity: dLeft };
    if (dLeft !== null && dLeft >= 0 && dLeft <= 14) {
      maturing14d.push(enriched);
    } else if (dLeft !== null && dLeft > 14) {
      nextMaturing.push(enriched);
    }
    return enriched;
  });
  nextMaturing.sort((a, b) => (a.days_to_maturity ?? 999) - (b.days_to_maturity ?? 999));

  // Credit cards
  let totalCCDebtHKD = 0;
  const creditCards = (data.credit_cards || []).map((cc) => {
    const bal = Number(cc.statement_balance || 0);
    const ccy = cc.currency || "HKD";
    const hkd = toHKD(bal, ccy, fx);
    const dLeft = daysUntil(cc.due_date);
    totalCCDebtHKD += hkd;
    return {
      ...cc,
      statement_balance: bal,
      statement_balance_hkd: hkd,
      days_until_due: dLeft,
    };
  });

  // Property & Mortgage-Link
  const prop = data.self_living_property || {};
  const propValHKD = toHKD(prop.market_value || 0, prop.currency || "HKD", fx);
  const mortgagePrincipalHKD = toHKD(prop.mortgage_principal || 0, prop.currency || "HKD", fx);
  const propertyEquityHKD = propValHKD - mortgagePrincipalHKD;
  const mlCapRatio = Number(prop.mortgage_link_cap_ratio ?? 0.5);
  const mlCapHKD = mortgagePrincipalHKD * mlCapRatio;
  const mlRemainingHeadroomHKD = Math.max(0, mlCapHKD - mlBalanceHKD);
  const mlExcessHKD = Math.max(0, mlBalanceHKD - mlCapHKD);
  const mlUtilizationPct = mlCapHKD > 0 ? Number(((mlBalanceHKD / mlCapHKD) * 100).toFixed(1)) : 0;

  // MPF & Insurance
  let mpfInsuranceHKD = 0;
  (data.mpf_and_insurance || []).forEach((item) => {
    const hkd = toHKD(item.current_value || 0, item.currency || "HKD", fx);
    mpfInsuranceHKD += hkd;
    addExposure(item.currency || "HKD", hkd);
  });

  // Receivables
  let receivablesHKD = 0;
  (data.receivables || []).forEach((item) => {
    const hkd = toHKD(item.amount || 0, item.currency || "HKD", fx);
    receivablesHKD += hkd;
    addExposure(item.currency || "HKD", hkd);
  });

  const totalCashAndTDsHKD = totalBankHKD + totalTDHKD;
  const liquidAssetsHKD = totalCashAndTDsHKD + totalHoldingsHKD;
  const grossAssetsHKD = liquidAssetsHKD + propValHKD + mpfInsuranceHKD + receivablesHKD;
  const totalLiabilitiesHKD = mortgagePrincipalHKD + totalCCDebtHKD;
  const netWorthHKD = grossAssetsHKD - totalLiabilitiesHKD;

  // Cash tiers
  const operatingReserveHKD = Math.max(50000, totalCCDebtHKD * 1.5);
  const protectedTotalHKD = Math.min(mlBalanceHKD, mlCapHKD) + operatingReserveHKD;
  const deployableIdleHKD = Math.max(0, totalBankHKD - protectedTotalHKD);
  const maturing14dTotalHKD = maturing14d.reduce((s, x) => s + x.principal_hkd, 0);

  // Strategist ideas (bilingual)
  const isZh = lang === "zh-HK";
  const rankedIdeas = [];
  if (mlRemainingHeadroomHKD > 10000 && deployableIdleHKD > 10000) {
    const suggested = Math.min(mlRemainingHeadroomHKD, deployableIdleHKD);
    rankedIdeas.push({
      rank: rankedIdeas.length + 1,
      title: isZh ? "優先填滿按揭掛鈎高息戶口 (Mortgage-Link)" : "Fill Mortgage-Link Headroom First",
      currency: "HKD",
      rationale: isZh
        ? `目前 Mortgage-Link 尚有 HK$${Math.round(mlRemainingHeadroomHKD).toLocaleString()} 免稅高息額度，與按揭利率 ${prop.mortgage_rate || 3.625}% 掛鈎且零風險。`
        : `You still have HK$${Math.round(mlRemainingHeadroomHKD).toLocaleString()} unused Mortgage-Link capacity earning ${prop.mortgage_rate || 3.625}% tax-free.`,
      action_plan: isZh
        ? `建議將 HK$${Math.round(suggested).toLocaleString()} 閒置現金調撥至 Mortgage-Link。`
        : `Move HK$${Math.round(suggested).toLocaleString()} idle cash into Mortgage-Link.`,
      suggested_instruments: ["Mortgage-Link"],
    });
  }
  if (maturing14d.length > 0) {
    rankedIdeas.push({
      rank: rankedIdeas.length + 1,
      title: isZh ? "14 天內到期定存再配置提醒" : "Time Deposits Maturing Within 14 Days",
      currency: "HKD / USD",
      rationale: isZh
        ? `未來 14 天有 ${maturing14d.length} 筆定存（共 HK$${Math.round(maturing14dTotalHKD).toLocaleString()}）即將到期。`
        : `${maturing14d.length} time deposit(s) totaling HK$${Math.round(maturing14dTotalHKD).toLocaleString()} mature within 14 days.`,
      action_plan: isZh
        ? "提前鎖定續期利率，或將美元資金轉入短期美債 ETF (SGOV) 維持高流動性與息率。"
        : "Lock in rollover rates early or deploy USD into short-term Treasury ETF (SGOV).",
      suggested_instruments: ["SGOV", "Time Deposit"],
    });
  }
  if (rankedIdeas.length === 0) {
    rankedIdeas.push({
      rank: 1,
      title: isZh ? "資產配置健康 · 隨時可新增或更新項目" : "Portfolio Healthy · Ready for Quick Updates",
      currency: "MULTI",
      rationale: isZh
        ? "所有資料僅儲存在您的手機瀏覽器中，不會上傳至任何伺服器。"
        : "All financial data is stored locally on your device with zero server uploads.",
      action_plan: isZh
        ? "點擊右上角「快速更新」即可在手機直接修改持倉、銀行存款、定存或信用卡結欠。"
        : "Tap Quick Update in the top bar to edit holdings, bank balances, time deposits, or credit cards.",
      suggested_instruments: ["VOO", "SGOV", "GLD"],
    });
  }

  return {
    profile: {
      profile_id: profileId,
      display_name: profileMeta.display_name,
      is_demo: !!profileMeta.is_demo,
    },
    snapshot: {
      snapshot_date: (data.synced_at || new Date().toISOString()).slice(0, 10),
      synced_at: data.synced_at || new Date().toISOString(),
      fx_rates: fx,
      currency_exposure_hkd: currencyExposure,
      holdings,
      bank_accounts: bankAccounts,
      time_deposits_and_cpis: tds,
      credit_cards: creditCards,
      self_living_property: prop,
      mpf_and_insurance: data.mpf_and_insurance || [],
      receivables: data.receivables || [],
      mortgage_link: {
        mortgage_rate: Number(prop.mortgage_rate || 0),
        cap_hkd: mlCapHKD,
        current_balance_hkd: mlBalanceHKD,
        remaining_headroom_hkd: mlRemainingHeadroomHKD,
        excess_over_cap_hkd: mlExcessHKD,
        utilization_pct: mlUtilizationPct,
      },
      summary: {
        net_worth_hkd: netWorthHKD,
        gross_assets_hkd: grossAssetsHKD,
        liquid_assets_hkd: liquidAssetsHKD,
        total_cash_and_tds_hkd: totalCashAndTDsHKD,
        property_equity_hkd: propertyEquityHKD,
        mpf_insurance_hkd: mpfInsuranceHKD,
        total_liabilities_hkd: totalLiabilitiesHKD,
      },
    },
    strategist: {
      cash_tiers: {
        protected_buffer: {
          mortgage_link_earning_hkd: Math.min(mlBalanceHKD, mlCapHKD),
          operating_and_bill_reserve_hkd: operatingReserveHKD,
          total_hkd: protectedTotalHKD,
        },
        deployable_idle_cash: {
          total_hkd: deployableIdleHKD,
          by_currency: idleByCurrency,
        },
        maturing_14d_tds: {
          count: maturing14d.length,
          total_hkd: maturing14dTotalHKD,
          items: maturing14d,
        },
        next_maturing_tds: nextMaturing.slice(0, 5),
      },
      credit_card_tracker: {
        total_due_hkd: totalCCDebtHKD,
        cards: creditCards,
      },
      ranked_ideas: rankedIdeas,
    },
    tech_rules: data.tech_rules || "",
  };
}

export async function fetchProfiles() {
  const store = loadStore();
  const profiles = Object.values(store.profiles).map(({ pin, ...rest }) => rest);
  return { profiles };
}

export async function loginProfile(profileId, pin) {
  const store = loadStore();
  const profile = store.profiles[profileId];
  if (!profile || profile.pin !== String(pin)) {
    throw new Error("Invalid profile ID or 6-digit PIN.");
  }
  const { pin: _pin, ...publicProfile } = profile;
  return {
    profile: publicProfile,
    token: `local:${profileId}`,
    token_type: "bearer",
  };
}

export async function createProfile(profileId, pin, displayName) {
  const normalized = String(profileId || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_");
  if (!normalized) throw new Error("Profile ID is required.");
  if (!/^\d{6}$/.test(String(pin || ""))) throw new Error("PIN must be 6 digits.");

  const store = loadStore();
  if (store.profiles[normalized]) {
    throw new Error(`Profile '${normalized}' already exists.`);
  }

  const profile = {
    profile_id: normalized,
    display_name: displayName?.trim() || normalized,
    pin: String(pin),
    is_demo: false,
    created_at: new Date().toISOString(),
  };
  store.profiles[normalized] = profile;
  store.data[normalized] = createBlankData();
  saveStore(store);

  const { pin: _pin, ...publicProfile } = profile;
  return {
    profile: publicProfile,
    token: `local:${normalized}`,
    token_type: "bearer",
  };
}

function getProfileFromToken(token) {
  if (!token || !token.startsWith("local:")) {
    throw new Error("Invalid session token.");
  }
  const profileId = token.slice(6);
  const store = loadStore();
  if (!store.profiles[profileId]) {
    throw new Error("Profile not found.");
  }
  return { store, profileId };
}

export async function fetchDashboard(token, lang = "zh-HK") {
  const { store, profileId } = getProfileFromToken(token);
  return buildDashboard(profileId, store.profiles[profileId], store.data[profileId], lang);
}

export async function triggerSync(token, lang = "zh-HK", useLiveMarket = true) {
  const { store, profileId } = getProfileFromToken(token);
  const data = store.data[profileId];

  if (useLiveMarket) {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/HKD");
      if (res.ok) {
        const json = await res.json();
        if (json?.rates) {
          const updatedFx = { ...DEFAULT_FX_RATES };
          ALL_CURRENCIES.forEach((ccy) => {
            if (ccy === "HKD") {
              updatedFx.HKD = 1.0;
            } else if (json.rates[ccy] && json.rates[ccy] > 0) {
              updatedFx[ccy] = Number((1 / json.rates[ccy]).toFixed(4));
            }
          });
          data.fx_rates = updatedFx;
        }
      }
    } catch {
      // Offline or rate-limited: keep existing FX rates
    }
  }

  data.synced_at = new Date().toISOString();
  saveStore(store);
  return buildDashboard(profileId, store.profiles[profileId], data, lang);
}

export async function updateItem(token, payload) {
  const { store, profileId } = getProfileFromToken(token);
  const data = store.data[profileId];
  const { section, action = "upsert", index, item, content, lang = "zh-HK" } = payload || {};

  if (section === "tech_rules") {
    data.tech_rules = content ?? item ?? "";
  } else if (section === "self_living_property") {
    data.self_living_property = { ...(data.self_living_property || {}), ...(item || {}) };
  } else if (Array.isArray(data[section])) {
    const list = [...data[section]];
    if (action === "delete" && typeof index === "number" && index >= 0 && index < list.length) {
      list.splice(index, 1);
    } else if (action === "update" && typeof index === "number" && index >= 0 && index < list.length) {
      list[index] = { ...list[index], ...(item || {}) };
    } else if (action === "add" || action === "upsert") {
      if (typeof index === "number" && index >= 0 && index < list.length) {
        list[index] = { ...list[index], ...(item || {}) };
      } else if (item) {
        list.push(item);
      }
    }
    data[section] = list;
  }

  data.synced_at = new Date().toISOString();
  saveStore(store);
  return {
    updated: { section, action },
    dashboard: buildDashboard(profileId, store.profiles[profileId], data, lang),
  };
}
