// Controllere for indkøbskurve.
import * as cartsRepository from "../repositories/carts.repository.js";
import * as productsRepository from "../repositories/products.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Tjek den valgte lejeperiode.
function validRentalDays(days) {
  return days === 7 || days === 14 || days === 28;
}

// Find lejeprisen for den valgte periode.
function rentalPrice(product, days) {
  if (days === 7) {
    return product.rental_price_7;
  }
  if (days === 14) {
    return product.rental_price_14;
  }
  return product.rental_price_28;
}

// Find kundens indkøbskurv.
export async function getCart(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    const exists = await cartsRepository.customerExists(customerId);
    if (!exists) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const cart = await cartsRepository.getCart(customerId);
    if (!cart) {
      return res.json({ cart_id: null, customer_id: customerId, items: [], total_price: 0 });
    }

    const items = await cartsRepository.getCartItems(cart.cart_id);
    let totalPrice = 0;
    let missingPrice = false;

    for (const item of items) {
      let price = item.purchase_price;
      if (item.item_type === "Rental") {
        price = item.rental_price;
      }

      if (price === null || price === undefined) {
        item.unit_price = null;
        item.line_total = null;
        missingPrice = true;
      } else {
        item.unit_price = Number(price);
        item.line_total = Number((item.unit_price * item.quantity).toFixed(2));
        totalPrice += item.line_total;
      }
    }

    if (missingPrice) {
      cart.total_price = null;
    } else {
      cart.total_price = Number(totalPrice.toFixed(2));
    }

    cart.items = items;
    res.status(200).json(cart);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Tilføj en vare til kundens kurv.
export async function addCartItem(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    const { product_id, item_type, quantity: requestedQuantity = 1, duration_days } = req.body || {};
    const productId = Number(product_id);
    let quantity = Number(requestedQuantity);
    let durationDays = null;

    if (!validId(customerId) || !validId(product_id) || !validId(requestedQuantity)) {
      return res.status(400).json({ message: "Invalid customer, product or quantity" });
    }
    if (item_type !== "Purchase" && item_type !== "Rental") {
      return res.status(400).json({ message: "Item type must be Purchase or Rental" });
    }
    if (item_type === "Rental") {
      durationDays = Number(duration_days);
      if (quantity !== 1 || !validRentalDays(durationDays) || Array.isArray(duration_days)) {
        return res.status(400).json({ message: "Rental quantity must be 1 and duration must be 7, 14 or 28 days" });
      }
    } else if (duration_days != null) {
      return res.status(400).json({ message: "Purchases cannot have a rental duration" });
    }

    const exists = await cartsRepository.customerExists(customerId);
    if (!exists) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const product = await productsRepository.getProductById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await cartsRepository.getCart(customerId);
    let existing;
    if (cart) {
      existing = await cartsRepository.getCartItemByProduct(cart.cart_id, productId, item_type);
    }

    if (item_type === "Purchase") {
      if (existing) {
        quantity += existing.quantity;
      }
      if (!validId(quantity)) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      if (quantity > Number(product.purchase_stock)) {
        return res.status(409).json({ message: "Not enough purchase stock" });
      }
    } else {
      if (existing) {
        return res.status(409).json({ message: "Rental already in cart. Update its rental period instead." });
      }
      if (rentalPrice(product, durationDays) == null || Number(product.available_rentals) < 1) {
        return res.status(409).json({ message: "Rental is unavailable" });
      }
    }

    if (!cart) {
      cart = await cartsRepository.createCart(customerId);
    }

    // Hvis kunden allerede har valgt et køb, opdateres antal.
    if (existing) {
      const updatedItem = await cartsRepository.updateCartItem(cart.cart_id, existing.cart_item_id, quantity, null);
      if (!updatedItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      return res.status(200).json(updatedItem);
    }

    const item = await cartsRepository.addCartItem(cart.cart_id, productId, item_type, quantity, durationDays);
    res.status(201).json(item);
  } catch (error) {
    console.log(error);
    if (error.code === "23505" || error.code === "23503") {
      return res.status(409).json({ message: "Cart or item conflict" });
    }
    res.status(500).json({ message: "Internal server error" });
  }
}

// Ret antal eller lejeperiode for en vare i kurven.
export async function updateCartItem(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    const itemId = Number(req.params.itemId);
    const { quantity: requestedQuantity, duration_days } = req.body || {};

    if (!validId(customerId) || !validId(itemId)) {
      return res.status(400).json({ message: "Invalid customer or item ID" });
    }
    if (requestedQuantity === undefined && duration_days === undefined) {
      return res.status(400).json({ message: "Provide quantity or rental duration" });
    }

    const cart = await cartsRepository.getCart(customerId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const item = await cartsRepository.getCartItem(cart.cart_id, itemId);
    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    let quantity = item.quantity;
    if (requestedQuantity !== undefined) {
      if (!validId(requestedQuantity)) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      quantity = Number(requestedQuantity);
    }
    let durationDays = item.duration_days;

    const product = await productsRepository.getProductById(item.product_id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (item.item_type === "Purchase") {
      if (duration_days != null) {
        return res.status(400).json({ message: "Purchases cannot have a rental duration" });
      }
      if (quantity > Number(product.purchase_stock)) {
        return res.status(409).json({ message: "Not enough purchase stock" });
      }
      durationDays = null;
    } else {
      if (duration_days !== undefined) {
        if (Array.isArray(duration_days)) {
          return res.status(400).json({ message: "Invalid rental duration" });
        }
        durationDays = Number(duration_days);
      }
      if (quantity !== 1 || !validRentalDays(durationDays)) {
        return res.status(400).json({ message: "Rental quantity must be 1 and duration must be 7, 14 or 28 days" });
      }
      if (rentalPrice(product, durationDays) == null || Number(product.available_rentals) < 1) {
        return res.status(409).json({ message: "Rental is unavailable" });
      }
    }

    const updatedItem = await cartsRepository.updateCartItem(cart.cart_id, itemId, quantity, durationDays);
    if (!updatedItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.status(200).json(updatedItem);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Fjern en vare fra kurven.
export async function removeCartItem(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    const itemId = Number(req.params.itemId);
    if (!validId(customerId) || !validId(itemId)) {
      return res.status(400).json({ message: "Invalid customer or item ID" });
    }
    const cart = await cartsRepository.getCart(customerId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const deleted = await cartsRepository.removeCartItem(cart.cart_id, itemId);
    if (!deleted) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
