import { useState } from "react";
import { Link, Navigate, useLocation, type Path } from "react-router-dom";
import { PageLoader } from "../components/ui/PageLoader";
import { useAuth, type MfaSetup } from "../lib/AuthContext";
import { useSeo } from "../lib/seo";
import {
  AuthForm,
  AuthScreen,
  CodeField,
  PasswordField,
} from "./components/AuthScreen";
import { Field, Input, Notice } from "./components/ui";

function StartOver() {
  const { logout } = useAuth();
  return (
    <button
      type="button"
      onClick={() => void logout()}
      className="mt-5 text-sm font-medium text-royal"
    >
      <span className="link-line">Use a different account</span>
    </button>
  );
}

function CredentialsStep() {
  const { login, notice } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const message =
    notice ?? (location.state as { message?: string } | null)?.message;

  return (
    <AuthScreen title="Sign in">
      {message && <Notice className="mb-5">{message}</Notice>}
      <AuthForm submitLabel="Sign in" onSubmit={() => login(email, password)}>
        <Field label="Email">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </Field>
        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
      </AuthForm>
      <Link
        to="/admin/reset-password"
        className="mt-5 inline-block text-sm font-medium text-royal"
      >
        <span className="link-line">Forgot password?</span>
      </Link>
    </AuthScreen>
  );
}

function CodeStep() {
  const { verifyCode } = useAuth();
  const [code, setCode] = useState("");
  return (
    <AuthScreen
      title="Enter your code"
      description="Open your authenticator app and type the code shown for this website."
    >
      <AuthForm submitLabel="Continue" onSubmit={() => verifyCode(code)}>
        <CodeField value={code} onChange={setCode} />
      </AuthForm>
      <StartOver />
    </AuthScreen>
  );
}

function SetupStep() {
  const { startMfaSetup, verifyCode } = useAuth();
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [code, setCode] = useState("");

  if (!setup) {
    return (
      <AuthScreen
        title="Set up two-step sign-in"
        description="Your password alone is not enough to open this admin. You also need a code from an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or 1Password. Install one, then continue."
      >
        <AuthForm
          submitLabel="I have an app, continue"
          onSubmit={async () => setSetup(await startMfaSetup())}
        />
        <StartOver />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Scan this code"
      description="In your authenticator app, add an account and scan this picture. Then type the 6-digit code it shows."
    >
      <img
        src={setup.qrCode}
        alt="QR code for your authenticator app"
        width={176}
        height={176}
        className="mb-5 h-44 w-44 border border-navy/15 bg-white p-2"
      />
      <details className="mb-5 text-sm text-slate-600">
        <summary className="cursor-pointer font-medium text-royal">
          Can’t scan it?
        </summary>
        <p className="mt-2">Type this key into the app instead:</p>
        <code className="mt-1 block select-all break-all text-navy">
          {setup.secret}
        </code>
      </details>
      <AuthForm
        submitLabel="Finish setup"
        onSubmit={() => verifyCode(code, setup.factorId)}
      >
        <CodeField value={code} onChange={setCode} />
      </AuthForm>
      <StartOver />
    </AuthScreen>
  );
}

export function AdminLogin() {
  const { status } = useAuth();
  const location = useLocation();

  useSeo({
    title: "Admin Sign In",
    description: "Private website administration sign-in.",
    path: "/admin/login",
    noindex: true,
  });

  // Only set by RequireAuth, so it is always a page of this site.
  const target = (location.state as { from?: Partial<Path> } | null)?.from;
  const from = target?.pathname
    ? `${target.pathname}${target.search ?? ""}`
    : "/admin";

  switch (status) {
    case "loading":
      return <PageLoader variant="fullscreen" label="Loading" />;
    case "ready":
      return <Navigate to={from} replace />;
    case "mfaSetup":
      return <SetupStep />;
    case "mfaCode":
      return <CodeStep />;
    default:
      return <CredentialsStep />;
  }
}
