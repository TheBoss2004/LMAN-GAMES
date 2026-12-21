import "../../lman.css";

export default function CatalogueTitles({ onClose }) {
  return (
    <section className="flex flex-col bg-overlay-bg w-100 rounded-(--radius-card) p-(--padding-card) gap-10">
      <div className="place-self-start">
        <p className="s_title text-white">Catalogue Titles</p>
      </div>
      <div className="flex flex-col gap-2 text-taupe-300">
        <p className="l_title place-self-start">
          100
        </p>
      </div>

      <div className="flex flex-row gap-2 justify-between w-auto border-t-2 pt-5">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Browse games
        </button>
      </div>
    </section>
  );
}
