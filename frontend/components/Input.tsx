import { clsx } from "clsx";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx("h-11 w-full rounded-md border border-black/10 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-mint/10", className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={clsx("h-11 w-full rounded-md border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-mint focus:ring-4 focus:ring-mint/10", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx("min-h-24 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-mint/10", className)} {...props} />;
}
