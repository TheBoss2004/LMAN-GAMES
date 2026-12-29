import "../../lman.css";

export default function RentedGameCard({ onClose }) {
  return (
    <section className="flex flex-col place-content-between bg-overlay-bg w-100 h-75 rounded-(--radius-card) gap-3 pb-5">
      <div className="bg-green-500 h-full w-full col-span-2 rounded-t-(--radius-card)"></div>
      <div className="mx-5 flex flex-col gap-2">
        <div className="flex flex-row place-content-between">
          <div className="flex flex-col place-items-start gap-3">
            <p className="m_title text-white">Game Name</p>
            <p>Platform</p>
            <p>Rental Date</p>
          </div>
          <p className="place-self-center text-brand-primary">X Days left</p>
        </div>

        <div className="bg-brand-primary w-full col-span-2 h-2 rounded-full"></div>

        <div className="flex flex-row gap-2 justify-between w-auto">
          <button className="text-white place-content-center w-full bg-controls-bg p-2 rounded-xl">
            Return games
          </button>

          <button className="text-black place-content-center w-full bg-brand-primary p-2 rounded-xl">
            Extend rental
          </button>
        </div>
      </div>
    </section>
  );
}
