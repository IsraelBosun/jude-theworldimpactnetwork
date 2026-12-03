"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-[#173574] mb-1">TMMF Admin</h1>
      <p className="text-sm text-gray-500 mb-6">Enter the admin password to view sign-ups.</p>
      <div className="relative mb-4">
        <input
          type={show ? "text" : "password"}
          name="password"
          required
          autoFocus
          placeholder="Password"
          className="w-full rounded-2xl border border-gray-300 pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-500 hover:text-[#173574]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <line x1="3" y1="3" x2="21" y2="21" />}
          </svg>
        </button>
      </div>
      {state?.error && <p className="text-sm text-red-600 mb-4">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-[#D4AF37] text-black font-semibold py-3 disabled:opacity-60"
      >
        {pending ? "Checking..." : "Sign in"}
      </button>
    </form>
  );
}
