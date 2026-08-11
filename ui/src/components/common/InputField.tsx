import React, { InputHTMLAttributes, ReactNode } from "react"

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon?: ReactNode
  error?: string
}

/**
 * Refined InputField component for a "pixel-perfect" match.
 * Specifically handles the light cyan tint, the very subtle label contrast, and lack of borders.
 */
const InputField: React.FC<InputFieldProps> = ({
  label,
  icon,
  error,
  id,
  className = "",
  ...props
}) => {
  return (
    <div className={`space-y-1.5 w-full ${className}`}>
      <label
        htmlFor={id}
        className="text-[12px] font-medium text-slate-400 ml-1"
      >
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none text-slate-400">
            {React.cloneElement(icon as React.ReactElement, {
              size: 18,
              strokeWidth: 1.5,
            })}
          </div>
        )}
        <input
          id={id}
          style={{ backgroundColor: "#F4F6F8" }}
          className={`
    block w-full py-3 border-none rounded-xl 
    placeholder-slate-300 text-slate-700
    ${icon ? "pl-12" : "px-5"}
    focus:ring-2 focus:ring-brand-cyan/20 outline-none
    transition-all duration-300
    ${error ? "ring-2 ring-red-400/30 bg-red-50" : ""}
  `}
          {...props}
        />
      </div>
      {error && (
        <span className="text-[11px] text-red-500 font-medium ml-1">
          {error}
        </span>
      )}
    </div>
  )
}

export default InputField
