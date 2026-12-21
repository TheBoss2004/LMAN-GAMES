import "../../lman.css";

export default function ZeroOne_CatalogueTitles({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-100 rounded-(--radius-card) p-(--padding-card) gap-3 h-75 py-5">
      <div className="place-self-start">
        <p className="s_title text-white">Catalogue Titles</p>
      </div>


      <div className="flex flex-col gap-2 justify-between w-auto pt-5">

        <p className="s_text place-self-start text-white">
          Manage titles, prices and avaialbility.
        </p>

        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Manage games
        </button>
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          View inventory
        </button>
      </div>
    </section>
  );
}
