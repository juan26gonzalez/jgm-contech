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
            onClick={() => setGuideOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 border text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors ${
              guideOpen
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white hover:bg-emerald-50 border-slate-200 text-emerald-700"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{lang === "en" ? "Quick Guide" : "Guía Técnica"}</span>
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

      {/* Collapsible Interactive Technical Guide */}
      {guideOpen && (
        <div className="rounded-2xl border border-emerald-200/90 bg-white dark:bg-slate-900/90 dark:border-emerald-800/60 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                {lang === "en"
                  ? "Interactive BIM 5D Workflow — Jump to any module in 1 click"
                  : "Guía Técnica de Navegación — Salta a cualquier módulo en 1 clic"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Cerrar guía"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {[
              {
                step: "01",
                tab: "visor3d" as TabKey,
                title: lang === "en" ? "3D IFC Model & Rebar" : "Visor 3D IFC & Acero",
                desc:
                  lang === "en"
                    ? "Orbit structural members, switch 4D phases and inspect steel reinforcement."
                    : "Rota el modelo 3D, filtra por niveles/fases e inspecciona Rayos X de acero.",
              },
              {
                step: "02",
                tab: "coordinacion_mep" as TabKey,
                title: lang === "en" ? "MEP Clash Detective" : "Coordinación & Clash MEP",
                desc:
                  lang === "en"
                    ? "Inspect multi-discipline clashes (HVAC, plumbing, electrical, gas, fire)."
                    : "Audita interferencias entre estructura, arquitectura y redes MEP.",
              },
              {
                step: "03",
                tab: "presupuesto" as TabKey,
                title: lang === "en" ? "5D Budget & APU PDF" : "Presupuesto 5D (APU)",
                desc:
                  lang === "en"
                    ? "Modify live unit rates, fees and export executive Cost/Billing PDFs."
                    : "Edita precios unitarios en vivo y descarga Presupuesto o Cuenta de Cobro PDF.",
              },
              {
                step: "04",
                tab: "curva_s" as TabKey,
                title: lang === "en" ? "4D Schedule & S-Curve" : "Curva S (EVM) & Plazo 4D",
                desc:
                  lang === "en"
                    ? "Track PV, EV, SPI/CPI performance metrics and export MS Project XML."
                    : "Monitorea PV, EV, índices SPI/CPI y descarga programación 4D.",
              },
            ].map((item) => {
              const isCurr = activeTab === item.tab;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => onChangeTab?.(item.tab)}
                  className={`text-left rounded-xl border p-3 transition-all hover:shadow-xs ${
                    isCurr
                      ? "bg-emerald-50/90 border-emerald-400 dark:bg-emerald-950/40"
                      : "bg-slate-50/70 border-slate-200 hover:border-emerald-300 dark:bg-slate-800/50 dark:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Paso {item.step}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      {isCurr ? (lang === "en" ? "Active" : "Activo") : "Ir →"}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
