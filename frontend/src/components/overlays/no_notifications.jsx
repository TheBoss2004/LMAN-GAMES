import "../../lman.css";

export default function noNotificationsOverlay({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-150 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="flex flex-row justify-between">
        <p className="s_title text-white self-center">Notifications</p>
        <p className="s_title text-white ">X</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="s_title place-self-center">
You have no new notifications.
        </p>
        <p className="xs_title place-self-center">
          Updates about your game requests appear here.{" "}
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg- p-3 rounded-xl bg-controls-bg">
          Understood
        </button>
      </div>
    </section>
  );
}
