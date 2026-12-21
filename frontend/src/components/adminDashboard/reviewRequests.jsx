import "../../lman.css";

export default function ReviewRequests({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-100 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="place-self-start">
        <p className="s_title text-white">Pending requests</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="l_title place-self-start">
          0
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Manage requests
        </button>
      </div>
    </section>
  );
}
