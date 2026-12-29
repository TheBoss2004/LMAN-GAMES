import { useState } from "react";
import Select from "../select/select.jsx";
import styles from "./SingleView.module.css";

export default function PurchasePanel({ game, initialMode, initialPlatform }) {
  const firstProduct = game.platforms.find(product => product.platform === initialPlatform) || game.platforms[0];
  const [type, setType] = useState(initialMode === "rent" ? "rent" : "buy");
  const [productId, setProductId] = useState(firstProduct?.product_id);
  const [quantity, setQuantity] = useState(1);
  const [days, setDays] = useState(getFirstRentalDays(firstProduct));

  // Hent den pris og lagerstatus, som hører til det valgte produkt.
  const product = game.platforms.find(item => item.product_id === productId);

  if (!product) {
    return <p className="mt-8 text-text-secondary">No products available for this game.</p>;
  }

  const buying = type === "buy";
  const price = getPrice(product, type, days);
  const stock = Number(buying ? product.purchase_stock : product.available_rentals) || 0;
  const available = price !== null && stock >= (buying ? quantity : 1);
  const total = price === null ? null : price * (buying ? quantity : 1);
  const quantities = [];
  for (let number = 1; number <= Math.max(stock, 1); number++) {
    quantities.push(number);
  }

  // Nulstil antallet, når brugeren skifter platform.
  function changePlatform(event) {
    const nextProduct = game.platforms.find(item => item.product_id === Number(event.target.value));
    setProductId(Number(event.target.value));
    setQuantity(1);
    setDays(getFirstRentalDays(nextProduct));
  }

  return (
    <section className={styles.purchasePanel}>
      {/* Skift mellem Buy og Rent */}
      <div className={styles.modeTabs}>
        <button type="button" onClick={() => setType("buy")} aria-pressed={buying}
          className={styles.modeButton}>
          Buy
        </button>
        <button type="button" onClick={() => setType("rent")} aria-pressed={!buying}
          className={styles.modeButton}>
          Rent
        </button>
      </div>

      <p className={styles.price}>
        {price === null ? "Unavailable" : `${price} kr.`}
        {price !== null && <span className={styles.priceNote}> {buying ? "/ one-time purchase" : `/ ${days} days`}</span>}
      </p>

      <div className={styles.selects}>
        <Select label="Platform" value={productId} onChange={changePlatform}>
          {game.platforms.map(item => (
            <option key={item.product_id} value={item.product_id}>{item.platform}</option>
          ))}
        </Select>

        {/* Conditional rendering */}
        {buying ? (
          <Select label="Quantity" value={quantity} onChange={event => setQuantity(Number(event.target.value))} disabled={stock === 0}>
            {quantities.map(number => <option key={number} value={number}>{number}</option>)}
          </Select>
        ) : (
          <Select label="Rental period" value={days} onChange={event => setDays(Number(event.target.value))}>
            <option value={7} disabled={product.rental_price_7 == null}>7 days</option>
            <option value={14} disabled={product.rental_price_14 == null}>14 days</option>
            <option value={28} disabled={product.rental_price_28 == null}>28 days</option>
          </Select>
        )}
      </div>

      {total !== null && buying && quantity > 1 && <p className={styles.total}>Total: {total.toFixed(2)} kr.</p>}

      {/* Kurven tilsluttes senere, når den valgte kunde er klar. */}
      <button type="button" disabled
        className={styles.cartButton}>
        {available ? (buying ? "Add to Cart" : "Rent game") : "Unavailable"}
      </button>
      <p className={styles.stock}>
        {buying ? `${stock} in stock` : `${stock} available copies`} · Selected platform
      </p>
      {available && <p className={styles.pending}>Cart connection pending.</p>}
    </section>
  );
}

// Vælg den korteste lejeperiode, som produktet tilbyder.
function getFirstRentalDays(product) {
  if (product?.rental_price_7 != null) return 7;
  if (product?.rental_price_14 != null) return 14;
  if (product?.rental_price_28 != null) return 28;
  return 7;
}

// Priserne kommer fra produktets købspris og lejepriser.
function getPrice(product, type, days) {
  let price = product.purchase_price;

  if (type === "rent") {
    if (days === 7) price = product.rental_price_7;
    if (days === 14) price = product.rental_price_14;
    if (days === 28) price = product.rental_price_28;
  }

  if (price == null) return null;
  return Number(price);
}
