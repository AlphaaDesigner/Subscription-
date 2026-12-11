"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowRight, Check, Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const register = mode === "register";

  const passwordChecks = useMemo(() => [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "At least one number", valid: /\d/.test(password) },
    { label: "At least one uppercase letter", valid: /[A-Z]/.test(password) },
  ], [password]);

  async function forgotPassword() {
    if (!email.trim()) {
      setSuccess(false);
      setMessage("Enter your email address first, then choose forgot password.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: window.location.origin + "/reset-password",
      });
      if (error) throw error;
      setSuccess(true);
      setMessage("If an account exists for this email, a password reset link has been sent.");
    } catch (error) {
      setSuccess(false);
      setMessage(error instanceof Error ? error.message : "Could not send a reset email.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    if (register) {
      if (name.trim().length < 2) {
        setMessage("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setMessage("Your password must contain at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setMessage("Your passwords do not match. Please check and try again.");
        return;
      }
      if (!acceptedTerms) {
        setMessage("Please agree to the Terms and Privacy Policy to create an account.");
        return;
      }
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const normalizedEmail = email.trim().toLowerCase();
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: window.location.origin + "/login",
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace("/account");
          router.refresh();
          return;
        }
        setSuccess(true);
        setMessage("Your account has been created. Check your email for a confirmation link before signing in.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;
        const { data: profile } = await supabase.from("profiles")
          .select("role").eq("id", data.user.id).maybeSingle();
        router.replace(profile?.role === "admin" ? "/admin" : "/account");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass = "w-full min-w-0 bg-transparent text-base font-medium text-[#061735] outline-none placeholder:text-[#a0adbd] sm:text-sm";
  const fieldClass = "flex min-h-[52px] items-center gap-3 rounded-xl border border-[#dfe9f5] bg-white px-4 py-3 transition focus-within:border-[#168be8] focus-within:ring-4 focus-within:ring-[#168be8]/10";

  return <div className="grid min-h-[640px] overflow-hidden rounded-[30px] border border-[#e3edf8] bg-white shadow-[0_28px_90px_rgba(5,28,63,.12)] md:grid-cols-[.92fr_1.08fr]">
    <aside className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#061735,#0b3972_58%,#168be8)] p-10 text-white md:flex md:flex-col md:justify-between">
      <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border-[55px] border-white/[.07]"/>
      <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#43c7ff]/15 blur-3xl"/>
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[.18em]"><ShieldCheck size={13}/> Alphaa secure access</div>
        <h2 className="mt-10 text-4xl font-black leading-tight">{register ? "Your digital world, all in one place." : "Welcome back to smarter digital shopping."}</h2>
        <p className="mt-5 max-w-sm text-sm leading-7 text-blue-100/80">{register ? "Create your account to keep your details ready, follow your orders and enjoy a smoother experience." : "Sign in to continue to your Alphaa Designer account and manage your store experience."}</p>
        <div className="mt-8 grid gap-3 text-xs font-semibold text-blue-50">
          {["Keep your account details in one place", "Follow orders and payment updates", "Get help from our customer care team"].map(item => <div key={item} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-white/15"><Check size={12}/></span>{item}</div>)}
        </div>
      </div>
      <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
        <p className="text-sm font-bold">ALPHAA DESIGNER</p>
        <p className="mt-1 text-xs text-blue-100/70">We Create. You Stand Out.</p>
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-blue-100"><span className="h-2 w-2 rounded-full bg-[#5de3a2]"/> Human support when you need it</div>
      </div>
    </aside>

    <section className="flex flex-col justify-center p-5 sm:p-9 lg:p-10">
      <Link href="/" className="mb-7 inline-flex w-fit items-center text-xs font-extrabold tracking-[.16em] text-[#0878d1]">← BACK TO STORE</Link>
      <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#168be8]">{register ? "Join the Alphaa community" : "Your account"}</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-[#061735]">{register ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm leading-6 text-[#75839a]">{register ? "Set up your account in a few simple steps." : "Enter your details to securely access your account."}</p>

      <form onSubmit={submit} className="mt-7 grid gap-4">
        {register && <label className="grid gap-2 text-xs font-bold text-[#42516a]">Full name
          <span className={fieldClass}><UserRound size={17} className="shrink-0 text-[#8a9bb1]"/><input required minLength={2} maxLength={100} value={name} onChange={event => setName(event.target.value)} autoComplete="name" placeholder="Enter your full name" className={inputClass}/></span>
        </label>}
        <label className="grid gap-2 text-xs font-bold text-[#42516a]">Email address
          <span className={fieldClass}><Mail size={17} className="shrink-0 text-[#8a9bb1]"/><input required type="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" inputMode="email" placeholder="you@example.com" className={inputClass}/></span>
        </label>
        <label className="grid gap-2 text-xs font-bold text-[#42516a]">Password
          <span className={fieldClass}><LockKeyhole size={17} className="shrink-0 text-[#8a9bb1]"/><input required minLength={register ? 8 : undefined} type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "Create a strong password" : "Enter your password"} className={inputClass}/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="shrink-0 text-[#8a9bb1]">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>
        </label>

        {register && <>
          <div className="rounded-xl border border-[#e8eff7] bg-[#f8fbff] p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#65738a]">Password checklist</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {passwordChecks.map(check => <p key={check.label} className={`flex items-center gap-2 text-[11px] font-medium ${check.valid ? "text-emerald-700" : "text-[#8a96a8]"}`}><span className={`grid h-4 w-4 place-items-center rounded-full ${check.valid ? "bg-emerald-100" : "bg-[#e8eef5]"}`}>{check.valid && <Check size={10}/>}</span>{check.label}</p>)}
            </div>
          </div>
          <label className="grid gap-2 text-xs font-bold text-[#42516a]">Confirm password
            <span className={fieldClass}><LockKeyhole size={17} className="shrink-0 text-[#8a9bb1]"/><input required minLength={8} type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" placeholder="Enter your password again" className={inputClass}/><button type="button" onClick={() => setShowConfirm(value => !value)} aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"} className="shrink-0 text-[#8a9bb1]">{showConfirm ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>
          </label>
          {confirmPassword && <p className={`-mt-2 text-[11px] font-semibold ${password === confirmPassword ? "text-emerald-700" : "text-rose-600"}`}>{password === confirmPassword ? "Passwords match." : "Passwords do not match yet."}</p>}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8eff7] p-3 text-xs leading-5 text-[#65738a]">
            <input type="checkbox" checked={acceptedTerms} onChange={event => setAcceptedTerms(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#0878d1]"/>
            <span>I agree to the <Link href="/terms" target="_blank" className="font-bold text-[#0878d1] underline">Terms of Service</Link> and <Link href="/privacy" target="_blank" className="font-bold text-[#0878d1] underline">Privacy Policy</Link>.</span>
          </label>
        </>}

        {!register && <button type="button" onClick={forgotPassword} disabled={busy} className="justify-self-end text-xs font-bold text-[#0878d1] hover:underline disabled:opacity-50">Forgot password?</button>}
        <button disabled={busy} className="mt-1 flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#061735,#0878d1)] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? <Loader2 className="animate-spin" size={17}/> : null}{register ? "Create my account" : "Sign in"}<ArrowRight size={16}/>
        </button>
      </form>

      {message && <p role={success ? "status" : "alert"} aria-live="polite" className={`mt-4 rounded-xl p-3 text-xs leading-5 ${success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{message}</p>}
      <p className="mt-7 text-center text-sm text-[#718096]">{register ? "Already have an account?" : "New to Alphaa Designer?"} <Link href={register ? "/login" : "/register"} className="font-extrabold text-[#0878d1] hover:underline">{register ? "Sign in" : "Create an account"}</Link></p>
      <p className="mt-5 text-center text-[10px] leading-5 text-[#96a1b1]">Your account is protected by Supabase authentication. Payment confirmation is reviewed manually by our team.</p>
    </section>
  </div>;
}
