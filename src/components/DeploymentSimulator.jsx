import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal } from "lucide-react";

const fmtHKD = (n) =>
  `HK$${Math.round(Number(n || 0)).toLocaleString("en-US")}`;

export default function DeploymentSimulator({ snapshot, cashTiers }) {
  const { t } = useTranslation();
  const [deployPct, setDeployPct] = useState(70);

  const idleTotal = Number(cashTiers?.deployable_idle_cash?.total_hkd || 0);
  const mlHeadroom = Number(snapshot?.mortgage_link?.remaining_headroom_hkd || 0);
  const mlRate = Number(snapshot?.mortgage_link?.mortgage_rate || 3.375);

  const sim = useMemo(() => {
    const deployAmt = (idleTotal * deployPct) / 100;
    const toMortgageLink = Math.min(deployAmt, mlHeadroom);
    const afterMl = Math.max(0, deployAmt - toMortgageLink);
    const toSgov = afterMl * 0.55;
    const toStage2 = afterMl * 0.45;
    const remainingCash = Math.max(0, idleTotal - deployAmt);

    // Conservative annualized yield/offset estimate: ML rate, SGOV ~4.3%, Stage 2 expected ~8.5%
    const projectedAnnual =
      toMortgageLink * (mlRate / 100) + toSgov * 0.043 + toStage2 * 0.085;

    return {
      deployAmt,
      toMortgageLink,
      toSgov,
      toStage2,
      remainingCash,
      projectedAnnual,
    };
  }, [idleTotal, mlHeadroom, mlRate, deployPct]);

  return (
    <div className="rounded-xl bg-white border border-[#E2E8F0] p-5">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-700" />
          <h3 className="text-sm font-semibold text-[#0F172A]">
            {t("deploymentSimulator")}
          </h3>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-[#0F172A] tabular-nums">
          {deployPct}% · {fmtHKD(sim.deployAmt)}
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-4">{t("simulatorDesc")}</p>

      <div className="mb-5">
        <div className="flex justify-between text-xs text-slate-600 mb-1.5">
          <span>{t("deployPctLabel")}</span>
          <span className="font-semibold tabular-nums">
            {deployPct}% / {fmtHKD(idleTotal)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={deployPct}
          onChange={(e) => setDeployPct(Number(e.target.value))}
          className="w-full accent-[#0F172A] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3">
          <div className="text-[11px] text-slate-500">{t("allocMortgageLink")}</div>
          <div className="text-base font-semibold text-[#0F172A] tabular-nums mt-1">
            {fmtHKD(sim.toMortgageLink)}
          </div>
          <div className="text-[11px] text-emerald-700 tabular-nums mt-0.5">
            {mlRate.toFixed(3)}% p.a.
          </div>
        </div>

        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3">
          <div className="text-[11px] text-slate-500">{t("allocSgov")}</div>
          <div className="text-base font-semibold text-[#0F172A] tabular-nums mt-1">
            {fmtHKD(sim.toSgov)}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
            ~4.30% T-Bill
          </div>
        </div>

        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3">
          <div className="text-[11px] text-slate-500">{t("allocStage2")}</div>
          <div className="text-base font-semibold text-[#0F172A] tabular-nums mt-1">
            {fmtHKD(sim.toStage2)}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
            R:R &ge; 2.5x
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
        <div className="text-slate-600">
          {t("remainingCash")}:{" "}
          <span className="font-semibold text-[#0F172A] tabular-nums">
            {fmtHKD(sim.remainingCash)}
          </span>
        </div>
        <div className="text-emerald-700 font-semibold tabular-nums">
          {t("projectedYield")}: +{fmtHKD(sim.projectedAnnual)} / yr
        </div>
      </div>
    </div>
  );
}
