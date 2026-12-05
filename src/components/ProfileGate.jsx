import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Lock, Plus, ShieldCheck, User, X } from "lucide-react";
import { createProfile, loginProfile } from "../api";

export default function ProfileGate({
  profiles,
  onAuthenticated,
  onProfileCreated,
  lang,
  onToggleLang,
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newPin, setNewPin] = useState("");
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setError("");
    setLoading(true);
    try {
      const res = await loginProfile(selected.profile_id, pin);
      onAuthenticated(res.profile, res.token);
    } catch (err) {
      setError(err.message || t("invalidPin"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      const res = await createProfile(
        newId.trim().toLowerCase(),
        newPin.trim(),
        newName.trim() || newId.trim()
      );
      onProfileCreated(res.profile);
      onAuthenticated(res.profile, res.token);
    } catch (err) {
      setCreateError(err.message || "Failed to create profile");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="w-full border-b border-[#E2E8F0] bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">{t("appTitle")}</h1>
              <p className="text-xs text-slate-500">{t("appSubtitle")}</p>
            </div>
          </div>

          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => onToggleLang("zh-HK")}
              className={`px-3 py-1.5 rounded-md transition ${
                lang === "zh-HK"
                  ? "bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]"
                  : "text-slate-500 hover:text-[#0F172A]"
              }`}
            >
              繁體中文
            </button>
            <button
              type="button"
              onClick={() => onToggleLang("en")}
              className={`px-3 py-1.5 rounded-md transition ${
                lang === "en"
                  ? "bg-white text-[#0F172A] shadow-sm border border-[#E2E8F0]"
                  : "text-slate-500 hover:text-[#0F172A]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
              {t("selectProfile")}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">{t("selectProfileHint")}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((p) => {
              const isSelected = selected?.profile_id === p.profile_id;
              const pinHint =
                p.profile_id === "phoenix"
                  ? "123456"
                  : p.profile_id === "family_template"
                  ? "000000"
                  : null;
              return (
                <button
                  key={p.profile_id}
                  type="button"
                  onClick={() => {
                    setSelected(p);
                    setPin("");
                    setError("");
                  }}
                  className={`text-left rounded-xl bg-white p-5 border transition ${
                    isSelected
                      ? "border-[#0F172A] ring-2 ring-[#0F172A]/10 shadow-sm"
                      : "border-[#E2E8F0] hover:border-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-[#E2E8F0] flex items-center justify-center text-slate-700">
                      <User className="w-5 h-5" />
                    </div>
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="font-semibold text-[#0F172A]">{p.display_name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono">
                    {p.profile_id}
                  </div>
                  {pinHint && (
                    <div className="mt-3 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                      {t("demoPinHint")}: {pinHint}
                    </div>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setShowCreate(true);
                setCreateError("");
              }}
              className="text-left rounded-xl bg-white p-5 border border-dashed border-slate-300 hover:border-[#0F172A] hover:bg-slate-50/50 transition flex flex-col justify-between min-h-[148px]"
            >
              <div className="w-10 h-10 rounded-full bg-slate-50 border border-[#E2E8F0] flex items-center justify-center text-slate-700">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold text-sm text-[#0F172A]">
                  {t("addFamilyMember")}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {lang === "zh-HK"
                    ? "建立獨立資料夾與 6 位 PIN"
                    : "Isolated folder & 6-digit PIN"}
                </div>
              </div>
            </button>
          </div>

          {selected && (
            <form
              onSubmit={handleUnlock}
              className="mt-6 rounded-xl bg-white border border-[#E2E8F0] p-6 max-w-md mx-auto shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {t("unlockProfile")}: {selected.display_name}
                  </h3>
                  <p className="text-xs text-slate-500">{t("enterPinPrompt")}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                pattern="\d{6}"
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="••••••"
                className="w-full rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-center text-xl tracking-[0.5em] font-semibold tabular-nums focus:outline-none focus:border-[#0F172A]"
              />

              {error && (
                <p className="text-xs text-rose-600 mt-2 text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || pin.length !== 6}
                className="mt-4 w-full rounded-lg bg-[#0F172A] text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition"
              >
                {loading ? "..." : t("unlockBtn")}
              </button>
            </form>
          )}
        </div>
      </main>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-[#E2E8F0] p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#0F172A]">
                {t("createProfileTitle")}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("displayNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Alice"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("profileIdLabel")}
                </label>
                <input
                  type="text"
                  required
                  pattern="[a-z0-9][a-z0-9_-]{0,63}"
                  value={newId}
                  onChange={(e) =>
                    setNewId(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))
                  }
                  placeholder="e.g. alice"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t("pinLabel")}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="\d{6}"
                  required
                  value={newPin}
                  onChange={(e) =>
                    setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="6 digits"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tracking-[0.35em] tabular-nums focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              {createError && (
                <p className="text-xs text-rose-600">{createError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm text-slate-600 hover:bg-slate-50"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={creating || newPin.length !== 6 || !newId}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                >
                  {creating ? "..." : t("confirmCreate")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
