"use client";

import React, { useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Smartphone,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { AppCurrency, useAppPreferences } from "../lib/i18n";
import { findTabGroupKey, TAB_ICONS } from "../lib/navigation";
import { BITACORA_APP_URL } from "../lib/projects";
import { ConsolidationTotals, ProjectConfig, TabKey } from "../lib/types";

interface TopHeaderProps {
  proyecto: ProjectConfig;
  totals: ConsolidationTotals;
  activeTab: TabKey;
  onChangeTab?: (tab: TabKey) => void;
  onOpenMenuMobile: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebarDesktop?: () => void;
  engineSource: "pandas" | "client-ts";
  userEmail?: string;
  isDemo?: boolean;
  onLogout?: () => void;
}

export default function TopHeader({
  proyecto,
  totals,
  activeTab,
  onChangeTab,
  onOpenMenuMobile,
  sidebarCollapsed = false,
  onToggleSidebarDesktop,
  engineSource,
  userEmail,
  isDemo = false,
  onLogout,
}: TopHeaderProps) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const {
    lang,
    setLang,
    currency,
    setCurrency,
    unitSystem,
    rates,
    fxSource,
    darkTheme,
    setDarkTheme,
    formatMoney,
    tr,
  } = useAppPreferences();

  const ActiveIcon = TAB_ICONS[activeTab];
  const activeGroupKey = findTabGroupKey(activeTab);

  return (
    <header className="space-y-3">
      {/* Slim Minimalist Utility & Breadcrumb Bar */}
      <div className="topbar-utility flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMenuMobile}
            className="lg:hidden topbar-pill inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>{tr.menuMobile}</span>
          </button>

          {onToggleSidebarDesktop && (
            <button
              type="button"
              onClick={onToggleSidebarDesktop}
              title={sidebarCollapsed ? tr.toggleSidebarShow : tr.toggleSidebarHide}
              className="hidden lg:inline-flex topbar-pill items-center justify-center bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 p-1.5 rounded-lg transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-3.5 h-3.5" />
              ) : (
                <PanelLeftClose className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          <div className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline font-medium text-slate-400">
              {tr.groups[activeGroupKey]}
            </span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 truncate">
              <ActiveIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{tr.tabs[activeTab]}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Subtle Demo / Online indicator */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
              isDemo
                ? "bg-amber-50/90 border-amber-200 text-amber-800"
                : "bg-emerald-50/90 border-emerald-200 text-emerald-800"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isDemo ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            <span>
              {isDemo
                ? "Demo"
                : engineSource === "pandas"
                ? "Live · Pandas"
                : "Live"}
            </span>
          </span>

          <button
            type="button"
            onClick={() => {
              const nextOpen = !guideOpen;
              setGuideOpen(nextOpen);
              if (nextOpen) {
                setTourStepIdx(0);
                onChangeTab?.("panel");
              }
            }}
            className={`inline-flex items-center gap-1.5 border text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors ${
              guideOpen
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white hover:bg-emerald-50 border-slate-200 text-emerald-700"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{lang === "en" ? "Guided Tour (9)" : "Tour Guiado (9 pasos)"}</span>
          </button>

          <a
            href={BITACORA_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex topbar-pill items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors"
          >
            <Smartphone className="w-3 h-3 text-slate-500" />
            <span>{tr.openBitacora}</span>
            <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
          </a>

          {/* Language & Units Switcher */}
          <div
            className="topbar-pill inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold"
            title={
              lang === "en"
                ? "Language: English • Imperial Units (ft², yd³, ft, lb)"
                : "Idioma: Español • Sistema Métrico SI (m², m³, ml, kg)"
            }
          >
            {(["es", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2 py-0.5 rounded-md uppercase transition-colors ${
                  lang === code
                    ? "bg-[#181E24] text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {code}
              </button>
            ))}
            <span className="px-1.5 text-[9px] font-mono text-slate-400 border-l border-slate-200 ml-0.5">
              {unitSystem === "imperial" ? "IMP" : "SI"}
            </span>
          </div>

          {/* Currency Switcher */}
          <div
            className="topbar-pill inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold"
            title={`${fxSource} • 1 USD = ${rates.USD.toLocaleString("en-US")} COP • 1 EUR = ${rates.EUR.toLocaleString("en-US")} COP`}
          >
            {(["COP", "USD", "EUR"] as AppCurrency[]).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  currency === curr
                    ? "bg-emerald-600 text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDarkTheme(!darkTheme)}
            title={
              darkTheme
                ? "Switch to Light Mode"
                : "Switch to Dark Mode"
            }
            className="topbar-pill inline-flex items-center justify-center bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 p-1.5 rounded-lg transition-colors"
          >
            {darkTheme ? (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-600" />
            )}
          </button>

          {userEmail && !isDemo && (
            <span
              title={userEmail}
              className="hidden md:inline-flex topbar-pill items-center gap-1 bg-white border border-slate-200 text-slate-600 text-[11px] font-medium px-2.5 py-1 rounded-lg"
            >
              <User className="w-3 h-3" />
              <span>{userEmail.split("@")[0]}</span>
            </span>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={isDemo ? tr.enterRealAccount : tr.signOut}
              className={`inline-flex items-center gap-1 border text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                isDemo
                  ? "bg-[#181E24] hover:bg-emerald-700 border-[#181E24] text-white"
                  : "bg-white hover:bg-rose-50 border-slate-200 text-rose-600"
              }`}
            >
              <LogOut className="w-3 h-3" />
              <span>{isDemo ? tr.enterRealAccount : tr.signOut}</span>
            </button>
          )}
        </div>
      </div>

      {/* Architectural Graphite + Mint Project Summary Banner */}
      <div className="steel-panel-dark rounded-2xl text-white px-5 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/logo-mark.png"
              alt="JGM ConTech BIM 5D"
              className="hidden sm:block w-11 h-11 rounded-xl shadow-md shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <span>{proyecto.badge}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300/85 truncate">{proyecto.modelo_bim}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white truncate mt-0.5">
                {proyecto.nombre}
              </h1>
              <p className="text-xs text-slate-300/80 truncate">
                {tr.clientLabel}: <span className="text-white font-semibold">{proyecto.contratante}</span>
                <span className="mx-2 text-slate-500">·</span>
                {tr.directorLabel}: <span className="text-white font-semibold">{proyecto.contratista}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/[0.05] border border-white/15 rounded-xl px-4 py-2.5 min-w-[130px] backdrop-blur-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300/85">
                {tr.weightedProgress}
              </div>
              <div className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-white mt-0.5">
                {totals.avance_fisico_ponderado.toFixed(1)}%
              </div>
            </div>

            <div className="bg-emerald-400/10 border border-emerald-400/35 rounded-xl px-4 py-2.5 min-w-[156px]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {tr.earnedCostDirect}
              </div>
              <div className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-emerald-300 mt-0.5">
                {formatMoney(totals.total_costo_ejecutado)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Sequential Guided Tour */}
      {guideOpen && (() => {
        const steps = [
          {
            num: 1,
            tab: "panel" as TabKey,
            title: lang === "en" ? "Executive Health Overview" : "Panel Ejecutivo y Salud Financiera",
            what:
              lang === "en"
                ? "Centralizes weighted physical progress, earned direct cost, active SST alerts and billing balance in one executive screen."
                : "Centraliza avance físico ponderado, costo causado en directo, alertas de seguridad (SST) y flujo financiero en tiempo real.",
            tryIt:
              lang === "en"
                ? "Inspect the KPI cards below and click 'Next Step' to launch the live 3D OpenBIM model."
                : "Revisa los indicadores de salud abajo y pulsa 'Siguiente paso' para abrir el modelo 3D OpenBIM.",
          },
          {
            num: 2,
            tab: "visor3d" as TabKey,
            title: lang === "en" ? "OpenBIM 3D/IFC & Rebar X-Ray" : "Visor 3D IFC & Rayos X Estructural",
            what:
              lang === "en"
                ? "Interactive Three.js BIM model showing structural steel, concrete elements and steel reinforcement under NSR-10 / ACI 318."
                : "Modelo interactivo Three.js con elementos estructurales por nivel, etapas constructivas 4D y despiece de refuerzo NSR-10.",
            tryIt:
              lang === "en"
                ? "Orbit the building with your mouse, click any column/beam to inspect its geometry and rebar tonnage."
                : "Rota el edificio con el mouse, filtra fases 4D y haz clic en cualquier columna o viga para ver su acero y concreto.",
          },
          {
            num: 3,
            tab: "coordinacion_mep" as TabKey,
            title: lang === "en" ? "5-Discipline MEP Clash Detective" : "Clash Detective MEP (Interferencias)",
            what:
              lang === "en"
                ? "Cross-checks structural geometry against HVAC, Plumbing, Electrical, Gas and Fire Protection to catch clashes before pouring."
                : "Cruza la estructura contra 5 redes MEP (HVAC, hidráulica, sanitaria, eléctrica y red PCI) para resolver choques antes de construir.",
            tryIt:
              lang === "en"
                ? "Click any detected clash in the matrix to review severity, coordinates and engineering resolution."
                : "Haz clic sobre cualquier colisión detectada para inspeccionar su severidad, ubicación y solución técnica.",
          },
          {
            num: 4,
            tab: "habitaciones" as TabKey,
            title: lang === "en" ? "3D Rooms & Cost Simulator" : "Simulador Visual de Caja & Espacios 3D",
            what:
              lang === "en"
                ? "Visualizes costs broken down by room/zone so clients and developers immediately understand where budget goes."
                : "Desglosa cantidades y costos por habitación o ambiente del proyecto para explicar inversiones con total claridad al cliente.",
            tryIt:
              lang === "en"
                ? "Select any zone or room card below to inspect its localized physical items and budget share."
                : "Haz clic en cualquier ambiente o zona para ver sus ítems y peso dentro del presupuesto total.",
          },
          {
            num: 5,
            tab: "presupuesto" as TabKey,
            title: lang === "en" ? "Live 5D Budget (APU) & Executive PDFs" : "Presupuesto 5D (APU), Honorarios & PDFs",
            what:
              lang === "en"
                ? "Connects physical quantities with unit-price analyses (COP/USD/EUR) and automatically generates Quote/Billing PDFs."
                : "Conecta cantidades de obra con precios unitarios (COP/USD/EUR), honorarios y emite Presupuesto o Cuenta de Cobro en PDF.",
            tryIt:
              lang === "en"
                ? "Click any chapter summary card or press 'Descargar Presupuesto PDF' to test live document generation."
                : "Explora los capítulos por especialidad o pulsa 'Descargar Presupuesto PDF' para probar la emisión automática.",
          },
          {
            num: 6,
            tab: "curva_s" as TabKey,
            title: lang === "en" ? "4D Schedule & S-Curve (EVM)" : "Curva S (Valor Ganado EVM) & Gantt 4D",
            what:
              lang === "en"
                ? "Compares Planned Value (PV) vs. Earned Value (EV), computes SPI/CPI health metrics and exports MS Project schedules."
                : "Compara Valor Planeado (PV) contra Valor Ganado (EV), calcula índices SPI/CPI y exporta el cronograma a MS Project.",
            tryIt:
              lang === "en"
                ? "Inspect the cumulative S-Curve chart and notice how physical field progress drives financial forecasting."
                : "Revisa la gráfica acumulada y comprueba cómo el avance físico proyecta el cierre real del contrato.",
          },
          {
            num: 7,
            tab: "insumos" as TabKey,
            title: lang === "en" ? "BIM Material Explosion & Procurement" : "Explosión de Insumos BIM para Compras",
            what:
              lang === "en"
                ? "Converts 3D & APU chapters into consolidated material purchase orders (cement, rebar, concrete, tiles) ready for procurement."
                : "Convierte los capítulos 5D en un consolidado neto de materiales (acero, concreto, acabados) listo para cotizar y comprar.",
            tryIt:
              lang === "en"
                ? "Inspect the grouped supply table and try exporting the consolidated Materials Request PDF."
                : "Revisa el consolidado por insumo o descarga la lista de materiales lista para proveedor.",
          },
          {
            num: 8,
            tab: "bitacora" as TabKey,
            title: lang === "en" ? "Cloud Field Sync & Labor Productivity" : "Bitácora Cloud Sincronizada desde Obra",
            what:
              lang === "en"
                ? "Streams real-time daily logs reported by site engineers straight into BIM progress and earned value without manual re-entry."
                : "Recibe en vivo los reportes de avance cargados desde terreno para actualizar el 3D y el 5D sin reprocesos en Excel.",
            tryIt:
              lang === "en"
                ? "Review the cloud field logs synced with the 3D elements and physical progress."
                : "Inspecciona los registros diarios que alimentan automáticamente el avance del modelo.",
          },
          {
            num: 9,
            tab: "actas" as TabKey,
            title: lang === "en" ? "Cut-off Certificates, Extras & Billing" : "Actas de Corte, Mayores Cantidades & Cobro",
            what:
              lang === "en"
                ? "Automates contractual cut-off certificates tracking extra quantities and approved balance ready for client sign-off."
                : "Genera actas de corte de obra comparando contractual vs. ejecutado para respaldar cobros ante interventoría.",
            tryIt:
              lang === "en"
                ? "Review executed vs. contractual balances or export the cut-off summary directly for client approval."
                : "Revisa las columnas de balance contractual vs. ejecutado listas para firma de interventoría.",
          },
        ];
        const curr = steps[tourStepIdx] || steps[0];
        const jumpTo = (idx: number) => {
          setTourStepIdx(idx);
          onChangeTab?.(steps[idx].tab);
        };
        return (
          <div className="rounded-2xl border border-emerald-300 bg-white dark:bg-slate-900/95 dark:border-emerald-800/70 p-4 shadow-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                  {lang === "en" ? `Step ${curr.num} / ${steps.length}` : `Paso ${curr.num} de ${steps.length}`}
                </span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {curr.title}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {steps.map((s, idx) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => jumpTo(idx)}
                    title={s.title}
                    className={`w-6 h-6 rounded-full text-[10px] font-black transition-all ${
                      idx === tourStepIdx
                        ? "bg-emerald-600 text-white scale-105 shadow-xs"
                        : activeTab === s.tab
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {s.num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="ml-1 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="Cerrar guía"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
              <div className="md:col-span-8 space-y-1">
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{curr.what}</p>
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  👉 {lang === "en" ? "What to try here:" : "Qué probar ahora:"} {curr.tryIt}
                </p>
              </div>
              <div className="md:col-span-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={tourStepIdx === 0}
                  onClick={() => jumpTo(Math.max(0, tourStepIdx - 1))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200 font-bold text-[11px] disabled:opacity-40 hover:bg-slate-50"
                >
                  ← {lang === "en" ? "Back" : "Anterior"}
                </button>
                {tourStepIdx < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => jumpTo(tourStepIdx + 1)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] shadow-xs"
                  >
                    {lang === "en" ? "Next Step →" : "Siguiente paso →"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[11px]"
                  >
                    {lang === "en" ? "Finish Tour ✓" : "Finalizar Tour ✓"}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </header>
  );
}
