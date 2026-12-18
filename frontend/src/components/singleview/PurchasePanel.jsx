import { useState } from "react";
import Select from "./Select.jsx";
import crossIcon from "../assets/icons/gray_cross.svg";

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
    // <section className="mt-8 rounded-xl border border-line bg-card p-6 ">  skal lige kigge nærmer på det her.


 

    </section>
    
    );
}