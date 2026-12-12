"use client";

import { useState, type FormEvent } from "react";
import { Compass, Loader2, Lock, Mail, User } from "lucide-react";
import type { UserProfile } from "@/types/editorial";

interface AuthScreenProps {
  onAuthenticated: (user: UserProfile, openrouterConfigured: boolean) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint =
        tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: UserProfile;
        openrouterConfigured?: boolean;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "No se pudo completar la operación.");
        return;
      }

      onAuthenticated(data.user, Boolean(data.openrouterConfigured));
    } catch {
      setError("Error de conexión con el servidor. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-pergamino px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-piedra bg-hoja p-8 shadow-hoja">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violeta/10 text-violeta">
            <Compass className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-tinta">
              Escritor de novelas
            </h1>
          </div>
          <span className="mt-1.5 inline-flex items-center rounded-full border border-violeta/25 bg-violeta/8 px-2.5 py-0.5 text-xs font-medium text-violeta">
            Narratólogo · Manual v1.8
          </span>
          <p className="mt-3 text-sm leading-relaxed text-tinta/75">
            Diseña estructura, arcos de personajes y deudas narrativas con rigor
            narratológico, y escribe cada capítulo bajo el Manual de estilo v1.8
            («La escritura que conmueve»).
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl border border-piedra bg-pergamino p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              tab === "login"
                ? "bg-hoja text-tinta shadow-sm"
                : "text-tinta/65 hover:text-tinta"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              tab === "register"
                ? "bg-hoja text-tinta shadow-sm"
                : "text-tinta/65 hover:text-tinta"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === "register" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-medium text-tinta/80"
              >
                Nombre de autor
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre o seudónimo"
                  className="w-full rounded-xl border border-piedra bg-white py-2.5 pl-9 pr-3 text-sm text-tinta outline-none transition focus:border-violeta focus:ring-2 focus:ring-violeta/15"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-medium text-tinta/80"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="autor@ejemplo.com"
                className="w-full rounded-xl border border-piedra bg-white py-2.5 pl-9 pr-3 text-sm text-tinta outline-none transition focus:border-violeta focus:ring-2 focus:ring-violeta/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-medium text-tinta/80"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-piedra bg-white py-2.5 pl-9 pr-3 text-sm text-tinta outline-none transition focus:border-violeta focus:ring-2 focus:ring-violeta/15"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violeta px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-violetaOscuro disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {tab === "login" ? "Entrar al estudio" : "Crear cuenta y abrir estudio"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-tinta/55">
          Tus capítulos, análisis estructural, arcos de personajes y versiones se
          guardan automáticamente en PostgreSQL.
        </p>
      </div>
    </div>
  );
}
