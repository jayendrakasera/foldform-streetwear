import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { loginAccount, registerAccount, type AuthMode, type AuthSession } from "../lib/auth";

interface AuthPageProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onBack: () => void;
  onSuccess: (session: AuthSession) => void;
}

export default function AuthPage({ mode, onModeChange, onBack, onSuccess }: AuthPageProps) {
  const isSignup = mode === "signup";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = isSignup
        ? await registerAccount(fullName, email, password)
        : await loginAccount(email, password);
      onSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <button className="auth-back" type="button" onClick={onBack}><ArrowLeft size={16}/> BACK TO STORE</button>
      <div className="auth-card">
        <a href="/" className="wordmark wordmark-lockup auth-brand" aria-label="FOLD/FORM by Jayendra">
          <span className="wordmark-main">FOLD<span>/</span>FORM<span className="wordmark-dot">.</span></span>
          <span className="wordmark-by">BY JAYENDRA</span>
        </a>
        <p className="eyebrow">{isSignup ? "JOIN THE ROTATION" : "WELCOME BACK"}</p>
        <h1>{isSignup ? "Create your account." : "Good to have you back."}</h1>
        <p className="auth-intro">{isSignup ? "A few details and you're in. Your account keeps your details and future orders together." : "Sign in to continue to your FOLD/FORM account."}</p>

        <form className="auth-form" onSubmit={submit}>
          {isSignup && <label><span>FULL NAME</span><div className="auth-input-wrap"><UserRound size={16}/><input value={fullName} onChange={e => setFullName(e.target.value)} type="text" autoComplete="name" placeholder="Your name" minLength={2} maxLength={100} required/></div></label>}
          <label><span>EMAIL ADDRESS</span><div className="auth-input-wrap"><Mail size={16}/><input value={email} onChange={e => setEmail(e.target.value)} type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></div></label>
          <label><span>PASSWORD</span><div className="auth-input-wrap"><LockKeyhole size={16}/><input value={password} onChange={e => setPassword(e.target.value)} type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder={isSignup ? "At least 8 characters" : "Your password"} minLength={isSignup ? 8 : undefined} maxLength={72} required/></div></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "PLEASE WAIT..." : isSignup ? "CREATE ACCOUNT" : "SIGN IN"} <ArrowUpRight size={17}/></button>
        </form>

        <p className="auth-switch">{isSignup ? "Already have an account?" : "New to FOLD/FORM?"} <button type="button" onClick={() => onModeChange(isSignup ? "login" : "signup")}>{isSignup ? "SIGN IN" : "CREATE ACCOUNT"}</button></p>
        <p className="auth-security-note">Your password is stored as a one-way BCrypt hash. Never reuse a password from another service.</p>
      </div>
      <p className="auth-footnote">© 2026 FOLD/FORM BY JAYENDRA. ALL RIGHTS RESERVED.</p>
    </main>
  );
}
