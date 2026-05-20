"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") ?? "/";
  const { signIn, signUp } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const fn = mode === "login" ? signIn : signUp;
    const { error: err } = await fn(email, password);

    setBusy(false);
    if (err) {
      setError(err.message);
    } else {
      router.push(redirect);
      router.refresh();
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-xl font-bold text-airline-navy">
        {mode === "login" ? "Sign in" : "Create account"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs text-gray-600">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-gray-600">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-airline-blue py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-500">
        {mode === "login" ? (
          <>
            No account?{" "}
            <button type="button" onClick={() => setMode("signup")} className="text-airline-blue">
              Sign up
            </button>
          </>
        ) : (
          <>
            Have an account?{" "}
            <button type="button" onClick={() => setMode("login")} className="text-airline-blue">
              Sign in
            </button>
          </>
        )}
      </p>

      <Link href="/" className="mt-6 block text-center text-xs text-gray-400 hover:text-gray-600">
        Back to home
      </Link>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Loading...</p>}>
      <LoginForm />
    </Suspense>
  );
}
