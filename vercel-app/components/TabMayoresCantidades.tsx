"use client";

import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useAppPreferences } from "../lib/i18n";
import { ConsolidationResult } from "../lib/types";
import { localizeActivity } from "../lib/units";

interface TabMayoresCantidadesProps {
  data: ConsolidationResult;
}

export default function TabMayoresCantidades({
  data,
}: TabMayoresCantidadesProps) {
  const { lang, currency, formatMoney, formatQty, unitLabel } =
    useAppPreferences();
  const isEn = lang === "en";
  const mayores = data.df_5d.filter((r) => r.Mayor_Cantidad > 0);
  const bac = data.totals.total_ppto_contratado;
  const sobrecosto = data.totals.total_sobrecosto_cop;
  const eac = bac + sobrecosto;

  return (
    <div className="space-y-5">
      <div className="bento-card flex items-start gap-3">
        <span className="p-2.5 rounded-xl bg-[#0A0A0A] text-emerald-400 border border-white/10 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </span>
        <div>
          <h2 className="text-base font-bold tracking-tight text-zinc-950">
            {isEn
              ? "Change Orders, Quantity Overruns & Estimate at Completion (EAC)"
              : "Control de Mayores Cantidades, Obras Adicionales & Desviación (EAC)"}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {isEn
              ? "Early detection of work packages exceeding 100% baseline scope and projected Estimate at Completion (EAC)."
              : "Detección temprana de actividades que superaron el 100% contratado y proyección de Costo Estimado al Cierre (EAC)."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card !p-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
            {isEn ? "Budget at Completion (BAC)" : "Presupuesto Inicial (BAC)"}
          </div>
          <div className="kpi-num text-xl font-bold text-zinc-950 mt-1.5">
            {formatMoney(bac)}
          </div>
        </div>
        <div className="bento-card !p-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            <span className={`w-1.5 h-1.5 rounded-full ${sobrecosto > 0 ? "bg-rose-500" : "bg-emerald-500"}`} />
            {isEn ? "Quantity Overrun Cost" : "Sobrecosto por Excedentes"}
          </div>
          <div className={`kpi-num text-xl font-bold mt-1.5 ${sobrecosto > 0 ? "text-rose-600" : "text-emerald-700"}`}>
            {formatMoney(sobrecosto)}
          </div>
        </div>
        <div className="bento-card !p-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A]" />
            {isEn ? "Estimate at Completion (EAC)" : "Proyección al Cierre (EAC)"}
          </div>
          <div className="kpi-num text-xl font-bold text-zinc-950 mt-1.5">
            {formatMoney(eac)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
            {isEn
              ? `${mayores.length} item(s) require Change Order approval`
              : `${mayores.length} ítem(s) requieren Otrosí / Acta Adicional`}
          </div>
        </div>
      </div>

      <div className="bento-card">
        {mayores.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <div className="flex justify-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <div className="text-sm font-bold text-emerald-700">
              {isEn
                ? "Zero Quantity Overrun Deviations"
                : "Cero Desviaciones por Mayor Cantidad"}
            </div>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              {isEn
                ? "All executed activities remain strictly within baseline contractual quantities."
                : "Todas las actividades ejecutadas se mantienen dentro de las cantidades contratadas en el presupuesto oficial."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#0A0A0A] text-white font-semibold">
                <tr>
                  <th className="p-2.5">{isEn ? "Item" : "Ítem"}</th>
                  <th className="p-2.5">{isEn ? "Work Activity" : "Actividad"}</th>
                  <th className="p-2.5 text-center">{isEn ? "Unit" : "Und"}</th>
                  <th className="p-2.5 text-right">{isEn ? "Contracted" : "Contratado"}</th>
                  <th className="p-2.5 text-right">{isEn ? "Executed" : "Ejecutado"}</th>
                  <th className="p-2.5 text-right text-rose-400">
                    {isEn ? "Overrun Qty" : "Mayor Cantidad"}
                  </th>
                  <th className="p-2.5 text-right">
                    {isEn ? `Overrun Cost (${currency})` : `Sobrecosto (${currency})`}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {mayores.map((r) => (
                  <tr key={r.Item} className="hover:bg-rose-50/40">
                    <td className="p-2.5 tabular-nums font-semibold text-zinc-700">{r.Item}</td>
                    <td className="p-2.5 font-semibold text-zinc-900">
                      {localizeActivity(r.Actividad, lang)}
                    </td>
                    <td className="p-2.5 text-center tabular-nums text-zinc-500">
                      {unitLabel(r.Unidad)}
                    </td>
                    <td className="p-2.5 text-right tabular-nums text-zinc-600">
                      {formatQty(r.Cantidad_Contratada, r.Unidad)}
                    </td>
                    <td className="p-2.5 text-right tabular-nums font-semibold text-zinc-900">
                      {formatQty(r.Cantidad_Ejecutada, r.Unidad)}
                    </td>
                    <td className="p-2.5 text-right tabular-nums font-bold text-rose-600">
                      + {formatQty(r.Mayor_Cantidad, r.Unidad)}
                    </td>
                    <td className="p-2.5 text-right tabular-nums font-bold text-rose-700">
                      {formatMoney(r.Mayor_Cantidad * r.Precio_Unitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
