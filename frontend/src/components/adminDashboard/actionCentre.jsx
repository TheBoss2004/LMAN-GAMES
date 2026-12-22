import "../../lman.css";

export default function ActionCentre({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-200 rounded-(--radius-card) p-(--padding-card) gap-3 h-65 py-5">
      <div className="place-self-start flex flex-row gap-2 place-items-center">
        <p className="s_title text-white">Action centre</p>
        <p className="s_text place-self-center">Demo overview</p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto pt-5 place-content-between">
        <div className="flex flex-row gap-5">
          <p className="s_text place-self-start text-white">
            New game requests
          </p>
          <p className="s_text place-self-start">
            Review customer suggestions.
          </p>
        </div>

        <button className="text-white place-content-center w-auto bg-controls-bg py-3 px-10 rounded-xl">
          Review requests
        </button>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto pt-5 place-content-between">
        <div className="flex flex-row gap-5">
          <p className="s_text place-self-start text-white">
            Unavailable games
          </p>
          <p className="s_text place-self-start">
            View purhcase and rental availability.
          </p>
        </div>

        <button className="text-white place-content-center w-auto bg-controls-bg py-3 px-11 rounded-xl">
          View inventory
        </button>
      </div>
    </section>
  );
}
