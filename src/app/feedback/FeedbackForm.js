"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { feedbackData } from "@/lib/data";
import CityScene from "./CityScene";

const steps = [
  { title: "How has the year with us been?", hint: "Think of every meeting, call and conversation in 2026." },
  { title: "What has it changed in your life?", hint: "Pick what fits, or tell us in your own words. Small wins count." },
  { title: "Which part do you enjoy most?", hint: "The things you look forward to, so we keep doing them." },
  { title: "What should we do better?", hint: "Be honest. This is the part that shapes 2027." },
  { title: "Who is this from?", hint: "Leave your name out if you prefer. We read every response either way." },
];

const empty = {
  rating: 0,
  attended: [],
  impact_areas: [],
  impact_story: "",
  favourite_parts: [],
  favourite_reason: "",
  improvements: "",
  next_year_topics: "",
  name: "",
  contact: "",
  share_permission: feedbackData.shareOptions[0],
};

// Returns what is missing on a step, or an empty string when it is complete.
function missing(step, form) {
  if (step === 0 && !form.rating) return "Tap a bar to rate the year.";
  if (step === 1 && !form.impact_areas.length && !form.impact_story.trim())
    return "Pick at least one, or write a line or two.";
  if (step === 2 && !form.favourite_parts.length && !form.favourite_reason.trim())
    return "Pick at least one, or write a line or two.";
  return "";
}

export default function FeedbackForm() {
  const [form, setForm] = useState(empty);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  const done = status === "success";
  const last = step === steps.length - 1;

  // On each new step, go back to the top and move focus to the new question.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, done]);

  const set = (key, value) => {
    setError("");
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const goTo = (next) => {
    setError("");
    setStep(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;

    const problem = missing(step, form);
    if (problem) return setError(problem);
    if (!last) return goTo(step + 1);

    setError("");
    setStatus("loading");

    // Lists are stored as readable text so they show cleanly on /admin and in the CSV.
    const row = Object.fromEntries(
      Object.entries(form).map(([key, value]) => {
        if (Array.isArray(value)) return [key, value.join(", ") || null];
        if (typeof value === "string") return [key, value.trim() || null];
        return [key, value];
      })
    );

    try {
      if (!supabase) throw new Error("Supabase is not configured");
      const { error: dbError } = await supabase.from(feedbackData.table).insert([row]);
      if (dbError) throw dbError;
      setStatus("success");
    } catch (err) {
      console.error("Feedback error:", err);
      setStatus("idle");
      setError("Your feedback did not send. Your answers are still here, so please check your connection and try again.");
    }
  };

  const level = done ? 1 : step === 0 ? form.rating * 0.05 : 0.25 + step * 0.15;

  return (
    <main className="mt-20 flex flex-col lg:flex-row bg-white">
      {/* Scene */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0A1B40] to-dark aspect-[2/1] lg:aspect-auto lg:w-[45%] lg:h-[calc(100vh-5rem)] lg:sticky lg:top-20 text-white">
        <CityScene level={level} />
        <div className="relative p-6 sm:p-10 lg:p-16">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-[0.95] tracking-tight">
            Your 2026<br />with <span className="text-gold">TMMF</span>
          </h1>
          <p className="hidden lg:block mt-6 max-w-sm text-white/80 leading-relaxed">
            A few honest answers about the year behind us, to help build the one ahead. Watch the city wake up as you go.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 min-w-0 flex justify-center px-6 sm:px-10 lg:px-16 pt-6 lg:pt-16">
        <div className="w-full max-w-xl">
          {done ? (
            <div className="py-10 lg:py-24 animate-fade-up">
              <h2 ref={headingRef} tabIndex={-1} className="text-4xl sm:text-5xl font-black tracking-tight text-dark outline-none text-balance">
                Thank you{form.name.trim() ? `, ${form.name.trim().split(/\s+/)[0]}` : ""}.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-gray-600">
                Your feedback is in. We will read it as we plan 2027, and we are grateful you walked this year with us.
              </p>
              <Link href="/" className="mt-10 inline-flex min-h-14 items-center rounded-full bg-dark px-8 font-bold text-white transition-colors hover:bg-gold hover:text-black">
                Back to TMMF
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <Progress step={step} />

              <div key={step} className="animate-fade-up pb-10">
                <h2 ref={headingRef} tabIndex={-1} className="text-3xl sm:text-4xl font-black tracking-tight text-dark outline-none text-balance">
                  {steps[step].title}
                </h2>
                <p className="mt-2 mb-6 sm:mt-3 sm:mb-8 text-gray-600 leading-relaxed">{steps[step].hint}</p>

                <div className="space-y-9">
                  {step === 0 && (
                    <>
                      <Rating value={form.rating} onChange={(v) => set("rating", v)} />
                      <Choices legend="What were you part of?" options={feedbackData.attended} value={form.attended} onChange={(v) => set("attended", v)} />
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <Choices legend="I have grown in" options={feedbackData.impactAreas} value={form.impact_areas} onChange={(v) => set("impact_areas", v)} />
                      <TextArea label="Tell us the story" placeholder="Before TMMF I was... Now I..." value={form.impact_story} onChange={(v) => set("impact_story", v)} rows={5} />
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <Choices legend="I look forward to" options={feedbackData.favouriteParts} value={form.favourite_parts} onChange={(v) => set("favourite_parts", v)} />
                      <TextArea label="What makes it special?" placeholder="A moment, a session, a person you met" value={form.favourite_reason} onChange={(v) => set("favourite_reason", v)} />
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <TextArea label="What could be better?" placeholder="Timing, format, communication, anything" value={form.improvements} onChange={(v) => set("improvements", v)} rows={5} />
                      <TextArea label="What would you love to see in 2027?" placeholder="Topics, speakers, meetups, ideas" value={form.next_year_topics} onChange={(v) => set("next_year_topics", v)} />
                    </>
                  )}
                  {step === 4 && (
                    <>
                      <TextInput label="Your name" autoComplete="name" maxLength={120} value={form.name} onChange={(v) => set("name", v)} />
                      <TextInput label="Email or WhatsApp number" hint="Only if you are happy for us to follow up." maxLength={200} value={form.contact} onChange={(v) => set("contact", v)} />
                      <Choices single legend="May we share your words with others?" options={feedbackData.shareOptions} value={[form.share_permission]} onChange={([v]) => set("share_permission", v)} />
                    </>
                  )}
                </div>
              </div>

              {/* Stays within thumb reach on phones */}
              <div className="sticky bottom-0 z-10 -mx-6 sm:mx-0 border-t border-gray-200 bg-white px-6 sm:px-0 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <p role="alert" className={error ? "mb-3 text-sm font-medium text-red-700" : ""}>{error}</p>
                <div className="flex gap-3">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      disabled={status === "loading"}
                      className="min-h-14 rounded-full border border-gray-300 px-6 font-bold text-dark transition-colors hover:border-dark disabled:opacity-50"
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="min-h-14 flex-1 rounded-full bg-gold px-6 font-bold text-black transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                  >
                    {status === "loading" ? "Sending..." : last ? "Send feedback" : "Continue"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

function Progress({ step }) {
  return (
    <div className="mb-6 sm:mb-8 flex items-center gap-4">
      <div className="flex flex-1 gap-1.5" aria-hidden="true">
        {steps.map((s, i) => (
          <span key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-gold" : "bg-gray-200"}`} />
        ))}
      </div>
      <span className="text-sm font-medium tabular-nums text-gray-600">
        <span className="sr-only">Step </span>{step + 1} of {steps.length}
      </span>
    </div>
  );
}

// Five rising towers. Everything up to the chosen one lights up.
function Rating({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Rate the year from 1 to 5</legend>
      <div className="grid grid-cols-5 items-end gap-2 sm:gap-3">
        {feedbackData.ratings.map((label, i) => {
          const n = i + 1;
          const lit = n <= value;
          return (
            <label
              key={label}
              style={{ height: `${48 + i * 15}px` }}
              className={`flex cursor-pointer items-end justify-center rounded-t-xl pb-3 text-xl font-black transition-colors duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-dark ${
                lit ? "bg-gold text-black" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} aria-label={`${n}, ${label}`} className="sr-only" />
              {n}
            </label>
          );
        })}
      </div>
      <div className="flex min-h-12 items-center justify-between border-t-2 border-dark text-sm text-gray-600">
        {value ? (
          <span className="text-lg font-bold text-dark">{feedbackData.ratings[value - 1]}</span>
        ) : (
          <>
            <span>{feedbackData.ratings[0]}</span>
            <span>{feedbackData.ratings[4]}</span>
          </>
        )}
      </div>
    </fieldset>
  );
}

function Choices({ legend, options, value, onChange, single }) {
  const toggle = (option) => {
    if (single) return onChange([option]);
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  };
  return (
    <fieldset>
      <legend className="mb-3 font-bold text-dark">
        {legend}
        {!single && <span className="font-normal text-gray-600"> (pick any)</span>}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const on = value.includes(option);
          return (
            <label
              key={option}
              className={`relative flex min-h-12 cursor-pointer select-none items-center rounded-2xl border px-4 py-2.5 text-[15px] font-medium transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold ${
                on ? "border-dark bg-dark text-white" : "border-gray-300 bg-white text-dark hover:border-dark"
              }`}
            >
              <input type={single ? "radio" : "checkbox"} name={legend} checked={on} onChange={() => toggle(option)} className="sr-only" />
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// 16px text stops iOS from zooming the page when a field is focused.
const fieldClass =
  "w-full rounded-2xl border border-gray-300 bg-white px-4 py-3.5 text-base text-dark placeholder-gray-500 transition focus:border-dark focus:outline-none focus:ring-3 focus:ring-gold/40";

function TextArea({ label, value, onChange, placeholder, rows = 4 }) {
  return (
    <label className="block">
      <span className="mb-3 block font-bold text-dark">
        {label} <span className="font-normal text-gray-600">(optional)</span>
      </span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} maxLength={3000} className={`${fieldClass} resize-y`} />
    </label>
  );
}

function TextInput({ label, hint, value, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mb-3 block font-bold text-dark">
        {label} <span className="font-normal text-gray-600">(optional)</span>
        {hint && <span className="mt-1 block text-sm font-normal text-gray-600">{hint}</span>}
      </span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={fieldClass} {...props} />
    </label>
  );
}
