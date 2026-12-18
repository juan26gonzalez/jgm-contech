"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Box,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  AuthSession,
  createDemoSession,
  loadRememberedEmail,
  saveRememberedEmail,
  sendPasswordRecovery,
  signInWithPassword,
} from "../lib/auth";
import { useAppPreferences } from "../lib/i18n";
import { ACTAS_APP_URL, BITACORA_APP_URL, HAS_SUPABASE_CONFIG } from "../lib/projects";

interface LoginGateProps {
  onAuthenticated: (session: AuthSession) => void;
}

export default function LoginGate({ onAuthenticated }: LoginGateProps) {
  const { lang, setLang, tr } = useAppPreferences();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [showCorporateForm, setShowCorporateForm] = useState(HAS_SUPABASE_CONFIG);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const saved = loadRememberedEmail();
    if (saved) {
      setEmail(saved);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      if (recoveryMode) {
        await sendPasswordRecovery(email);
        setSuccessMsg(
          lang === "en"
            ? "Recovery instructions sent to your email address."
            : "Se envió un correo con instrucciones para restablecer tu contraseña."
        );
      } else {
        const session = await signInWithPassword(email, password);
        saveRememberedEmail(email, rememberEmail);
        onAuthenticated(session);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error de autenticación."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isEn = lang === "en";

  return (
    <main
      className="min-h-screen relative overflow-x-hidden bg-[#0A0A0A] text-white flex items-center justify-center p-3 sm:p-6"
      style={{
        backgroundImage:
          "radial-gradient(circle at 18% 18%, rgba(16, 185, 129, 0.11), transparent 46%), linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 40px 40px, 40px 40px",
      }}
    >
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] border border-white/10 bg-[#111113]/95 backdrop-blur-xl">
        {/* Left Minimalist Obsidian Brand Panel */}
        <div className="hidden md:flex md:col-span-6 flex-col justify-between p-9 bg-[#0D0D0F] border-r border-white/[0.08]">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-3">
                <img
                  src="/logo-mark.png"
                  alt="JGM ConTech"
                  className="w-11 h-11 rounded-xl shrink-0"
                />
                <div>
                  <div className="text-xs font-bold tracking-[0.18em] uppercase text-white">
                    JGM CONTECH
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium tracking-tight">
                    {isEn ? "BIM 5D Management Suite" : "Gerencia BIM 5D · ISO 19650"}
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center rounded-lg bg-white/[0.04] border border-white/10 p-0.5 text-[10px] font-semibold">
                <Globe className="w-3 h-3 text-zinc-400 ml-1.5 mr-1" />
                <button
                  type="button"
                  onClick={() => setLang("es")}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    lang === "es"
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    lang === "en"
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-white leading-snug">
                {tr.login.subtitle}
              </h1>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {tr.appSlogan}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-emerald-400 shrink-0">
                  <Box className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">
                    {isEn ? "3D/IFC Viewer & MEP Clash Detection" : "Visor 3D/IFC y Detección de Clashes MEP"}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {isEn
                      ? "Interactive structural & rebar visualization with quantity takeoffs."
                      : "Visualización estructural, acero y cantidades directas desde el modelo."}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-emerald-400 shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">
                    {isEn ? "4D Gantt & 5D EVM S-Curve Control" : "Control 4D Gantt y Curva S Financiera (EVM)"}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {isEn
                      ? "Real-time CPI/SPI forecasting synced with field progress."
                      : "Seguimiento CPI/SPI en tiempo real sincronizado con avance de obra."}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-emerald-400 shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">
                    {isEn ? "Automated Payment Acts & Budgets" : "Actas de Cobro y Presupuestos PDF/Excel"}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {isEn
                      ? "Executive AIU liquidation, material takeoffs & audit traceability."
                      : "Liquidación ejecutiva AIU, insumos y trazabilidad de interventoría."}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between text-[10.5px] text-zinc-400">
            <span>ISO 19650 · openBIM</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isEn ? "Protected Environment" : "Entorno Protegido"}
            </span>
          </div>
        </div>

        {/* Right Executive Access Panel */}
        <div className="md:col-span-6 bg-white text-neutral-900 p-5 sm:p-8 flex flex-col justify-center space-y-4">
          {/* Mobile-only compact header */}
          <div className="flex md:hidden items-center justify-between gap-2 pb-3.5 border-b border-neutral-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/logo-mark.png"
                alt="JGM ConTech"
                className="w-10 h-10 rounded-xl shadow-xs shrink-0 border border-neutral-200"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-emerald-700">
                  JGM ConTech · ISO 19650
                </div>
                <h1 className="text-base font-extrabold text-[#0A0A0A] leading-tight">
                  Gerencia BIM 5D
                </h1>
              </div>
            </div>
            <div className="inline-flex items-center rounded-xl bg-neutral-100 border border-neutral-200 p-0.5 text-[11px] font-bold shrink-0">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                  lang === "es" ? "bg-[#0A0A0A] text-white" : "text-neutral-600"
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                  lang === "en" ? "bg-[#0A0A0A] text-white" : "text-neutral-600"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Demo Showcase Primary CTA */}
          <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600">
              <span>{tr.login.demoDivider}</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {isEn ? "Open Access" : "Acceso Libre"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onAuthenticated(createDemoSession())}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm py-3 px-4 transition-all shadow-xs"
            >
              <Compass className="w-4 h-4" />
              <span>{tr.login.demoBtn}</span>
            </button>

            <p className="text-[11.5px] text-neutral-600 text-center leading-relaxed">
              {tr.login.demoHint}
            </p>
          </div>

          {!HAS_SUPABASE_CONFIG && (
            <button
              type="button"
              onClick={() => setShowCorporateForm((prev) => !prev)}
              className="w-full flex items-center justify-center gap-1.5 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>
                {isEn
                  ? "Private Team Sign In"
                  : "¿Acceso corporativo privado? Iniciar sesión"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showCorporateForm ? "rotate-180" : ""
                }`}
              />
            </button>
          )}

          {showCorporateForm && (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="space-y-0.5">
                <h2 className="text-sm font-extrabold text-slate-900">
                  {isEn ? "Corporate Sign In" : "Inicio de Sesión Corporativo"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isEn
                    ? "Authorized project management team."
                    : "Acceso exclusivo para personal técnico autorizado."}
                </p>
              </div>

              {!HAS_SUPABASE_CONFIG && (
                <p className="text-[11px] text-slate-500 text-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  {isEn
                    ? "Public demo instance without private Supabase credentials. Use Demo Sandbox above."
                    : "Instancia demostrativa sin credenciales de Supabase. Usa el Modo Demo arriba."}
                </p>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 p-2.5 text-xs font-semibold text-rose-700 border border-rose-200">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="bim-login-email"
                    className="block text-[11px] font-bold text-slate-700 mb-1"
                  >
                    {tr.login.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="bim-login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="usuario@jgmcontech.com"
                      required
                      autoComplete="email"
                      className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white pl-9 pr-3 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition"
                    />
                  </div>
                </div>

                {!recoveryMode && (
                  <div>
                    <label
                      htmlFor="bim-login-password"
                      className="block text-[11px] font-bold text-slate-700 mb-1"
                    >
                      {tr.login.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="bim-login-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                        className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 focus:bg-white pl-9 pr-10 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {!recoveryMode && (
                  <div className="flex items-center justify-between text-[11px]">
                    <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberEmail}
                        onChange={(e) => setRememberEmail(e.target.checked)}
                        className="rounded border-slate-300 accent-emerald-600"
                      />
                      {tr.login.rememberEmail}
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMode(true);
                        setErrorMsg("");
                        setSuccessMsg("");
                      }}
                      className="font-medium text-slate-500 hover:text-slate-900 underline underline-offset-2"
                    >
                      {tr.login.forgotPassword}
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !HAS_SUPABASE_CONFIG}
                  className="w-full min-h-[46px] rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white py-3 text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.99] shadow-xs disabled:opacity-50"
                >
                  <span>
                    {submitting
                      ? recoveryMode
                        ? tr.login.sendingRecoveryBtn
                        : tr.login.signingInBtn
                      : recoveryMode
                      ? tr.login.sendRecoveryBtn
                      : tr.login.signInBtn}
                  </span>
                  {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
                </button>

                {recoveryMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(false);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="w-full inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 py-1"
                  >
                    <ArrowLeft className="w-3 h-3" /> {tr.login.backToLogin}
                  </button>
                )}
              </form>
            </div>
          )}

          <div className="pt-3.5 border-t border-neutral-200/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {tr.login.footerNote}
              </span>
              <div className="inline-flex items-center gap-3 shrink-0">
                <a
                  href={BITACORA_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#0A0A0A] hover:text-emerald-700 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isEn ? "Field Log" : "Bitácora"}</span>
                </a>
                <a
                  href={ACTAS_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#0A0A0A] hover:text-sky-600 transition-colors"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 text-sky-500" />
                  <span>{isEn ? "Site Acts" : "Actas"}</span>
                </a>
              </div>
            </div>
            <p className="text-[10.5px] font-medium text-neutral-400 text-center">
              {isEn
                ? "© 2026 Juan González Mendoza · JGM ConTech. All rights reserved."
                : "© 2026 Juan González Mendoza · JGM ConTech. Todos los derechos reservados."}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
