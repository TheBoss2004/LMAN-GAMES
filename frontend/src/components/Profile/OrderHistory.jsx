import "../../lman.css";
import ReturnTag from "../Tags/returned_tag.jsx";
import PurchasedTag from "../Tags/purchased_tag.jsx";
import WarningTag from "../Tags/warning_tag.jsx";

export default function OrderHistory({ onClose }) {
  return (
    <section className="flex flex-col place-content-between bg-overlay-bg w-full h-auto rounded-(--radius-card) p-(--padding-card) gap-3">
      <div className="flex flex-row place-content-between place-items-center w-full">
        <p className="m_title text-white">Order History</p>

        <div className="flex flex-row gap-2">
          <div className="w-25 bg-brand-primary text-black rounded-(--radius-controls)">
            <p className="text-black m_font p-2">All orders</p>
          </div>
          <div className="w-25 bg-controls-bg text-black rounded-(--radius-controls)">
            <p className="text-white m_font p-2">Purchases</p>
          </div>
          <div className="w-25 bg-controls-bg text-black rounded-(--radius-controls)">
            <p className="text-white m_font p-2">Rentals</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col w-full">
        <div className="flex flex-row place-content-between bg-controls-bg rounded-t-(--radius-card) p-2">
          <div className="w-55 text-center">
            <p className="m_font text-white">Game</p>
          </div>
          <div className="w-55 text-center">
            <p className="m_font text-white">Platform</p>
          </div>
          <div className="w-55 text-center">
            <p className="m_font text-white">Type</p>
          </div>
          <div className="w-55 text-center">
            <p className="m_font text-white">Date</p>
          </div>
          <div className="w-55 text-center">
            <p className="m_font text-white">Price</p>
          </div>
          <div className="w-55 text-center">
            <p className="m_font text-white">Status</p>
          </div>
        </div>
        <div className="flex flex-row place-content-between bg-card-bg p-2">
          <div className="w-55 text-center">
            <p className="xl_font text-white">Elden Ring</p>
          </div>
          <div className="w-55 text-center">
            <p className="xl_font text-white">PC</p>
          </div>
          <div className="w-55 text-center">
            <p className="xl_font text-white">Purchase</p>
          </div>
          <div className="w-55 text-center">
            <p className="xl_font text-white">03 Dec 2026</p>
          </div>
          <div className="w-55 text-center">
            <p className="xl_font text-brand-primary">500 kr.</p>
          </div>
          <div className="w-55 h-10">
            <PurchasedTag />
          </div>
        </div>
      </div>
    </section>
  );
}
