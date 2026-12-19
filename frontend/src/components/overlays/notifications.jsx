import "../../lman.css";

export default function NotificationsOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white">Notifications</p>
        <p className="s_title text-white">X</p>
      </div>
      <div className="flex flex-col gap-2 bg-controls-bg p-3 rounded-xl">
        <p className="s_title text-taupe-300">Game request approved</p>
        <div className="flex flex-row gap-2 place-self-center">
          <p className="s_title">GTA VI</p>
          <p className="s_title">* PC</p>
        </div>
        <p className="s_title">The rental has been approved </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Close
        </button>

        <button className="text-black place-content-center w-full bg-brand-primary p-3 rounded-xl">
          Mark as read
        </button>
      </div>
    </section>
  );
}
