"use client";

import { useState, type InputHTMLAttributes } from "react";
import { CheckIcon, EyeIcon, EyeOffIcon, LockIcon, UserIcon, XIcon } from "./Icons";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  label: string;
  kind: "username" | "password";
  hint?: string;
  /** Server error shown under the field, e.g. wrong password. */
  error?: string;
  /** Live checklist. Rules must mirror what the server action enforces. */
  rules?: { label: string; test: (value: string) => boolean }[];
};

export function AuthField({ id, label, kind, hint, error, rules, ...input }: Props) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const Icon = kind === "password" ? LockIcon : UserIcon;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#111817]">
        {label}
      </label>
      <div className="relative mt-1">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5C6663]" />
        <input
          id={id}
          type={kind === "password" && !visible ? "password" : "text"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : rules ? `${id}-rules` : undefined}
          className={`w-full rounded-lg border border-[#8A938F] bg-white py-2.5 pl-10 text-base text-[#111817] placeholder:text-[#6B7471] ${kind === "password" ? "pr-11" : "pr-3"}`}
          {...input}
        />
        {kind === "password" && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            aria-pressed={visible}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#3F4947] hover:bg-[#F0F2EF]"
          >
            {visible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-2 text-sm font-medium text-rose-700">
          <XIcon className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      {rules && value !== "" && (
        <ul id={`${id}-rules`} className="mt-2 space-y-1 text-sm">
          {rules.map((rule) => {
            const state = rule.test(value) ? "pass" : "fail";
            return (
              <li
                key={rule.label}
                className={`flex items-center gap-2 ${
                  state === "pass" ? "text-emerald-800" : "text-rose-700"
                }`}
              >
                {state === "pass" ? (
                  <CheckIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <XIcon className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {rule.label}
                  <span className="sr-only">
                    {state === "pass" ? " ผ่านแล้ว" : " ยังไม่ผ่าน"}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-[#5C6663]">
          {hint}
        </p>
      )}
    </div>
  );
}
