export default function Select({ label, value, onChange, children, disabled = false }) {
    return (
        <label className="flex flex-col gap-2 m_font text-text-secondary">
            {label}
            <div className="relative">
                <select
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    className="h-12 w-full appearance-none rounded-lg border border-borders-primary bg-controls-bg pl-4 pr-10 text-text-primary"
                >
                    {children}
                </select>
                <img src="/dropdown_arrow.svg" alt="" className="pointer-events-none absolute right-[18px] top-1/2 -translate-y-1/2" />
            </div>
        </label>
    );
}
