import "../../lman.css";

export default function BuyConfirmationOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <div className="flex flex-row place-items-center gap-2">
          <img src="/checkmark.svg" alt="Checkmark" className="h-10" />
          <p className="s_title text-white">Added to your cart</p>
        </div>
        <p className="s_title text-white">X</p>
      </div>

      <div className="flex flex-row gap-2 text-taupe-300 h-35">
        <div className="grid grid-cols-2 gap-2">
          <div className="w-full h-auto bg-gray-300"></div>
          <div className="place-items-start">
            <p>Title</p>
            <p>Console * Action</p>
          </div>
        </div>

        <div className="flex flex-row">
          <h1 className="place-self-end end">500KR</h1>
        </div>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Continue shopping
        </button>

        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          View cart
        </button>
      </div>
    </section>
  );
}
