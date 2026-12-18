import arrowDown from "../../assets/icons/arrow-down.svg";

export default function select ({label, value, onChange, children}){
    return (
        <label lassName="text-xs text-muted">
            {label}
            <div className="relative mt-2">
                <select 
                value={value}
                onChange={onChange}
                className="h-12 w-full appearance-none rounded-lg border border-line bg-control px-3 text-sm text-ink">

            {children}

        </select>
            <img src={arrowDown} alt="" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
        </label>
    );
}