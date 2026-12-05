import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { updateItem } from "../api";

const CURRENCIES = ["HKD", "USD", "GBP", "EUR", "CHF", "CAD", "AUD", "CNY", "NZD", "JPY", "SGD"];

export default function QuickUpdateModal({ token, lang, onClose, onUpdated }) {
  const { t } = useTranslation();
  const [section, setSection] = useState("bank_accounts");
  const [action, setAction] = useState("upsert");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Shared form fields
  const [institution, setInstitution] = useState("HSBC");
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("SGOV");
  const [currency, setCurrency] = useState("HKD");
  const [amount, setAmount] = useState("");
  const [rateOrCost, setRateOrCost] = useState("");
  const [dateField, setDateField] = useState("");
  const [isMortgageLink, setIsMortgageLink] = useState(false);
  const [mortgagePrincipal, setMortgagePrincipal] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      let data = {};
      if (section === "bank_accounts") {
        data = {
          institution: institution.trim(),
          account_name: name.trim(),
          account_type: isMortgageLink ? "mortgage_link_savings" : "savings",
          currency,
          balance: Number(amount || 0),
          interest_rate: Number(rateOrCost || 0),
          is_mortgage_link: isMortgageLink,
        };
      } else if (section === "time_deposits_and_cpis") {
        data = {
          institution: institution.trim(),
          product_name: name.trim(),
          product_type: "time_deposit",
          currency,
          principal: Number(amount || 0),
          interest_rate: Number(rateOrCost || 0),
          maturity_date: dateField.trim(),
        };
      } else if (section === "credit_cards") {
        data = {
          institution: institution.trim(),
          card_name: name.trim(),
          currency,
          statement_balance: Number(amount || 0),
          due_date: dateField.trim(),
        };
      } else if (section === "holdings") {
        data = {
          ticker: ticker.trim().toUpperCase(),
          name: name.trim() || ticker.trim().toUpperCase(),
          shares: Number(amount || 0),
          cost_basis: Number(rateOrCost || 0),
          currency,
          institution: institution.trim(),
        };
      } else if (section === "self_living_property") {
        data = {};
        if (amount !== "") data.market_value = Number(amount);
        if (mortgagePrincipal !== "") data.mortgage_principal = Number(mortgagePrincipal);
        if (rateOrCost !== "") data.mortgage_rate = Number(rateOrCost);
      } else if (section === "mpf_and_insurance") {
        data = {
          provider: institution.trim(),
          plan_name: name.trim(),
          category: "mpf",
          currency,
          current_value: Number(amount || 0),
        };
      } else if (section === "receivables") {
        data = {
          counterparty: institution.trim(),
          description: name.trim(),
          currency,
          amount: Number(amount || 0),
          expected_date: dateField.trim(),
        };
      }

      const res = await updateItem(token, {
        section,
        action: section === "self_living_property" ? "upsert" : action,
        data,
        lang,
        live_sync: false,
      });
      onUpdated(res.dashboard);
      onClose();
    } catch (err) {
      setError(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl bg-white border border-[#E2E8F0] p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-[#0F172A]">
            {t("quickUpdateTitle")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t("sectionLabel")}
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
              >
                <option value="bank_accounts">{t("secBankAccounts")}</option>
                <option value="time_deposits_and_cpis">{t("secTimeDeposits")}</option>
                <option value="credit_cards">{t("secCreditCards")}</option>
                <option value="holdings">{t("secHoldings")}</option>
                <option value="self_living_property">{t("secProperty")}</option>
                <option value="mpf_and_insurance">{t("secMpf")}</option>
                <option value="receivables">{t("secReceivables")}</option>
              </select>
            </div>

            {section !== "self_living_property" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("actionLabel")}
                </label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                >
                  <option value="upsert">{t("actionUpsert")}</option>
                  <option value="add">{t("actionAdd")}</option>
                  <option value="delete">{t("actionDelete")}</option>
                </select>
              </div>
            )}
          </div>

          {section === "holdings" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("ticker")}
                </label>
                <input
                  type="text"
                  required
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  placeholder="SGOV / 0700.HK"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:border-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("institution")}
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Interactive Brokers"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>
          )}

          {section !== "self_living_property" && section !== "holdings" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {section === "receivables" ? "Counterparty" : t("institution")}
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="HSBC / Standard Chartered"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Name / Description
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Premier Everyday Savings"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {section !== "self_living_property" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {section === "holdings"
                  ? t("shares")
                  : section === "self_living_property"
                  ? "Market Value (HKD)"
                  : "Amount / Balance"}
              </label>
              <input
                type="number"
                step="any"
                required={action !== "delete" && section !== "self_living_property"}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            {section === "self_living_property" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mortgage Principal (HKD)
                </label>
                <input
                  type="number"
                  step="any"
                  value={mortgagePrincipal}
                  onChange={(e) => setMortgagePrincipal(e.target.value)}
                  placeholder="2690000"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            )}
          </div>

          {(section === "holdings" ||
            section === "bank_accounts" ||
            section === "time_deposits_and_cpis" ||
            section === "self_living_property") && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {section === "holdings" ? t("costBasis") : "Interest Rate (%)"}
                </label>
                <input
                  type="number"
                  step="any"
                  value={rateOrCost}
                  onChange={(e) => setRateOrCost(e.target.value)}
                  placeholder="3.375"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              {(section === "time_deposits_and_cpis" ||
                section === "credit_cards" ||
                section === "receivables") && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    value={dateField}
                    onChange={(e) => setDateField(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
              )}
            </div>
          )}

          {section === "credit_cards" && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Due Date (YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0F172A]"
              />
            </div>
          )}

          {section === "bank_accounts" && (
            <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
              <input
                type="checkbox"
                checked={isMortgageLink}
                onChange={(e) => setIsMortgageLink(e.target.checked)}
                className="rounded border-slate-300 accent-[#0F172A]"
              />
              HSBC Mortgage-Link Account
            </label>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm text-slate-600 hover:bg-slate-50"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? t("saving") : t("saveChanges")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
