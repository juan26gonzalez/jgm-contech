"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  DollarSign,
  Download,
  IdCard,
  Lock,
  Pencil,
  Plus,
  ReceiptText,
  Ruler,
  Save,
  Table2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { downloadPythonBinary, normalizarTexto } from "../lib/calcClient";
import { useAppPreferences } from "../lib/i18n";
import { DEFAULT_HONORARIOS } from "../lib/projects";
import {
  BudgetItem,
  ConsolidationResult,
  HonorariosConfig,
  LiquidationParams,
  ProjectConfig,
} from "../lib/types";
import {
  buildExportConsolidatedRows,
  localizeActivity,
  localizeChapter,
  localizeStatus,
  sanitizeDemoProject,
} from "../lib/units";

const CONTRACTOR_SIGNATURE_STORAGE_KEY = "jgm_contech_contractor_signature_b64_v1";
const BILLING_PROFILE_STORAGE_KEY = "jgm_contech_billing_profile_v1";

interface BillingProfile {
  numero_cuenta: string;
  banco: string;
  llave_cuenta: string;
  telefono: string;
  incluir_nota_iva: boolean;
}

const DEFAULT_BILLING_PROFILE: BillingProfile = {
  numero_cuenta: "CC-001-2026",
  banco: "Nu Colombia — Transferencia Inmediata Bre-B",
  llave_cuenta: "",
  telefono: "",
  incluir_nota_iva: true,
};

interface TabPresupuestoAPUProps {
  proyecto: ProjectConfig;
  data: ConsolidationResult;
  params: LiquidationParams;
  onUpdateProyecto: (updated: ProjectConfig) => void;
  isDemo?: boolean;
}

function StatusDot({ estado, lang }: { estado: string; lang: "es" | "en" }) {
  const clean = estado.replace(/^[^A-Za-z0-9]+/, "").trim();
  const isDone = /completado|completed/i.test(clean);
  const isOver = /mayor|overrun/i.test(clean);
  const isNone = /sin iniciar|not started/i.test(clean);
  const dotCls = isDone
    ? "bg-emerald-500"
    : isOver
    ? "bg-rose-500"
    : isNone
    ? "bg-slate-400"
    : "bg-emerald-500";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">
      <span className={`w-2 h-2 rounded-full ${dotCls}`} />
      <span>{localizeStatus(clean, lang)}</span>
    </span>
  );
}

export default function TabPresupuestoAPU({
  proyecto,
  data,
  params,
  onUpdateProyecto,
  isDemo = false,
}: TabPresupuestoAPUProps) {
  const {
    lang,
    currency,
    rates,
    docOpts,
    formatMoney,
    formatUnitMoney,
    formatQty,
    unitLabel,
  } = useAppPreferences();
  const isEn = lang === "en";
  const effectiveDemo = isDemo || proyecto.id === "demo_showcase";

  const [hon, setHon] = useState<HonorariosConfig>(
    proyecto.honorarios_consultoria || DEFAULT_HONORARIOS
  );
  const [showEditItems, setShowEditItems] = useState(false);
  const [showEditSigners, setShowEditSigners] = useState(false);
  const [draftItems, setDraftItems] = useState<BudgetItem[]>(proyecto.ppto_base);
  const [measureCalc, setMeasureCalc] = useState({
    targetIdx: 0,
    largo: "",
    ancho: "",
    espesor: "",
    veces: "1",
    desperdicioPct: "0",
  });
  const [draftSigners, setDraftSigners] = useState({
    nombre: proyecto.nombre,
    contratante: proyecto.contratante,
    cedula_cliente: proyecto.cedula_cliente || "",
    ubicacion: proyecto.ubicacion,
    contratista: effectiveDemo ? "JGM ConTech Engineering Team" : proyecto.contratista,
    cedula_contratista: effectiveDemo ? "" : proyecto.cedula_contratista || "",
    cargo_contratista:
      proyecto.cargo_contratista ||
      (isEn ? "Lead Project Engineer" : "Ingeniero Residente de Obra"),
  });

  const [filterCap, setFilterCap] = useState<string>("ALL");
  const [filterEstado, setFilterEstado] = useState<string>("ALL");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingCobro, setDownloadingCobro] = useState(false);
  const [showCobroConfig, setShowCobroConfig] = useState(false);
  const [pdfStatus, setPdfStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [contractorSigB64, setContractorSigB64] = useState<string>("");
  const [billing, setBilling] = useState<BillingProfile>(DEFAULT_BILLING_PROFILE);
  const [cobroConceptoTitulo, setCobroConceptoTitulo] = useState<string>(
    "Elaboración de Presupuesto Base y Cómputos Métricos de Materiales"
  );
  const [cobroConceptoDetalle, setCobroConceptoDetalle] = useState<string>("");

  React.useEffect(() => {
    if (typeof window === "undefined" || effectiveDemo) return;
    try {
      const saved = window.localStorage.getItem(CONTRACTOR_SIGNATURE_STORAGE_KEY) || "";
      setContractorSigB64(saved);
      const rawBill = window.localStorage.getItem(BILLING_PROFILE_STORAGE_KEY);
      if (rawBill) {
        setBilling({ ...DEFAULT_BILLING_PROFILE, ...JSON.parse(rawBill) });
      }
    } catch {
      // ignore
    }
  }, [effectiveDemo]);

  const updateBilling = (next: BillingProfile) => {
    setBilling(next);
    if (typeof window !== "undefined" && !effectiveDemo) {
      try {
        window.localStorage.setItem(BILLING_PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const handleUploadSignatureFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setContractorSigB64(dataUrl);
      try {
        window.localStorage.setItem(CONTRACTOR_SIGNATURE_STORAGE_KEY, dataUrl);
      } catch {
        // ignore quota error
      }
    };
    reader.readAsDataURL(file);
  };

  React.useEffect(() => {
    setHon(proyecto.honorarios_consultoria || DEFAULT_HONORARIOS);
    setDraftItems(proyecto.ppto_base);
    setDraftSigners({
      nombre: proyecto.nombre,
      contratante: proyecto.contratante,
      cedula_cliente: proyecto.cedula_cliente || "",
      ubicacion: proyecto.ubicacion,
      contratista: effectiveDemo ? "JGM ConTech Engineering Team" : proyecto.contratista,
      cedula_contratista: effectiveDemo ? "" : proyecto.cedula_contratista || "",
      cargo_contratista:
        proyecto.cargo_contratista ||
        (isEn ? "Lead Project Engineer" : "Ingeniero Residente de Obra"),
    });
    setFilterCap("ALL");
    setFilterEstado("ALL");
    setShowEditItems(false);
    setCobroConceptoDetalle(
      isEn
        ? `Project: ${proyecto.nombre} (${proyecto.ubicacion}). ${proyecto.modelo_bim || "Includes quantity takeoff, unit rates (APU), and official technical PDF."}`
        : `Proyecto: ${proyecto.nombre} (${proyecto.ubicacion}). ${proyecto.modelo_bim || "Incluye cálculo de áreas y volúmenes de obra, dosificación de materiales y documento técnico PDF."}`
    );
  }, [proyecto.id, proyecto.ppto_base, proyecto.honorarios_consultoria, proyecto.ubicacion, proyecto.cargo_contratista, effectiveDemo, isEn]);

  const totalDirecto = data.totals.total_ppto_contratado;
  const valHonBruto =
    hon.modo_calculo === "porcentaje"
      ? totalDirecto * (hon.porcentaje / 100)
      : hon.valor_fijo;
  const descPctHon = Math.max(0, Math.min(100, Number(hon.descuento_pct) || 0));
  const valDescHon = valHonBruto * (descPctHon / 100);
  const valHon = Math.max(0, valHonBruto - valDescHon);
  const ivaHon = hon.incluir_iva_hon ? valHon * 0.19 : 0;
  const totalHon = valHon + ivaHon;

  const capitulos = useMemo(
    () => ["ALL", ...Array.from(new Set(data.df_5d.map((r) => r.Capitulo)))],
    [data.df_5d]
  );
  const estados = useMemo(
    () => ["ALL", ...Array.from(new Set(data.df_5d.map((r) => r.Estado)))],
    [data.df_5d]
  );

  const filteredRows = useMemo(
    () =>
      data.df_5d.filter(
        (r) =>
          (filterCap === "ALL" || r.Capitulo === filterCap) &&
          (filterEstado === "ALL" || r.Estado === filterEstado)
      ),
    [data.df_5d, filterCap, filterEstado]
  );

  const handleSaveHon = (nextHon: HonorariosConfig) => {
    setHon(nextHon);
    onUpdateProyecto({ ...proyecto, honorarios_consultoria: nextHon });
  };

  const handleSaveItems = () => {
    const cleaned = draftItems
      .filter((r) => r.Actividad.trim().length > 0)
      .map((r) => ({
        ...r,
        Cantidad_Contratada: Number(r.Cantidad_Contratada) || 0,
        Precio_Unitario: Number(r.Precio_Unitario) || 0,
        match_keys:
          r.match_keys && r.match_keys.length > 0
            ? r.match_keys
            : normalizarTexto(r.Actividad)
                .split(/\s+/)
                .filter((w) => w.length > 3),
      }));
    onUpdateProyecto({ ...proyecto, ppto_base: cleaned });
    setShowEditItems(false);
  };

  const handleSaveSigners = () => {
    onUpdateProyecto({
      ...proyecto,
      ...draftSigners,
      nombre: draftSigners.nombre.trim() || proyecto.nombre,
      cedula_contratista: effectiveDemo ? "" : draftSigners.cedula_contratista,
    });
    setShowEditSigners(false);
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    setPdfStatus(null);
    try {
      const exportRows = buildExportConsolidatedRows(
        data.df_5d,
        lang,
        currency,
        rates
      );
      const cleanProj = sanitizeDemoProject(proyecto, effectiveDemo, lang);
      const filename = isEn
        ? `Construction_Budget_${proyecto.id}_${currency}.pdf`
        : `Presupuesto_${proyecto.id}_${currency}.pdf`;

      await downloadPythonBinary(
        {
          action: "presupuesto_pdf",
          df_5d: exportRows,
          params_liquidacion: params,
          proyecto_actual: cleanProj,
          cfg_honorarios: hon,
          doc_opts: {
            ...docOpts,
            is_demo: effectiveDemo,
            ...(effectiveDemo || !contractorSigB64 ? {} : { firma_contratista_b64: contractorSigB64 }),
          },
        },
        filename
      );
      setPdfStatus({
        type: "ok",
        text: isEn
          ? `PDF schedule exported cleanly (${currency} • Imperial units).`
          : `PDF generado y descargado correctamente (${currency} • Métrico).`,
      });
    } catch (err) {
      setPdfStatus({
        type: "err",
        text: isEn
          ? `Error generating PDF: ${String(err)}`
          : `Error generando PDF: ${String(err)}`,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadCuentaCobro = async () => {
    setDownloadingCobro(true);
    setPdfStatus(null);
    try {
      const cleanProj = sanitizeDemoProject(proyecto, effectiveDemo, lang);
      const valorBase = hon.incluir ? valHonBruto : totalDirecto;
      const descPct = hon.incluir ? descPctHon : 0;
      const valorNeto = hon.incluir ? totalHon : totalDirecto;
      const filename = isEn
        ? `Payment_Request_${billing.numero_cuenta}_${proyecto.id}_${currency}.pdf`
        : `Cuenta_de_Cobro_${billing.numero_cuenta}_${proyecto.id}_${currency}.pdf`;

      await downloadPythonBinary(
        {
          action: "cuenta_cobro_pdf",
          proyecto_actual: cleanProj,
          cfg_cobro: {
            numero_cuenta: billing.numero_cuenta || "CC-001-2026",
            banco: effectiveDemo
              ? "Demo Bank — Instant Wire Transfer"
              : billing.banco || DEFAULT_BILLING_PROFILE.banco,
            llave_cuenta: effectiveDemo
              ? "@JGM-DEMO-PAY"
              : billing.llave_cuenta || "Por definir",
            telefono: effectiveDemo ? "Demo Line" : billing.telefono,
            incluir_nota_iva: billing.incluir_nota_iva,
            valor_base: valorBase,
            descuento_pct: descPct,
            valor_neto: valorNeto,
            modalidad:
              hon.incluir && hon.modo_calculo === "fijo"
                ? isEn
                  ? "Fixed Fee"
                  : "Tarifa Fija"
                : hon.incluir
                ? `${hon.porcentaje}%`
                : isEn
                ? "Direct Cost"
                : "Costo Directo",
            concepto_titulo: cobroConceptoTitulo,
            concepto_detalle: cobroConceptoDetalle,
          },
          doc_opts: {
            ...docOpts,
            is_demo: effectiveDemo,
            ...(effectiveDemo || !contractorSigB64 ? {} : { firma_contratista_b64: contractorSigB64 }),
          },
        },
        filename
      );
      setPdfStatus({
        type: "ok",
        text: isEn
          ? `Payment Request PDF (${billing.numero_cuenta}) generated cleanly.`
          : `Cuenta de Cobro PDF (${billing.numero_cuenta}) generada y descargada correctamente.`,
      });
    } catch (err) {
      setPdfStatus({
        type: "err",
        text: isEn
          ? `Error generating Payment Request PDF: ${String(err)}`
          : `Error generando Cuenta de Cobro PDF: ${String(err)}`,
      });
    } finally {
      setDownloadingCobro(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar Header */}
      <div className="bento-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-xl bg-[#0A0A0A] text-emerald-400 border border-white/10 shrink-0">
            <DollarSign className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-zinc-950">
              {isEn
                ? "5D Economic Control, Unit Rates (APU) & PDF Estimate Export"
                : "Control Económico 5D, APU y Emisión de Presupuesto PDF"}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {isEn
                ? `Edit quantities and unit rates live, configure consulting fees, and export official contractual BOQ PDFs (${currency} • Imperial).`
                : `Edita cantidades y precios unitarios en vivo, configura honorarios de consultoría y genera el documento contractual en PDF (${currency}).`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEditItems((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 text-zinc-500" />
            <span>
              {showEditItems
                ? isEn
                  ? "Close APU Editor"
                  : "Cerrar Editor APU"
                : isEn
                ? "Edit WBS / Unit Rates"
                : "Editar Capítulos / APU"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowEditSigners((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 transition-colors"
          >
            <IdCard className="w-3.5 h-3.5 text-zinc-500" />
            <span>{isEn ? "Signers & Project Info" : "Firmantes & Cédulas"}</span>
          </button>
          {!effectiveDemo && (
            <label
              className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                contractorSigB64
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
              }`}
              title={
                contractorSigB64
                  ? isEn
                    ? "Signature loaded locally in this browser (click to replace)"
                    : "Firma PNG guardada en este navegador (clic para cambiar)"
                  : isEn
                  ? "Load your PNG signature to stamp PDFs automatically"
                  : "Carga tu firma PNG una sola vez para estamparla en Presupuesto y Cuenta de Cobro"
              }
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {contractorSigB64
                  ? isEn
                    ? "Signature Ready ✓"
                    : "Firma Lista ✓"
                  : isEn
                  ? "Load Signature PNG"
                  : "Cargar Firma PNG"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadSignatureFile(f);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => setShowCobroConfig((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              showCobroConfig
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-700"
            }`}
          >
            <ReceiptText className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isEn ? "Payment Request PDF" : "Cuenta de Cobro PDF"}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold steel-btn-primary disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {downloadingPdf
                ? isEn
                  ? "Generating PDF..."
                  : "Generando PDF..."
                : isEn
                ? `Download Budget PDF (${currency})`
                : `Descargar Presupuesto PDF (${currency})`}
            </span>
          </button>
        </div>
      </div>

      {/* Cuenta de Cobro Minimalista (Obsidian + Emerald + Nu/Bre-B) */}
      {showCobroConfig && (
        <div className="bento-card border border-emerald-500/40 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-zinc-950">
              <ReceiptText className="w-4 h-4 text-emerald-600" />
              <span>
                {isEn
                  ? "Minimalist Payment Request PDF (Obsidian + Emerald • Bank / Bre-B)"
                  : "Emisión de Cuenta de Cobro PDF (Obsidian + Emerald • Nu / Bre-B)"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0A] text-emerald-400 tabular-nums font-bold text-[11px]">
                {isEn ? "Net Due:" : "Neto a Cobrar:"}{" "}
                {formatMoney(hon.incluir ? totalHon : totalDirecto)}
              </span>
              <button
                type="button"
                onClick={handleDownloadCuentaCobro}
                disabled={downloadingCobro}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold steel-btn-primary disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {downloadingCobro
                    ? isEn
                      ? "Generating..."
                      : "Generando..."
                    : isEn
                    ? "Download Payment Request PDF"
                    : "Descargar Cuenta de Cobro PDF"}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Request No." : "N.° Cuenta de Cobro"}
              </label>
              <input
                value={billing.numero_cuenta}
                onChange={(e) =>
                  updateBilling({ ...billing, numero_cuenta: e.target.value })
                }
                placeholder="CC-001-2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Bank / Payment Rail" : "Banco / Medio de Pago"}
              </label>
              <input
                value={effectiveDemo ? "Demo Bank — Instant Wire" : billing.banco}
                disabled={effectiveDemo}
                onChange={(e) =>
                  updateBilling({ ...billing, banco: e.target.value })
                }
                placeholder="Nu Colombia — Transferencia Inmediata Bre-B"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Payment Key / Account" : "Llave Bre-B / Cuenta (se guarda local)"}
              </label>
              <input
                value={effectiveDemo ? "@JGM-DEMO-PAY" : billing.llave_cuenta}
                disabled={effectiveDemo}
                onChange={(e) =>
                  updateBilling({ ...billing, llave_cuenta: e.target.value })
                }
                placeholder="@TuLlaveBreB"
                className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 bg-white tabular-nums font-semibold text-emerald-700 disabled:bg-zinc-100"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "WhatsApp / Contact Phone" : "Celular / WhatsApp (comprobantes)"}
              </label>
              <input
                value={effectiveDemo ? "Demo Line" : billing.telefono}
                disabled={effectiveDemo}
                onChange={(e) =>
                  updateBilling({ ...billing, telefono: e.target.value })
                }
                placeholder="301 000 0000"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-mono disabled:bg-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Service Title" : "Título del Concepto"}
              </label>
              <input
                value={cobroConceptoTitulo}
                onChange={(e) => setCobroConceptoTitulo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-semibold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Service Scope Details" : "Detalle del Servicio / Alcance"}
              </label>
              <input
                value={cobroConceptoDetalle}
                onChange={(e) => setCobroConceptoDetalle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200">
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={billing.incluir_nota_iva}
                onChange={(e) =>
                  updateBilling({ ...billing, incluir_nota_iva: e.target.checked })
                }
                className="accent-emerald-700"
              />
              <span>
                {isEn
                  ? "Include Simplified Tax Note (Non-VAT Individual)"
                  : "Incluir Nota Tributaria (Persona Natural No Responsable de IVA — Art. 437 Par. 3 ET)"}
              </span>
            </label>
            <span className="text-[11px] text-slate-500">
              {isEn
                ? "Bank key & signature stay stored privately in your browser (never in Demo)."
                : "Tu llave bancaria y firma PNG se guardan solo en tu navegador (nunca en modo Demo)."}
            </span>
          </div>
        </div>
      )}

      {pdfStatus && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold border ${
            pdfStatus.type === "err"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {pdfStatus.type === "err" ? (
            <XCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{pdfStatus.text}</span>
        </div>
      )}

      {/* Inline Editor: Firmantes */}
      {showEditSigners && (
        <div className="bento-card border-2 border-slate-400/70 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-extrabold text-slate-900">
              <IdCard className="w-4 h-4 text-emerald-700" />
              <span>
                {isEn
                  ? "Contractual Signatories & Document Header"
                  : "Identificación Contractual y Firmantes del Documento"}
              </span>
            </div>
            {effectiveDemo && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                <Lock className="w-3 h-3" />
                {isEn
                  ? "Private ID & signature disabled in Demo"
                  : "Firma e ID privados protegidos en Demo"}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Project Title" : "Nombre Oficial del Proyecto"}
              </label>
              <input
                value={draftSigners.nombre}
                onChange={(e) =>
                  setDraftSigners({ ...draftSigners, nombre: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Client / Owner" : "Cliente / Contratante"}
              </label>
              <input
                value={draftSigners.contratante}
                onChange={(e) =>
                  setDraftSigners({ ...draftSigners, contratante: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Client Tax ID / Reg." : "C.C. / NIT Cliente"}
              </label>
              <input
                value={draftSigners.cedula_cliente}
                onChange={(e) =>
                  setDraftSigners({ ...draftSigners, cedula_cliente: e.target.value })
                }
                placeholder={isEn ? "e.g., EIN / Tax ID" : "Ej: NIT / Identificación"}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Project Location" : "Ubicación Exacta"}
              </label>
              <input
                value={draftSigners.ubicacion}
                onChange={(e) =>
                  setDraftSigners({ ...draftSigners, ubicacion: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Engineer / Contractor" : "Ingeniero / Contratista"}
              </label>
              <input
                value={draftSigners.contratista}
                onChange={(e) =>
                  setDraftSigners({ ...draftSigners, contratista: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Professional License / ID" : "Cédula y Matrícula Profesional"}
              </label>
              <input
                value={effectiveDemo ? "" : draftSigners.cedula_contratista}
                disabled={effectiveDemo}
                placeholder={
                  effectiveDemo
                    ? isEn
                      ? "Hidden in public Demo"
                      : "Protegido en modo Demo"
                    : ""
                }
                onChange={(e) =>
                  setDraftSigners({
                    ...draftSigners,
                    cedula_contratista: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isEn ? "Title / Role" : "Cargo / Título"}
              </label>
              <input
                value={draftSigners.cargo_contratista}
                onChange={(e) =>
                  setDraftSigners({
                    ...draftSigners,
                    cargo_contratista: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              />
            </div>

            {!effectiveDemo && (
              <div className="sm:col-span-2 lg:col-span-3 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {contractorSigB64 ? (
                    <img
                      src={contractorSigB64}
                      alt="Firma Dirección Técnica"
                      className="h-10 max-w-[160px] object-contain rounded border border-slate-200 bg-white px-2 py-0.5"
                    />
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      {isEn
                        ? "No private signature loaded in this browser yet."
                        : "Sin firma PNG cargada en este navegador (se guarda solo localmente)."}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-[11px]">
                    {contractorSigB64
                      ? isEn
                        ? "Change Signature PNG"
                        : "Cambiar Firma PNG"
                      : isEn
                      ? "Upload Signature PNG"
                      : "Cargar Firma PNG"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadSignatureFile(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {contractorSigB64 && (
                    <button
                      type="button"
                      onClick={() => {
                        setContractorSigB64("");
                        try {
                          window.localStorage.removeItem(CONTRACTOR_SIGNATURE_STORAGE_KEY);
                        } catch {
                          // ignore
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-[11px]"
                    >
                      {isEn ? "Remove" : "Quitar"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEditSigners(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
            >
              {isEn ? "Cancel" : "Cancelar"}
            </button>
            <button
              type="button"
              onClick={handleSaveSigners}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg steel-btn-primary font-bold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isEn ? "Save Signatories" : "Guardar Identificación"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Inline Editor: Items APU */}
      {showEditItems && (
        <div className="bento-card border-2 border-emerald-200 bg-emerald-50/20 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900">
              <Pencil className="w-4 h-4 text-emerald-700" />
              <span>
                {isEn
                  ? "Direct BOQ Editor — Metric Base Storage (Auto-converts to Imperial & Live FX)"
                  : "Editor Directo de Actividades, Cantidades y Precios Unitarios (Base COP / SI)"}
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                setDraftItems((prev) => [
                  ...prev,
                  {
                    Item: `${prev.length + 1}.1`,
                    Capitulo: prev[prev.length - 1]?.Capitulo || "1. GENERAL",
                    Actividad: isEn ? "New work item" : "Nueva actividad",
                    Unidad: "m²",
                    Cantidad_Contratada: 1,
                    Precio_Unitario: 0,
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? "Add Line Item" : "Agregar Ítem"}</span>
            </button>
          </div>

          {/* Quick Field Measurement Calculator (L x W x H x Repeats + Waste %) */}
          {(() => {
            const l = parseFloat(measureCalc.largo) || 0;
            const a = parseFloat(measureCalc.ancho) || 0;
            const h = parseFloat(measureCalc.espesor) || 0;
            const veces = parseFloat(measureCalc.veces) || 1;
            const desp = parseFloat(measureCalc.desperdicioPct) || 0;
            let rawQty = 0;
            let autoUnit = "ml";
            if (l > 0 && a > 0 && h > 0) {
              rawQty = l * a * h * veces;
              autoUnit = "m³";
            } else if (l > 0 && a > 0) {
              rawQty = l * a * veces;
              autoUnit = "m²";
            } else if (l > 0) {
              rawQty = l * veces;
              autoUnit = "ml";
            }
            const calcQty = Math.round(rawQty * (1 + desp / 100) * 100) / 100;
            const safeIdx = Math.min(measureCalc.targetIdx, Math.max(0, draftItems.length - 1));

            const applyToRow = (mode: "replace" | "add") => {
              if (calcQty <= 0 || draftItems.length === 0) return;
              setDraftItems((prev) =>
                prev.map((row, idx) =>
                  idx === safeIdx
                    ? {
                        ...row,
                        Unidad: row.Unidad || autoUnit,
                        Cantidad_Contratada:
                          mode === "add"
                            ? Math.round(((Number(row.Cantidad_Contratada) || 0) + calcQty) * 100) /
                              100
                            : calcQty,
                      }
                    : row
                )
              );
            };

            return (
              <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-800">
                    <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {isEn
                        ? "Quick Measurement Calculator (L × W × H)"
                        : "Calculadora Rápida de Medidas (Largo × Ancho/Alto × Espesor)"}
                    </span>
                  </span>
                  <span className="font-mono font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                    = {calcQty.toFixed(2)} {autoUnit}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end">
                  <div className="col-span-2 sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                      {isEn ? "Target Row" : "Ítem destino"}
                    </label>
                    <select
                      value={safeIdx}
                      onChange={(e) =>
                        setMeasureCalc((m) => ({ ...m, targetIdx: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 bg-slate-50 text-[11px] font-semibold"
                    >
                      {draftItems.map((it, i) => (
                        <option key={i} value={i}>
                          {it.Item} — {it.Actividad.slice(0, 34)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                      {isEn ? "Length (m)" : "Largo (m)"}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Ej. 4.50"
                      value={measureCalc.largo}
                      onChange={(e) => setMeasureCalc((m) => ({ ...m, largo: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                      {isEn ? "Width/H (m)" : "Ancho/Alto"}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Ej. 3.20"
                      value={measureCalc.ancho}
                      onChange={(e) => setMeasureCalc((m) => ({ ...m, ancho: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                      {isEn ? "Thick (m)" : "Esp./Prof."}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Opcional"
                      value={measureCalc.espesor}
                      onChange={(e) => setMeasureCalc((m) => ({ ...m, espesor: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        {isEn ? "Qty" : "Veces"}
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        value={measureCalc.veces}
                        onChange={(e) => setMeasureCalc((m) => ({ ...m, veces: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-1.5 py-1 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                        % Desp
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        value={measureCalc.desperdicioPct}
                        onChange={(e) =>
                          setMeasureCalc((m) => ({ ...m, desperdicioPct: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-1.5 py-1 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={calcQty <= 0 || draftItems.length === 0}
                    onClick={() => applyToRow("replace")}
                    className="px-2.5 py-1 rounded-lg bg-[#0A0A0A] hover:bg-emerald-600 text-white font-semibold text-[11px] disabled:opacity-40"
                  >
                    {isEn ? "Set Row Qty" : "Asignar al Ítem"}
                  </button>
                  <button
                    type="button"
                    disabled={calcQty <= 0 || draftItems.length === 0}
                    onClick={() => applyToRow("add")}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-[11px] disabled:opacity-40"
                  >
                    {isEn ? "+ Add to Row" : "+ Sumar al Ítem"}
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl bg-white">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-100 sticky top-0 font-bold text-slate-700">
                <tr>
                  <th className="p-2 w-16">{isEn ? "Item" : "Ítem"}</th>
                  <th className="p-2 w-40">{isEn ? "Chapter" : "Capítulo"}</th>
                  <th className="p-2">{isEn ? "Activity" : "Actividad Constructiva"}</th>
                  <th className="p-2 w-16">{isEn ? "Unit" : "Und"}</th>
                  <th className="p-2 w-24 text-right">{isEn ? "Qty (SI)" : "Cant."}</th>
                  <th className="p-2 w-28 text-right">{isEn ? "Rate (COP)" : "P. Unit ($)"}</th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draftItems.map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-1.5">
                      <input
                        value={row.Item}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) => (i === idx ? { ...x, Item: e.target.value } : x))
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.Capitulo}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) => (i === idx ? { ...x, Capitulo: e.target.value } : x))
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.Actividad}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) => (i === idx ? { ...x, Actividad: e.target.value } : x))
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.Unidad}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) => (i === idx ? { ...x, Unidad: e.target.value } : x))
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1 text-center"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="0.01"
                        value={row.Cantidad_Contratada}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) =>
                              i === idx ? { ...x, Cantidad_Contratada: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1 text-right font-mono"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        step="100"
                        value={row.Precio_Unitario}
                        onChange={(e) =>
                          setDraftItems((p) =>
                            p.map((x, i) =>
                              i === idx ? { ...x, Precio_Unitario: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-full border border-slate-200 rounded px-1.5 py-1 text-right font-mono"
                      />
                    </td>
                    <td className="p-1.5 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftItems((p) => p.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 hover:text-red-700 font-bold p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEditItems(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
            >
              {isEn ? "Discard" : "Descartar"}
            </button>
            <button
              type="button"
              onClick={handleSaveItems}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isEn ? "Apply Changes" : "Aplicar Cambios al Proyecto"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Honorarios por Consultoría Técnica */}
      <div className="bento-card border-l-2 border-l-emerald-500 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Briefcase className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                {isEn
                  ? "Technical Consulting Honorarium (BOQ & APU)"
                  : "Honorarios por Consultoría Técnica (Presupuesto y APU)"}
              </h3>
              <p className="text-xs text-zinc-500">
                {isEn
                  ? "Bill the cost-engineering study if third-party executes work, or rebate 100% upon construction contract award."
                  : "Cobra el estudio de costos si el cliente ejecuta con un tercero, o bonifícalo al 100% si te adjudica la obra."}
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-800">
            <input
              type="checkbox"
              checked={hon.incluir}
              onChange={(e) => handleSaveHon({ ...hon, incluir: e.target.checked })}
              className="accent-emerald-600 w-4 h-4"
            />
            <span>
              {isEn
                ? "Include Consulting Fee Block in PDF"
                : "Incluir Bloque de Honorarios en el PDF"}
            </span>
          </label>
        </div>

        {hon.incluir && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 text-xs">
            <div className="space-y-2">
              <label className="block font-bold text-slate-700">
                {isEn ? "Commercial Scenario in PDF" : "Escenario Comercial en PDF"}
              </label>
              <select
                value={hon.escenario}
                onChange={(e) =>
                  handleSaveHon({
                    ...hon,
                    escenario: e.target.value as "anexo_aiu" | "solo_consultoria",
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white font-semibold"
              >
                <option value="anexo_aiu">
                  {isEn
                    ? "1. Hybrid Proposal (AIU Execution + Consulting Fee Fallback)"
                    : "1. Propuesta Mixta (Ejecución con AIU + Honorarios si no adjudica)"}
                </option>
                <option value="solo_consultoria">
                  {isEn
                    ? "2. Consulting Only (Market Reference Estimate + Fee)"
                    : "2. Solo Consultoría APU (Presupuesto de referencia + Honorarios)"}
                </option>
              </select>

              <label className="block font-bold text-slate-700 pt-1">
                {isEn ? "Fee Calculation Mode" : "Modalidad de Tarifa"}
              </label>
              <select
                value={hon.modo_calculo}
                onChange={(e) =>
                  handleSaveHon({
                    ...hon,
                    modo_calculo: e.target.value as "fijo" | "porcentaje",
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white font-semibold"
              >
                <option value="fijo">
                  {isEn ? "Fixed Base Fee (COP equiv.)" : "Tarifa Fija en COP"}
                </option>
                <option value="porcentaje">
                  {isEn
                    ? "Percentage (%) of Direct Cost"
                    : "Porcentaje (%) sobre Costo Directo"}
                </option>
              </select>
            </div>

            <div className="space-y-2">
              {hon.modo_calculo === "fijo" ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isEn
                      ? "Fixed Consulting Fee (Base COP)"
                      : "Valor Fijo Honorarios ($ COP)"}
                  </label>
                  <input
                    type="number"
                    step="50000"
                    value={hon.valor_fijo}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, valor_fijo: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-bold bg-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isEn
                      ? "Percentage of Direct Cost (%)"
                      : "Porcentaje sobre Costo Directo (%)"}
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={hon.porcentaje}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, porcentaje: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono font-bold bg-white"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isEn ? "Preferred Client Discount (%)" : "Descuento Comercial (%)"}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="5"
                  value={hon.descuento_pct ?? 0}
                  onChange={(e) =>
                    handleSaveHon({
                      ...hon,
                      descuento_pct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono font-bold bg-white"
                />
              </div>

              <div className="pt-1 space-y-1.5">
                <label className="flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(hon.ocultar_condicion_comercial)}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, ocultar_condicion_comercial: e.target.checked })
                    }
                    className="accent-slate-800"
                  />
                  {isEn
                    ? "Hide Commercial Condition / Liability note in PDF"
                    : "Ocultar texto de Condición Comercial en el PDF"}
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={hon.bonificable}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, bonificable: e.target.checked })
                    }
                    className="accent-slate-800"
                  />
                  {isEn
                    ? "100% Rebate if construction awarded"
                    : "Bonificable 100% si adjudica la obra"}
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={hon.incluir_iva_hon}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, incluir_iva_hon: e.target.checked })
                    }
                    className="accent-slate-800"
                  />
                  {isEn
                    ? "Add 19% VAT on consulting fee"
                    : "Sumar IVA (19%) sobre honorarios"}
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={hon.incluir_visita}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, incluir_visita: e.target.checked })
                    }
                    className="accent-slate-800"
                  />
                  {isEn
                    ? "Include optional site inspection visit rate"
                    : "Incluir tarifa opcional de visita técnica"}
                </label>
                {hon.incluir_visita && (
                  <input
                    type="number"
                    step="10000"
                    value={hon.valor_visita}
                    onChange={(e) =>
                      handleSaveHon({ ...hon, valor_visita: Number(e.target.value) })
                    }
                    placeholder={isEn ? "Per-visit rate (COP)" : "Tarifa por visita ($ COP)"}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono bg-white"
                  />
                )}
              </div>
            </div>

            <div className="steel-subcard rounded-xl p-4 flex flex-col justify-center space-y-2 tabular-nums">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {isEn ? "Consulting Settlement Preview" : "Vista Previa Liquidación Consultoría"}
              </div>
              <div className="flex justify-between">
                <span>{isEn ? "Reference Direct Cost:" : "Costo Directo Referencia:"}</span>
                <span className="font-semibold text-zinc-900">{formatMoney(totalDirecto)}</span>
              </div>
              <div className="flex justify-between">
                <span>{isEn ? "Base Consulting Fee:" : "Honorarios Tarifa Base:"}</span>
                <span className="font-semibold text-zinc-950">
                  {formatMoney(valHonBruto)}
                </span>
              </div>
              {descPctHon > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>
                    {isEn ? `(-) Discount (${descPctHon}%):` : `(-) Descuento (${descPctHon}%):`}
                  </span>
                  <span>-{formatMoney(valDescHon)}</span>
                </div>
              )}
              {hon.incluir_iva_hon && (
                <div className="flex justify-between">
                  <span>{isEn ? "19% VAT on Fee:" : "IVA 19% Consultoría:"}</span>
                  <span>{formatMoney(ivaHon)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-bold text-zinc-950">
                <span>{isEn ? "Total Payable:" : "Total a Cobrar:"}</span>
                <span className="text-emerald-700">{formatMoney(totalHon)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resumen de Sumatoria por Actividad / Capítulo */}
      {(() => {
        const grouped: Array<{
          capitulo: string;
          rows: typeof filteredRows;
          subtotalPpto: number;
          subtotalEjec: number;
        }> = [];
        const mapIdx = new Map<string, number>();
        for (const r of filteredRows) {
          const idx = mapIdx.get(r.Capitulo);
          if (idx === undefined) {
            mapIdx.set(r.Capitulo, grouped.length);
            grouped.push({
              capitulo: r.Capitulo,
              rows: [r],
              subtotalPpto: r.Presupuesto_Total || 0,
              subtotalEjec: r.Costo_Ejecutado || 0,
            });
          } else {
            grouped[idx].rows.push(r);
            grouped[idx].subtotalPpto += r.Presupuesto_Total || 0;
            grouped[idx].subtotalEjec += r.Costo_Ejecutado || 0;
          }
        }
        const filteredTotalPpto = grouped.reduce((acc, g) => acc + g.subtotalPpto, 0);
        const filteredTotalEjec = grouped.reduce((acc, g) => acc + g.subtotalEjec, 0);

        return (
          <div className="bento-card space-y-3.5">
            {/* Sumatoria ejecutiva por capítulo/actividad */}
            {grouped.length > 0 && (
              <div className="space-y-2 pb-3 border-b border-zinc-200/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                    {isEn ? "Subtotal by Activity / Chapter" : "Sumatoria por Actividad / Capítulo"}
                  </span>
                  <span className="text-xs tabular-nums font-bold text-zinc-950 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                    {isEn ? "Total:" : "Total General:"} {formatMoney(filteredTotalPpto)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {grouped.map((g) => {
                    const pct =
                      filteredTotalPpto > 0 ? (g.subtotalPpto / filteredTotalPpto) * 100 : 0;
                    return (
                      <div
                        key={g.capitulo}
                        className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-zinc-900 truncate">
                            {localizeChapter(g.capitulo, lang)}
                          </div>
                          <div className="text-[10px] text-zinc-500 tabular-nums">
                            {g.rows.length} {isEn ? "item(s)" : "ítem(s)"} · {pct.toFixed(1)}%
                          </div>
                        </div>
                        <div className="text-sm font-bold tabular-nums text-emerald-700 whitespace-nowrap">
                          {formatMoney(g.subtotalPpto)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-sm text-zinc-950">
                <Table2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {isEn
                    ? `Official 5D Budget Matrix (${filteredRows.length} items • Imperial / ${currency})`
                    : `Matriz Oficial de Presupuesto (${filteredRows.length} actividades • Métrico / ${currency})`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <select
                  value={filterCap}
                  onChange={(e) => setFilterCap(e.target.value)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 bg-zinc-50 font-semibold text-zinc-800"
                >
                  {capitulos.map((c) => (
                    <option key={c} value={c}>
                      {isEn ? "WBS: " : "Cap: "}
                      {c === "ALL" ? (isEn ? "ALL" : "TODOS") : localizeChapter(c, lang)}
                    </option>
                  ))}
                </select>
                <select
                  value={filterEstado}
                  onChange={(e) => setFilterEstado(e.target.value)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 bg-zinc-50 font-semibold text-zinc-800"
                >
                  {estados.map((s) => (
                    <option key={s} value={s}>
                      {isEn ? "Status: " : "Estado: "}
                      {s === "ALL" ? (isEn ? "ALL" : "TODOS") : localizeStatus(s, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[#0A0A0A] text-white font-semibold">
                  <tr>
                    <th className="py-2.5 px-2.5">{isEn ? "Item" : "Ítem"}</th>
                    <th className="py-2.5 px-2.5">{isEn ? "WBS Chapter" : "Capítulo"}</th>
                    <th className="py-2.5 px-2.5 min-w-[220px]">
                      {isEn ? "Work Activity Description" : "Actividad Constructiva"}
                    </th>
                    <th className="py-2.5 px-2 text-center">{isEn ? "Unit" : "Und"}</th>
                    <th className="py-2.5 px-2 text-right">{isEn ? "Contract Qty" : "Cant."}</th>
                    <th className="py-2.5 px-2 text-right">{isEn ? "Exec. Qty" : "Cant. Ejec."}</th>
                    <th className="py-2.5 px-2 text-right">{isEn ? "Unit Rate" : "P. Unitario"}</th>
                    <th className="py-2.5 px-2 text-right">{isEn ? "Budget Total" : "Total Ppto"}</th>
                    <th className="py-2.5 px-2 text-right">{isEn ? "Earned" : "Ejecutado"}</th>
                    <th className="py-2.5 px-2 text-right">% Av.</th>
                    <th className="py-2.5 px-2.5">{isEn ? "Status" : "Estado"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {grouped.map((g) => (
                    <React.Fragment key={g.capitulo}>
                      {g.rows.map((r) => (
                        <tr key={`${r.Item}-${r.Actividad}`} className="hover:bg-zinc-50">
                          <td className="py-2 px-2.5 tabular-nums font-semibold text-zinc-600">
                            {r.Item}
                          </td>
                          <td className="py-2 px-2.5 text-[11px] font-medium text-zinc-500">
                            {localizeChapter(r.Capitulo, lang)}
                          </td>
                          <td className="py-2 px-2.5 font-semibold text-zinc-900">
                            {localizeActivity(r.Actividad, lang)}
                          </td>
                          <td className="py-2 px-2 text-center tabular-nums text-zinc-500">
                            {unitLabel(r.Unidad)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-zinc-700">
                            {formatQty(r.Cantidad_Contratada, r.Unidad)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-zinc-950 font-semibold">
                            {formatQty(r.Cantidad_Ejecutada, r.Unidad)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-zinc-700 whitespace-nowrap">
                            {formatUnitMoney(r.Precio_Unitario, r.Unidad)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums font-semibold text-zinc-950 whitespace-nowrap">
                            {formatMoney(r.Presupuesto_Total)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums font-bold text-emerald-700 whitespace-nowrap">
                            {formatMoney(r.Costo_Ejecutado)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums font-semibold text-zinc-900">
                            {r["Avance_%"].toFixed(1)}%
                          </td>
                          <td className="py-2 px-2.5">
                            <StatusDot estado={r.Estado} lang={lang} />
                          </td>
                        </tr>
                      ))}
                      {/* Fila de Subtotal por Actividad / Capítulo */}
                      <tr className="bg-emerald-50/60 border-t border-b border-emerald-200/70 font-bold">
                        <td
                          colSpan={7}
                          className="py-2 px-3 text-right text-[11px] uppercase tracking-wide text-emerald-950"
                        >
                          {isEn ? "Subtotal" : "Subtotal"} {localizeChapter(g.capitulo, lang)}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums text-emerald-800 whitespace-nowrap">
                          {formatMoney(g.subtotalPpto)}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums text-emerald-700 whitespace-nowrap">
                          {formatMoney(g.subtotalEjec)}
                        </td>
                        <td colSpan={2} className="py-2 px-2.5 text-right text-[10.5px] tabular-nums text-zinc-500">
                          {filteredTotalPpto > 0
                            ? `${((g.subtotalPpto / filteredTotalPpto) * 100).toFixed(1)}%`
                            : "0.0%"}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
                {grouped.length > 0 && (
                  <tfoot>
                    <tr className="bg-[#0A0A0A] text-white font-bold">
                      <td colSpan={7} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px]">
                        {isEn ? "GRAND TOTAL DIRECT COST" : "TOTAL GENERAL PRESUPUESTO"}
                      </td>
                      <td className="py-2.5 px-2 text-right kpi-num text-emerald-400 whitespace-nowrap">
                        {formatMoney(filteredTotalPpto)}
                      </td>
                      <td className="py-2.5 px-2 text-right kpi-num text-emerald-400 whitespace-nowrap">
                        {formatMoney(filteredTotalEjec)}
                      </td>
                      <td colSpan={2} className="py-2.5 px-2.5 text-right tabular-nums text-[11px]">
                        100.0%
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
