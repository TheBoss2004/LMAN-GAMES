import "../../lman.css";

export default function ReturnGameOverlay({ onClose }) {
  return (

    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white">Return this game?</p>
        <p className="s_title text-white">X</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="s_title place-self-start">
          Confirm that you have returned your rented game.
        </p>
        <p className="s_title place-self-start">
          The rental will be moved to your history.{" "}
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Cancel
        </button>

        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          Confirm return
        </button>
      </div>
    </section>
  );
}
