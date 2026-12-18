"use client";

import React, { useMemo, useState } from "react";
import { Boxes, Building2, FileDown, HardHat, Loader2, Package } from "lucide-react";
import { downloadPythonBinary } from "../lib/calcClient";
import { useAppPreferences } from "../lib/i18n";
import { ConsolidationResult, ProjectConfig } from "../lib/types";
import {
  convertQty,
  localizeMaterialName,
  sanitizeDemoProject,
} from "../lib/units";

interface TabInsumosBIMProps {
  proyecto: ProjectConfig;
  data: ConsolidationResult;
}

export default function TabInsumosBIM({ proyecto, data }: TabInsumosBIMProps) {
  const { lang, currency, docOpts, unitLabel, formatQty } = useAppPreferences();
  const isEn = lang === "en";
  const [modo, setModo] = useState<"demanda" | "ejecutado">("demanda");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfErr, setPdfErr] = useState<string | null>(null);
  const rawList =
    modo === "demanda" ? data.insumos_demanda : data.insumos_ejecutado;

  const grouped = useMemo(() => {
    const map = new Map<string, { Insumo: string; Unidad: string; Total: number }>();
    for (const r of rawList) {
      const key = `${r.Insumo}||${r.Unidad}`;
      const prev = map.get(key) || { Insumo: r.Insumo, Unidad: r.Unidad, Total: 0 };
      prev.Total += Number(r.Total_Teorico || 0);
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.Total - a.Total);
  }, [rawList]);

  const handleExportPdf = async () => {
    if (grouped.length === 0) return;
    setExportingPdf(true);
    setPdfErr(null);
    try {
      const effectiveDemo = proyecto.id === "demo_showcase";
      const cleanProj = sanitizeDemoProject(proyecto, effectiveDemo, lang);
      const insumosPayload = grouped.map((g) => {
        const dispQty = convertQty(g.Total, g.Unidad, lang);
        const uLow = g.Unidad.toLowerCase();
        const isDiscrete =
          uLow.includes("lámina") ||
          uLow.includes("lamina") ||
          uLow.includes("rollo") ||
          uLow.includes("saco") ||
          uLow.includes("bulto") ||
          uLow.includes("cuñete") ||
          uLow.includes("gal") ||
          uLow === "und";
        const buyQty = isDiscrete ? Math.ceil(dispQty) : Number(dispQty.toFixed(2));
        return {
          categoria: isEn ? "CONSOLIDATED PROJECT TAKEOFF" : "CONSOLIDADO GENERAL DE OBRA",
          insumo: localizeMaterialName(g.Insumo, lang),
          unidad: unitLabel(g.Unidad),
          cantidad: Number(dispQty.toFixed(2)),
          cantidad_compra: buyQty,
          precio_unitario: 0,
          subtotal: 0,
        };
      });
      const scopeLabel =
        modo === "demanda"
          ? isEn
            ? "Total Project Demand (Full Scope)"
            : "Demanda Total de Obra (Alcance Completo)"
          : isEn
          ? "Theoretical Executed Consumption"
          : "Consumo Teórico Ejecutado a la Fecha";

      await downloadPythonBinary(
        {
          action: "presupuesto_insumos_pdf",
          insumos: insumosPayload,
          actividades: [],
          proyecto_actual: cleanProj,
          cfg: {
            zonas_resumen: scopeLabel,
          },
          doc_opts: {
            ...docOpts,
            is_demo: effectiveDemo,
          },
        },
        isEn
          ? `Material_Takeoff_${proyecto.id}_${modo}_${currency}.pdf`
          : `Presupuesto_Insumos_${proyecto.id}_${modo}_${currency}.pdf`
      );
    } catch (err) {
      setPdfErr(String(err));
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bento-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-xl bg-[#0A0A0A] text-emerald-400 border border-white/10 shrink-0">
            <Boxes className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-zinc-950">
              {isEn
                ? "Parametric BIM Material Takeoff & Procurement Schedule"
                : "Explosión Paramétrica de Insumos BIM & Compras (Take-Off)"}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {isEn
                ? "Automated procurement calculation for cement, sand, rebar, porcelain tile, finishes, and CMU blocks (Imperial US units)."
                : "Dosificación automática de cemento, arena, acero, porcelanato, pintura y bloques desde los metrados del proyecto."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 text-xs font-semibold gap-1">
            <button
              type="button"
              onClick={() => setModo("demanda")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                modo === "demanda"
                  ? "bg-[#0A0A0A] text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{isEn ? "Total Project Demand" : "Demanda Total de Obra"}</span>
            </button>
            <button
              type="button"
              onClick={() => setModo("ejecutado")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                modo === "ejecutado"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              <span>{isEn ? "Executed Consumption" : "Consumo Teórico Ejecutado"}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={grouped.length === 0 || exportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 transition"
          >
            {exportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>
              {exportingPdf
                ? isEn
                  ? "Generating PDF..."
                  : "Generando PDF..."
                : isEn
                ? "Export Formal PDF"
                : "Exportar PDF Formal"}
            </span>
          </button>
        </div>
      </div>

      {pdfErr && (
        <div className="rounded-xl px-4 py-2.5 text-xs font-bold bg-red-50 border border-red-200 text-red-700">
          {pdfErr}
        </div>
      )}

      {proyecto.id === "proto_residencial" && (
        <div className="steel-subcard rounded-2xl p-4 text-xs text-slate-900 flex items-start gap-2.5">
          <Building2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
          <div>
            <div className="font-extrabold text-sm mb-1">
              {isEn
                ? "Autodesk Revit 2027 BIM Sync (Prototipo Residencial 1.1.rvt)"
                : "Sincronización BIM Revit 2027 (Prototipo Residencial 1.1.rvt)"}
            </div>
            <p className="text-slate-700">
              {isEn
                ? "When field logs carry the [BIM_TAKEOFF] tag from Revit or mobile capture, contracted masonry, flooring, plaster, and roofing quantities recalibrate automatically across material procurement."
                : "Cuando se cargan registros con etiqueta [BIM_TAKEOFF] desde la app de campo o Revit, las cantidades contratadas de Mampostería, Pisos, Pañete y Cubierta se recalibran automáticamente sobre toda la explosión de insumos."}
            </p>
          </div>
        </div>
      )}

      <div className="bento-card">
        {grouped.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            {isEn
              ? "No materials computed for the selected filter yet (pending executed quantities or standard APU recipes)."
              : "No hay insumos calculados para el filtro seleccionado (sin avance ejecutado aún o actividades sin dosificación estándar)."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#0A0A0A] text-white font-semibold">
                <tr>
                  <th className="p-2.5">
                    {isEn ? "Construction Material / Procurement SKU" : "Insumo / Material de Obra"}
                  </th>
                  <th className="p-2.5 text-center w-36">
                    {isEn ? "Purchase Unit" : "Unidad Compra"}
                  </th>
                  <th className="p-2.5 text-right w-44">
                    {isEn ? "Consolidated Qty" : "Cantidad Consolidada"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {grouped.map((g) => (
                  <tr key={`${g.Insumo}-${g.Unidad}`} className="hover:bg-zinc-50">
                    <td className="p-2.5 font-semibold text-zinc-900">
                      {localizeMaterialName(g.Insumo, lang)}
                    </td>
                    <td className="p-2.5 text-center tabular-nums text-zinc-500">
                      {unitLabel(g.Unidad)}
                    </td>
                    <td className="p-2.5 text-right tabular-nums font-bold text-zinc-950">
                      {formatQty(g.Total, g.Unidad)}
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
