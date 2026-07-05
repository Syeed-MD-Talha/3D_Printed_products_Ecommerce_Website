import { useEffect } from "react";

export default function Alert({ type, message, onClose }) {
  useEffect(() => {
    if (!message || !onClose) return;

    const timer = setTimeout(() => {
      onClose();
    }, 2000);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const styles =
    type === "success"
      ? "bg-surface-container-low border-secondary text-on-secondary-container"
      : "bg-error-container border-error text-on-error-container";

  return (
    <div
      className={`container-aethera my-4 p-4 border ${styles} flex justify-between items-center`}
    >
      <span className="font-body-md text-body-md">{message}</span>
      {onClose && (
        <button onClick={onClose} className="material-symbols-outlined hover:opacity-70">
          close
        </button>
      )}
    </div>
  );
}
