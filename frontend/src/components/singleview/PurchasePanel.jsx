import { useState } from "react";
import Select from "../select/select.jsx";

const crossIcon = "/gray_cross.svg";

export default function PurchasePanel({ game }) {
 const [type, setType] = useState("buy");
 const [platformName, setPlatformName] = useState(game.platforms[0].name);
 const [quantity, setQuantity] = useState(1);
 const [days, setDays] = useState(7);
 const [added, setAdded] = useState(false);

 const platform = game.platforms.find((p) => p.name === platformName);

 let price;
 let priceText;
 let stockText;
 let inStock;

 if (type === "buy") {
   price = game.purchasePrice;
   priceText = "/ one-time purchase";
   stockText = platform.stock;
   inStock = `${platform.stock} in stock Select platform`;
 } else {
    const option = game.rentalOptions.find((o) => o.days === days);
    price = option.price;
    inStock = platform.copies;
    stockText = `${platform.copies} available copies Select platform`;
 }

 return (
    <section className="mt-8 rounded-card border border-borders-primary bg-card-bg p-6">
      {/* Skift mellem Buy og Rent */}
      <div className="mb-5 flex gap-2">
        <button
          onClick={() => setType("buy")}
          className={`h-controls-compact flex-1 rounded-full ${type === "buy" ? "bg-brand-primary text-bg-primary" : "bg-controls-bg"}`}
        >
          Buy
        </button>
        <button
          onClick={() => setType("rent")}
          className={`h-controls-compact flex-1 rounded-full ${type === "rent" ? "bg-brand-primary text-bg-primary" : "bg-controls-bg"}`}
        >
          Rent
        </button>
      </div>

      <p className="s_title text-brand-primary">
        {price} kr. <span className="m_font font-normal text-text-secondary">{priceText}</span>
      </p>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <Select label="Platform" value={platformName} onChange={(e) => setPlatformName(e.target.value)}>
          {game.platforms.map((p) => (
            <option key={p.name} value={p.name}>{p.name}</option>
          ))}
        </Select>

        {/* Conditional rendering */}
        {type === "buy" ? (
          <Select label="Quantity" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </Select>
        ) : (
          <Select label="Rental period" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {game.rentalOptions.map((o) => (
              <option key={o.days} value={o.days}>{o.days} days</option>
            ))}
          </Select>
        )}
      </div>

      <button
        onClick={() => setAdded(true)}
        disabled={inStock === 0}
        className="mt-5 h-controls rounded-4xl w-full h-12 bg-brand-primary font-semibold text-bg-primary disabled:bg-controls-bg disabled:text-text-secondary"
      >
        {inStock === 0 ? "Unavailable" : type === "buy" ? "Add to Cart" : "Rent game"}
      </button>

      <p className="mt-3 text-center s_font text-text-secondary">{stockText}</p>

      {/* Besked der kan lukkes med kryds-ikonet */}
      {added && (
        <p className="mt-3 flex items-center justify-between rounded-controls bg-controls-bg px-4 py-2 m_font text-brand-primary">
          Added to your cart
          <button onClick={() => setAdded(false)} aria-label="Close message">
            <img src={crossIcon} alt="" className="size-3" />
          </button>
        </p>
      )}
    </section>

    );
}