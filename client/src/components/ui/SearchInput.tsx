import { InputHTMLAttributes, useEffect, useState } from "react";

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  isDebouncing?: boolean;
}

export function SearchInput({ value, onChange, isDebouncing, className = "", ...props }: SearchInputProps) {
  const [autoDebouncing, setAutoDebouncing] = useState(false);

  useEffect(() => {
    if (isDebouncing !== undefined) return;
    if (!value) {
      setAutoDebouncing(false);
      return;
    }
    setAutoDebouncing(true);
    const timer = window.setTimeout(() => setAutoDebouncing(false), 300);
    return () => window.clearTimeout(timer);
  }, [value, isDebouncing]);

  const showSpinner = isDebouncing ?? autoDebouncing;

  return (
    <div className="search-wrap">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`search-input ${className}`}
        {...props}
      />
      {showSpinner && (
        <span className="search-spinner">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        </span>
      )}
    </div>
  );
}
