"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getHeroVisualPrompt } from "@/lib/vehicle-image-service";

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    setMessage(undefined);

    if (mode === "login") {
      const result = await signIn(email, password);

      if (result.error) {
        setError(result.error);
      }
    } else {
      const result = await signUp(email, password);

      if (result.error) {
        setError(result.error);
      } else {
        setMessage(
          result.needsVerification
            ? "Registrierung angelegt. Bitte bestätige deine E-Mail-Adresse, bevor du dich einloggst."
            : "Registrierung erfolgreich."
        );
      }
    }

    setSubmitting(false);
  }

  return (
    <main className="min-h-svh bg-[radial-gradient(circle_at_20%_10%,rgba(45,212,191,0.22),transparent_28rem),linear-gradient(135deg,#050807,#101817_48%,#061311)] px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1 text-sm text-white/75 backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-teal-300" />
            Supabase Auth · E-Mail Verifizierung
          </div>
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-teal-200">
              CarCost Tracker
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-normal sm:text-6xl">
              Deine Garage. Deine Kosten. Deine Daten.
            </h1>
            <p className="max-w-xl text-base leading-7 text-white/68">
              Melde dich an und verwalte echte Fahrzeuge, HU-Termine, Ausgaben und Dokumente in
              einem sportlich-luxuriösen Cockpit.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/8 p-4 text-sm text-white/65 backdrop-blur">
            <p className="font-medium text-white">Higgsfield Hero Prompt</p>
            <p className="mt-2 line-clamp-3">{getHeroVisualPrompt("login")}</p>
          </div>
        </motion.section>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Card className="border-white/10 bg-white/10 text-white shadow-2xl shadow-black/30 backdrop-blur-xl">
            <CardHeader>
              <CardTitle>{mode === "login" ? "Einloggen" : "Registrieren"}</CardTitle>
              <CardDescription className="text-white/62">
                {mode === "login"
                  ? "Melde dich mit E-Mail und Passwort an."
                  : "Erstelle dein Konto. Supabase sendet dir eine Verifizierungs-Mail."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">
                    E-Mail
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/45" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="border-white/15 bg-black/20 pl-9 text-white placeholder:text-white/35"
                      placeholder="du@example.com"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white">
                    Passwort
                  </Label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/45" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="border-white/15 bg-black/20 pl-9 text-white placeholder:text-white/35"
                      placeholder="Mindestens 6 Zeichen"
                      minLength={6}
                      required
                    />
                  </div>
                </div>
                {error ? <p className="rounded-md bg-red-500/15 p-3 text-sm text-red-100">{error}</p> : null}
                {message ? (
                  <p className="rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-100">
                    {message}
                  </p>
                ) : null}
                <Button className="w-full" type="submit" disabled={submitting}>
                  {mode === "login" ? "Einloggen" : "Konto erstellen"}
                </Button>
              </form>
              <Button
                variant="ghost"
                className="mt-4 w-full text-white hover:bg-white/10 hover:text-white"
                onClick={() => {
                  setMode((current) => (current === "login" ? "register" : "login"));
                  setError(undefined);
                  setMessage(undefined);
                }}
              >
                {mode === "login" ? "Noch kein Konto? Registrieren" : "Schon registriert? Einloggen"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </main>
  );
}

export function SupabaseSetupScreen({ missingEnv }: { missingEnv: string[] }) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-4">
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Supabase konfigurieren</CardTitle>
          <CardDescription>
            Diese App ist ohne gültige Supabase-Keys bewusst nicht nutzbar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Trage die Werte in `.env.local` ein und starte die App neu. Keine echten Keys gehören
            ins Repository.
          </p>
          <div className="rounded-md bg-muted p-3 text-sm">
            {missingEnv.map((item) => (
              <p key={item} className="font-mono">
                {item}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
