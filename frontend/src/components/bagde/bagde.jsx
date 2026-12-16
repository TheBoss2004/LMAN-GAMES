export default function Badge({ children }) {
  const isWarning = children.includes("left");

  return (
    <span
      className={`text-xs px-2 py-1 rounded-full ${
        isWarning
          ? "text-[#f3cf80] bg-[var(--bg-control)]"
          : "text-[#b7f45a] bg-[#303e22]"
      }`}
    >
      {children}
    </span>
  );
}