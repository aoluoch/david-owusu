/**
 * Authentication context for the admin area, backed by Supabase Auth.
 *
 * Signing in takes a password and a code from an authenticator app. This file
 * only decides what the browser shows: the database applies the same rules (see
 * `private.admin_status()`) to every read and write.
 */
/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ACTIVE_KEY, isSupabaseConfigured, supabase } from "./supabase";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  /** The one admin who can manage the others. */
  isOwner: boolean;
}

/** `mfaSetup` and `mfaCode`: the password was right, the second step remains. */
type AuthStatus = "loading" | "signedOut" | "mfaSetup" | "mfaCode" | "ready";

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  /** Why the visitor was signed out, shown on the sign-in page. */
  notice?: string;
}

interface AuthContextValue extends AuthState {
  loading: boolean;
  configured: boolean;
  login: (email: string, password: string) => Promise<void>;
  /** Start linking an authenticator app. */
  startMfaSetup: () => Promise<MfaSetup>;
  /** Finish either second step with a six-digit code. */
  verifyCode: (code: string, factorId?: string) => Promise<void>;
  logout: (notice?: string) => Promise<void>;
}

export interface MfaSetup {
  factorId: string;
  qrCode: string;
  secret: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const IDLE_LIMIT_MS = 30 * 60 * 1000;
const SIGNED_OUT: AuthState = { status: "signedOut", user: null };
const IDLE_NOTICE = "You were signed out after 30 minutes without activity.";

const markActive = () => localStorage.setItem(ACTIVE_KEY, String(Date.now()));
const isIdle = () => {
  const last = Number(localStorage.getItem(ACTIVE_KEY));
  return last > 0 && Date.now() - last > IDLE_LIMIT_MS;
};

const signOutHere = async () => {
  await supabase.auth.signOut({ scope: "local" });
  localStorage.removeItem(ACTIVE_KEY);
};

/** The authenticator app linked to this account, if there is one. */
export async function getVerifiedFactorId(): Promise<string | undefined> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw new Error("Could not check two-step sign-in. Try again.");
  return data.totp[0]?.id;
}

/** Check a six-digit code; on success the session counts as two-step. */
export async function submitCode(factorId: string, code: string) {
  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId,
    code: code.replace(/\s/g, ""),
  });
  if (error) {
    throw new Error(
      error.status === 429
        ? "Too many attempts. Please wait a moment and try again."
        : "That code is not right. Use the newest one in your app.",
    );
  }
}

/** Where the stored session, if any, stands. Verified with the server. */
async function loadState(): Promise<AuthState> {
  // Reads local storage only, so ordinary visitors trigger no auth requests.
  const { data: stored } = await supabase.auth.getSession();
  if (!stored.session) return SIGNED_OUT;
  if (isIdle()) {
    await signOutHere();
    return { ...SIGNED_OUT, notice: IDLE_NOTICE };
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return SIGNED_OUT;

  const { data: access, error: accessError } = await supabase.rpc("admin_status");
  if (accessError) throw new Error("Could not verify admin access. Try again.");

  const { id, email = "", user_metadata: meta } = data.user;
  if (access === "ok") {
    // Only decides what to show; the database checks again on every action.
    const { data: isOwner } = await supabase.rpc("is_owner");
    const name = typeof meta?.name === "string" ? meta.name : email;
    return {
      status: "ready",
      user: { id, email, name, isOwner: isOwner === true },
    };
  }
  if (access === "needs_mfa") {
    const linked = await getVerifiedFactorId();
    return { status: linked ? "mfaCode" : "mfaSetup", user: null };
  }
  await signOutHere();
  return {
    ...SIGNED_OUT,
    notice:
      access === "expired"
        ? "For security, please sign in again."
        : "This account does not have admin access.",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(
    isSupabaseConfigured ? { status: "loading", user: null } : SIGNED_OUT,
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;
    loadState()
      .catch(() => SIGNED_OUT)
      .then((next) => mounted && setState(next));

    // Covers sign-out in another tab and sessions that can no longer refresh.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setState((prev) => (prev.status === "signedOut" ? prev : SIGNED_OUT));
      }
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        error.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : error.code === "invalid_credentials"
            ? "Invalid email or password."
            : "Could not sign in. Please try again.",
      );
    }
    markActive();
    setState(await loadState());
  }, []);

  const startMfaSetup = useCallback(async (): Promise<MfaSetup> => {
    // Clear attempts that were started but never finished.
    const { data: factors } = await supabase.auth.mfa.listFactors();
    for (const factor of factors?.all ?? []) {
      if (factor.status === "unverified") {
        await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
    }
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Authenticator app",
      issuer: "David Owusu website",
    });
    if (error) throw new Error("Could not start the setup. Please try again.");
    return {
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    };
  }, []);

  const verifyCode = useCallback(async (code: string, factorId?: string) => {
    const id = factorId ?? (await getVerifiedFactorId());
    if (!id) throw new Error("Two-step sign-in is not set up yet.");
    await submitCode(id, code);
    markActive();
    setState(await loadState());
  }, []);

  const logout = useCallback(async (notice?: string) => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } finally {
      localStorage.removeItem(ACTIVE_KEY);
      setState({ ...SIGNED_OUT, notice });
    }
  }, []);

  // Sign out after a spell without activity, in any tab.
  const signedIn = state.status === "ready";
  useEffect(() => {
    if (!signedIn) return;
    let last = 0;
    const onActivity = () => {
      if (Date.now() - last < 15_000 || isIdle()) return;
      last = Date.now();
      markActive();
    };
    const check = () => {
      if (document.visibilityState === "visible" && isIdle()) {
        void logout(IDLE_NOTICE);
      }
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    events.forEach((name) =>
      window.addEventListener(name, onActivity, { passive: true }),
    );
    // A sleeping laptop pauses timers, so also check on return.
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 30_000);
    return () => {
      events.forEach((name) => window.removeEventListener(name, onActivity));
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [signedIn, logout]);

  const value = useMemo(
    () => ({
      ...state,
      loading: state.status === "loading",
      configured: isSupabaseConfigured,
      login,
      startMfaSetup,
      verifyCode,
      logout,
    }),
    [state, login, startMfaSetup, verifyCode, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
