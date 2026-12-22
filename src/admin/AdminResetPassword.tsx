import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageLoader } from "../components/ui/PageLoader";
import { getVerifiedFactorId, submitCode } from "../lib/AuthContext";
import { useSeo } from "../lib/seo";
import {
  RESET_PASSWORD_PATH,
  authLinkFailed,
  forgetSetupToken,
  isSupabaseConfigured,
  setupToken,
  supabase,
} from "../lib/supabase";
import {
  AuthForm,
  AuthScreen,
  CodeField,
  PasswordField,
} from "./components/AuthScreen";
import { Field, Input, Notice } from "./components/ui";

const MIN_PASSWORD_LENGTH = 12;

type Step =
  | { name: "loading" }
  | { name: "setup"; token: string }
  | { name: "request" }
  | { name: "sent" }
  | { name: "code"; factorId: string }
  | { name: "password" };

/** The step to show: an emailed link opens a session marked as such. */
async function firstStep(): Promise<Step> {
  if (setupToken) return { name: "setup", token: setupToken };
  if (!isSupabaseConfigured) return { name: "request" };
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const viaEmail = data?.currentAuthenticationMethods.some((entry) =>
    ["otp", "recovery", "magiclink"].includes(
      typeof entry === "string" ? entry : entry.method,
    ),
  );
  if (!data || !viaEmail) return { name: "request" };
  if (data.currentLevel === "aal2") return { name: "password" };
  const factorId = await getVerifiedFactorId();
  return factorId ? { name: "code", factorId } : { name: "password" };
}

function BackToSignIn() {
  return (
    <Link
      to="/admin/login"
      className="mt-5 inline-block text-sm font-medium text-royal"
    >
      <span className="link-line">Back to sign in</span>
    </Link>
  );
}

export function AdminResetPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>({ name: "loading" });
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");

  useSeo({
    title: "Reset Admin Password",
    description: "Private website administration sign-in.",
    path: RESET_PASSWORD_PATH,
    noindex: true,
  });

  useEffect(() => {
    let mounted = true;
    firstStep()
      .catch((): Step => ({ name: "request" }))
      .then((next) => mounted && setStep(next));
    return () => {
      mounted = false;
    };
  }, []);

  const requestLink = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${RESET_PASSWORD_PATH}`,
    });
    if (error?.status === 429) {
      throw new Error("Too many requests. Please wait an hour and try again.");
    }
    if (error) throw new Error("Could not send the email. Please try again.");
    setStep({ name: "sent" });
  };

  const openSetupLink = async (token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: "recovery",
    });
    if (error?.code === "otp_expired") {
      throw new Error(
        "This link has expired or was already used. Ask the site owner for a new one.",
      );
    }
    if (error) throw new Error("Could not open the link. Please try again.");
    forgetSetupToken();
    setStep({ name: "password" });
  };

  const savePassword = async () => {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (password !== repeat) throw new Error("The two passwords do not match.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      throw new Error(
        error.code === "same_password"
          ? "Choose a password you have not used here before."
          : error.code === "weak_password"
            ? "That password is too easy to guess. Try a longer one."
            : "Could not save the password. Ask for a new link and try again.",
      );
    }
    // Ends every session, including anyone else's who had the old password.
    await supabase.auth.signOut({ scope: "global" });
    navigate("/admin/login", {
      replace: true,
      state: { message: "Password saved. Sign in with your new password." },
    });
  };

  switch (step.name) {
    case "loading":
      return <PageLoader variant="fullscreen" label="Loading" />;

    case "setup":
      return (
        <AuthScreen
          title="Set up your admin access"
          description="Choose a password, then sign in and link an authenticator app on your phone. You need both every time you sign in."
        >
          <AuthForm
            submitLabel="Continue"
            onSubmit={() => openSetupLink(step.token)}
          />
        </AuthScreen>
      );

    case "request":
      return (
        <AuthScreen
          title="Reset your password"
          description="Enter your admin email and we will send you a link to choose a new password."
        >
          {authLinkFailed && (
            <Notice tone="error" className="mb-5">
              That link has expired or was already used. Ask for a new one.
            </Notice>
          )}
          <AuthForm submitLabel="Send the link" onSubmit={requestLink}>
            <Field label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </Field>
          </AuthForm>
          <BackToSignIn />
        </AuthScreen>
      );

    // Worded the same whether or not the account exists.
    case "sent":
      return (
        <AuthScreen
          title="Check your email"
          description={`If ${email} belongs to an admin, a link is on its way. It works once and expires after an hour. Look in spam if you do not see it.`}
        >
          <BackToSignIn />
        </AuthScreen>
      );

    case "code":
      return (
        <AuthScreen
          title="Enter your code"
          description="Before you change the password, type the code from your authenticator app."
        >
          <AuthForm
            submitLabel="Continue"
            onSubmit={async () => {
              await submitCode(step.factorId, code);
              setStep({ name: "password" });
            }}
          >
            <CodeField value={code} onChange={setCode} />
          </AuthForm>
        </AuthScreen>
      );

    case "password":
      return (
        <AuthScreen title="Choose a new password">
          <AuthForm submitLabel="Save password" onSubmit={savePassword}>
            <PasswordField
              label="New password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters. A few unrelated words work well.`}
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
            />
            <PasswordField
              label="Repeat new password"
              value={repeat}
              onChange={setRepeat}
              autoComplete="new-password"
            />
          </AuthForm>
        </AuthScreen>
      );
  }
}
