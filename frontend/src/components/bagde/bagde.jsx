export default function Badge({ stock }) {
  const isInStock = stock > 0;

  return (
    <span
      className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ${
        isInStock
          ? "text-[#b7f45a] bg-[#303e22]"
          : "text-red-300 bg-red-950"
      }`}
    >
      {isInStock ? `${stock} In stock` : "Out of stock"}
    </span>
  );
}
