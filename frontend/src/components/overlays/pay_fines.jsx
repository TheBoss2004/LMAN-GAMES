import "../../lman.css";

export default function PayFinesOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white">Pay fines</p>
        <p className="s_title text-white">X</p>
      </div>
      <div className="flex flex-col gap-2  p-3 rounded-xl">
        <p className="s_title ">Outstanding fines</p>
        <p className="s_title text-taupe-300">60kr</p>
        <p className="xs_title">
          20 kr. per overdue day, capped at the game purchase price.
        </p>
        <p className="xs_title">Demo payment — no real transaction. </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Close
        </button>

        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          Pay fine
        </button>
      </div>
    </section>
  );
}
