import "../../lman.css";

export default function RentConfirmationOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <div className="flex flex-row place-items-center gap-2">
          <img src="/checkmark.svg" alt="Checkmark" className="h-20" />
          <p className="s_title text-white">Added to your cart</p>
        </div>
        <p className="s_title text-white">X</p>
      </div>

      <div className="grid grid-cols-4 gap-2 h-35">
        <div className=" flex flex-row text-taupe-300 col-span-3 gap-3">
          <div className="flex-1 h-full bg-gray-300"></div>
          <div className="place-items-start">
            <p>Title</p>
            <p>Console * Action * X Days</p>
          </div>
        </div>

        <div className="place-self-end col-4">
          <p className="place-self-end end l_title text-brand-primary">29KR</p>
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
