'use client'

import axios from "axios";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import instance from "@/services/api-client";

type LoginResponse = {
  success: boolean;
  user: {
    name: string;
    email: string;
  };
};

export default function Home() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await instance.post<LoginResponse>("/v1/auth/login", {
        email,
        password,
      });

      setMessage(`Welcome back, ${response.data.user.name}.`);
      window.sessionStorage.setItem("trustforge-user", JSON.stringify(response.data.user));
      router.push("/dashboard");
    } catch (error: unknown) {
      if (axios.isAxiosError<{ error?: string }>(error)) {
        setMessage(error.response?.data?.error ?? "Unable to sign in. Please try again.");
      } else {
        setMessage("Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-visual" aria-label="TrustForge platform overview">
        <div className="visual-topbar">
          <a className="brand" href="#" aria-label="TrustForge home">
            <span className="brand-icon"><ShieldCheck className="brand-mark" aria-hidden="true" /></span>
            <span>trustforge</span>
          </a>
          <span className="status-pill"><span className="status-dot" /> Systems operational</span>
        </div>

        <div className="visual-content">
          <div className="eyebrow"><span /> Secure by design</div>
          <h1>Build with confidence.<br /><em>Ship with trust.</em></h1>
          <p className="visual-copy">Your secure command center for building, monitoring, and scaling AI you can stand behind.</p>

          <div className="signal-card">
            <div className="signal-card-header">
              <div>
                <span className="card-label">Trust index</span>
                <strong>98.4<span>/100</span></strong>
              </div>
              <span className="trend">+12.8% <small>this month</small></span>
            </div>
            <div className="chart" aria-hidden="true">
              <div className="chart-grid" />
              <svg viewBox="0 0 420 112" preserveAspectRatio="none" fill="none">
                <defs>
                  <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#b7efc5" stopOpacity=".25" />
                    <stop offset="1" stopColor="#b7efc5" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 96C22 92 31 83 51 86s25-22 45-17 24 17 41 4 26-9 43-22 31 8 46-3 20-20 37-17 28 23 43 10 27-19 39-14 22 17 33 8 27-20 42-24v91H0V96Z" fill="url(#chartFill)" />
                <path d="M0 96C22 92 31 83 51 86s25-22 45-17 24 17 41 4 26-9 43-22 31 8 46-3 20-20 37-17 28 23 43 10 27-19 39-14 22 17 33 8 27-20 42-24" stroke="#b7efc5" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="420" cy="32" r="4" fill="#b7efc5" />
              </svg>
            </div>
            <div className="chart-axis"><span>01 Jun</span><span>08 Jun</span><span>15 Jun</span><span>22 Jun</span><span>Today</span></div>
          </div>
        </div>

        <div className="visual-footer"><span>© 2025 TrustForge</span><span>Privacy</span><span>Security</span><span>Help center <ArrowRight aria-hidden="true" /></span></div>
      </section>

      <section className="login-panel">
        <div className="mobile-brand brand"><span className="brand-icon"><ShieldCheck className="brand-mark" aria-hidden="true" /></span><span>trustforge</span></div>
        <div className="login-card">
          <div className="login-heading">
            <span className="welcome-label">MEMBER PORTAL</span>
            <h2>Welcome back</h2>
            <p>Sign in to continue to your workspace.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Work email</label>
            <div className="input-wrap">
              <Mail aria-hidden="true" />
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>

            <div className="label-row"><label htmlFor="password">Password</label><a href="#forgot">Forgot password?</a></div>
            <div className="input-wrap">
              <LockKeyhole aria-hidden="true" />
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button className="icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
            </div>

            <label className="remember"><input type="checkbox" /> <span>Keep me signed in for 30 days</span></label>
            <button className="submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing in..." : "Sign in"} {!isSubmitting && <ArrowRight aria-hidden="true" />}</button>
            {message && <p className="form-message" role="status">{message}</p>}
          </form>

          <div className="divider"><span>or continue with</span></div>
          <button className="sso-button" type="button"><span className="google-mark">G</span> Continue with Google</button>
          <p className="signup-copy">Need an account? <a href="#contact">Contact your workspace admin</a></p>
        </div>
        <p className="panel-footer">Protected by TrustForge <span>•</span> SOC 2 compliant infrastructure</p>
      </section>
    </main>
  );
}
