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
  Sparkles,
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
  const [showTour, setShowTour] = useState(false);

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
      className="min-h-screen relative overflow-hidden bg-[#14191E] text-white flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundImage:
          "radial-gradient(circle at 16% 18%, rgba(52, 211, 153, 0.20), transparent 46%), radial-gradient(circle at 86% 84%, rgba(16, 185, 129, 0.14), transparent 44%), linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 100% 100%, 36px 36px, 36px 36px",
      }}
    >
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(6,10,13,0.85)] border border-emerald-400/25 bg-[#181E24]/90 backdrop-blur-xl">
        {/* Left Architectural Graphite + Mint Brand Panel */}
        <div className="hidden md:flex md:col-span-6 flex-col justify-between p-9 bg-gradient-to-br from-[#1C232A] via-[#161C22] to-[#142622] border-r border-white/10">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-3">
                <img
                  src="/logo-mark.png"
                  alt="JGM ConTech"
                  className="w-12 h-12 rounded-xl shadow-md shrink-0"
                />
                <div>
                  <div className="text-xs font-extrabold tracking-widest uppercase text-emerald-400">
                    JGM ConTech
                  </div>
                  <div className="text-[11px] text-white font-semibold">
                    {isEn ? "BIM 5D Management Suite" : "Gerencia BIM 5D · ISO 19650"}
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 p-0.5 text-[10px] font-bold">
                <Globe className="w-3 h-3 text-emerald-300 ml-1.5 mr-1" />
                <button
                  type="button"
                  onClick={() => setLang("es")}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    lang === "es"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    lang === "en"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white leading-snug">
                {tr.login.subtitle}
              </h1>
              <p className="text-xs text-blue-100/80 leading-relaxed">
                {tr.appSlogan}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-emerald-950/90 border border-emerald-400/30 text-emerald-300 shrink-0">
                  <Box className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-white">
                    {isEn ? "3D/IFC Viewer & MEP Clash Detection" : "Visor 3D/IFC y Detección de Clashes MEP"}
                  </div>
                  <div className="text-[11px] text-slate-300/80">
                    {isEn
                      ? "Interactive structural & rebar visualization with quantity takeoffs."
                      : "Visualización estructural, acero y cantidades directas desde el modelo."}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-emerald-950/90 border border-emerald-400/30 text-emerald-300 shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-white">
                    {isEn ? "4D Gantt & 5D EVM S-Curve Control" : "Control 4D Gantt y Curva S Financiera (EVM)"}
                  </div>
                  <div className="text-[11px] text-slate-300/80">
                    {isEn
                      ? "Real-time CPI/SPI forecasting synced with field progress."
                      : "Seguimiento CPI/SPI en tiempo real sincronizado con avance de obra."}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="p-1.5 rounded-lg bg-emerald-950/90 border border-emerald-400/30 text-emerald-300 shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-white">
                    {isEn ? "Automated Payment Acts & Budgets" : "Actas de Cobro y Presupuestos PDF/Excel"}
                  </div>
                  <div className="text-[11px] text-slate-300/80">
                    {isEn
                      ? "Executive AIU liquidation, material takeoffs & audit traceability."
                      : "Liquidación ejecutiva AIU, insumos y trazabilidad de interventoría."}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 flex items-center justify-between text-[10.5px] text-slate-300/80">
            <span>ISO 19650 · openBIM</span>
            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isEn ? "Protected Environment" : "Entorno Protegido"}
            </span>
          </div>
        </div>

        {/* Right Executive Access Panel */}
        <div className="md:col-span-6 bg-white text-slate-900 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          {/* Mobile-only compact header */}
          <div className="flex md:hidden items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/logo-mark.png"
                alt="JGM ConTech"
                className="w-10 h-10 rounded-xl shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold tracking-widest uppercase text-emerald-700">
                  JGM ConTech · 5D
                </div>
                <h1 className="text-sm font-extrabold text-slate-900 truncate">
                  {tr.login.subtitle}
                </h1>
              </div>
            </div>
            <div className="inline-flex items-center rounded-lg bg-slate-100 border border-slate-200 p-0.5 text-[10px] font-bold shrink-0">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`px-2 py-0.5 rounded-md ${
                  lang === "es" ? "bg-[#181E24] text-white" : "text-slate-600"
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2 py-0.5 rounded-md ${
                  lang === "en" ? "bg-[#181E24] text-white" : "text-slate-600"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Demo Showcase Primary CTA */}
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              <span>{tr.login.demoDivider}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {isEn ? "Open Access" : "Acceso Libre"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onAuthenticated(createDemoSession())}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-4 transition-colors shadow-sm"
            >
              <Compass className="w-4 h-4" />
              <span>{tr.login.demoBtn}</span>
            </button>

            <p className="text-[11px] text-slate-600 text-center leading-relaxed">
              {tr.login.demoHint}
            </p>
          </div>

          {/* 30-Second Quick Tour */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowTour((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#1E293B]">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {isEn ? "New here? 30-second tour" : "¿Nuevo aquí? Tour de 30 seg"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  showTour ? "rotate-180" : ""
                }`}
              />
            </button>

            {showTour && (
              <div className="px-3.5 pb-3 pt-1 border-t border-slate-200/80 space-y-2 text-[11px] text-slate-600">
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p className="leading-snug">
                    <strong className="text-slate-900">
                      {isEn ? "Enter Open Demo:" : "Entra al Demo sin registro:"}
                    </strong>{" "}
                    {isEn
                      ? "Click the green button above to load the 3-level commercial project."
                      : "Pulsa el botón verde arriba para cargar la obra comercial de 3 niveles."}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p className="leading-snug">
                    <strong className="text-slate-900">
                      {isEn ? "Inspect 3D/IFC & MEP clashes:" : "Inspecciona 3D/IFC y cruces MEP:"}
                    </strong>{" "}
                    {isEn
                      ? "Orbit structural members, switch 4D stages, and inspect automated clash detection."
                      : "Rota el modelo estructural, filtra fases 4D y revisa detección de interferencias."}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <p className="leading-snug">
                    <strong className="text-slate-900">
                      {isEn ? "Audit 5D budget & export:" : "Controla costos 5D y exporta:"}
                    </strong>{" "}
                    {isEn
                      ? "Verify unit costs (APU), S-Curve/EVM KPIs, and executive PDF reports."
                      : "Revisa APU, Curva S, Valor Ganado (EVM) y descarga reportes PDF gerenciales."}
                  </p>
                </div>
              </div>
            )}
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
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition"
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
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white pl-9 pr-9 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition"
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
                  className="w-full rounded-xl bg-[#181E24] hover:bg-emerald-700 text-white py-2.5 text-xs font-extrabold flex items-center justify-center gap-2 transition shadow-sm disabled:opacity-50"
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

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              {tr.login.footerNote}
            </span>
            <div className="inline-flex items-center gap-3 shrink-0">
              <a
                href={BITACORA_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#181E24] hover:text-emerald-700 transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                <span>{isEn ? "Field Log" : "Bitácora"}</span>
              </a>
              <a
                href={ACTAS_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#181E24] hover:text-emerald-700 transition-colors"
              >
                <ClipboardCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>{isEn ? "Site Acts" : "Actas"}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
