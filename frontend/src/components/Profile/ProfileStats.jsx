import "../../lman.css";

export default function ProfileStats({ onClose }) {
  return (
    <section className="flex flex-row place-content-between bg-overlay-bg w-full rounded-(--radius-card) p-(--padding-card) gap-3 h-auto py-5">
      <div className="flex flex-row gap-5 ">
        <div>
          <p
            className="l_title           
            h-20
          w-20
          text-brand-primary
          rounded-full
          bg-returned-tag-bg
          outline-5
          outline-brand-primary
          place-content-center"
          >
            JD
          </p>
        </div>
        <div className="flex flex-col place-items-start">
          <p className="m_font text-brand-primary">PLAYER PROFILE</p>
          <p className="m_title text-white">Jason Duval</p>
          <p className="m_font text-white">jason@example.com</p>
          <p className="m_font text-white">Date of birth: 12 March 2000</p>
        </div>
      </div>
      <div className="flex flex-col my-auto border-l-2 px-10">
        <p className="l_title text-white">03 / 05</p>
        <p className="s_font text-white">Active rentals</p>
      </div>
      <div className="flex flex-col my-auto border-l-2 px-10">
        <p className="l_title text-white">02</p>
        <p className="s_font text-white">Returned games</p>
      </div>
      <div className="border-l-2 px-10 place-content-center my-auto">
        <button className="text-white place-content-center w-full bg-controls-bg p-3 rounded-xl">
          Review requests
        </button>
      </div>
    </section>
  );
}
