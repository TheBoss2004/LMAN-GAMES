import "../../lman.css";

export default function InsufficientStockOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white">Insufficient stock</p>
        <p className="s_title text-white">X</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="s_title place-self-start text-left">
          Some items in your cart are no longer available in the requested
          quantity.
        </p>
        <p className="xs_title place-self-start">
          Review your cart before checking out.
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          Understood
        </button>
      </div>
    </section>
  );
}
