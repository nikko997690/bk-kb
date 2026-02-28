import React from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, Props>(({ className = "", ...props }, ref) => {
  return (
    <input
      ref={ref}
      {...props}
      className={`w-full rounded-md border px-3 py-2 bg-transparent placeholder:text-slate-400 ${className}`}
    />
  );
});

Input.displayName = "Input";

export default Input;
