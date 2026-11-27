import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Wallet, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Вхід — Особистий бюджет" },
      {
        name: "description",
        content: "Увійдіть у свій Особистий бюджет або створіть студентський акаунт.",
      },
      { property: "og:title", content: "Вхід — Особистий бюджет" },
      {
        property: "og:description",
        content: "Вхід та реєстрація для доступу до власного студентського бюджету.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/dashboard", replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/dashboard", replace: true });
        else setInfo("Перевірте пошту та підтвердіть адресу, щоб увійти.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg.includes("Invalid login")
          ? "Невірний email або пароль."
          : msg.includes("already registered")
            ? "Користувач з таким email вже існує."
            : msg.includes("Password")
              ? "Пароль має містити щонайменше 6 символів."
              : "Не вдалося виконати дію. Спробуйте ще раз.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2 text-lg font-bold text-sidebar-accent-foreground">
          <Wallet className="h-6 w-6 text-sidebar-primary" /> Особистий бюджет
        </div>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight text-sidebar-accent-foreground">
            Стипендія під контролем.
          </h2>
          <p className="mt-4 max-w-sm text-sidebar-foreground/80">
            Записуйте доходи й витрати та бачте свій баланс за місяць одним поглядом.
          </p>
        </div>
        <p className="text-sm text-sidebar-foreground/60">Для студентів</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div>
            <div className="mb-6 flex items-center gap-2 font-bold lg:hidden">
              <Wallet className="h-5 w-5 text-primary" /> Особистий бюджет
            </div>
            <h1 className="text-2xl font-bold">{mode === "signin" ? "Вхід" : "Реєстрація"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "signin"
                ? "Увійдіть, щоб побачити свій бюджет."
                : "Створіть акаунт за хвилину."}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Пароль</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded-md bg-accent p-3 text-sm text-accent-foreground">{info}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Увійти" : "Зареєструватися"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            {mode === "signin" ? "Немає акаунта?" : "Вже маєте акаунт?"}{" "}
            <button
              type="button"
              className="font-semibold text-primary hover:underline"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError(null);
                setInfo(null);
              }}
            >
              {mode === "signin" ? "Зареєструватися" : "Увійти"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
