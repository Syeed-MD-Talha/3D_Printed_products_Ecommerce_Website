import { useRef, useEffect } from "react";

export default function AutoResizeTextarea({ value, onChange, placeholder, className = "", required = false }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      rows={1}
      className={
        "min-h-[80px] resize-none overflow-hidden input-border-only " + className
      }
    />
  );
}
