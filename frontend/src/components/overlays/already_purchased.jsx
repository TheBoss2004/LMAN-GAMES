import "../../lman.css";

export default function AlreadyPurchasedOverlay({ onClose }) {
  return (
    // <div className="fixed inset-0 flex items-center justify-center z-50">
    //   <div
    //     className="absolute inset-0 bg-black opacity-50"
    //     onClick={onClose}
    //   ></div>
    //   <div className="bg-bg-primary p-8 rounded-lg z-10">
    //     <p className="text-text-primary">
    //       You have already purchased this game.
    //     </p>
    //   </div>
    // </div>

    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white">Already Purchased</p>
        <p className="s_title text-white">X</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="s_title place-self-start">
          You already own this game on the selected platform.
        </p>
        <p className="s_title place-self-start">
          Do you still want to continue?{" "}
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Cancel
        </button>

        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          Continue anyway
        </button>
      </div>
    </section>
  );
}
