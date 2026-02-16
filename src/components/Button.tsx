import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({ variant="primary", size="md", className="", ...props }: Props) {
  const base = "inline-flex items-center justify-center rounded-xl font-medium transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = size === "sm" ? "px-3 py-2 text-sm" : "px-4 py-2.5 text-sm";
  const variants =
    variant === "primary"
      ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow-glass"
      : variant === "danger"
        ? "bg-rose-500 hover:bg-rose-400 text-white"
        : "bg-transparent hover:bg-white/10 border border-white/15";
  return <button className={`${base} ${sizes} ${variants} ${className}`} {...props} />;
}
