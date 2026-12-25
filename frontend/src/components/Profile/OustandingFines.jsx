import "../../lman.css";

export default function OutstandingFines({ onClose }) {
  return (
    <section className="flex flex-row place-content-between bg-overlay-bg w-full h-auto rounded-(--radius-card) p-(--padding-card) gap-3">
      <div className="flex flex-col gap-2 text-left">
        <p className="text-white">Oustanding fines</p>
        <p>No unpaid fines</p>
      </div>
      <div className="m_title my-auto">0 kr.</div>
    </section>
  );
}
