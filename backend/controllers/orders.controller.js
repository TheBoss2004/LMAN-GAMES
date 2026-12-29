import * as ordersRepository from "../repositories/orders.repository.js";
import * as customersRepository from "../repositories/customers.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Henter alle ordrer
export async function getAllOrders(req, res) {
  try {
    const orders = await ordersRepository.getAllOrders();
    res.status(200).json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Henter alle ordrer for en kunde
export async function getOrdersByCustomer(req, res) {
  try {
    // Tjekker lige at id'et i URL'en er et rigtigt tal
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // Har kunden ikke nogen ordrer får man bare en tom liste
    const orders = await ordersRepository.getOrdersByCustomer(customerId);
    res.status(200).json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Henter en ordre med de spil der er købt og lejet
export async function getOrderById(req, res) {
  try {
    const orderId = Number(req.params.id);
    if (!validId(orderId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const order = await ordersRepository.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.status(200).json(order);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// En kunde kan ikke sende samme checkout to gange samtidig.
// Gælder denne lokale Express-server.
let checkingOutCustomers = [];

// Laver kundens kurv om til en ordre
export async function checkout(req, res) {
  let checkoutCustomer;
  try {
    // Tager customer_id fra body
    const { customer_id: customerId } = req.body || {};
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // Tjekker at kunden findes før vi går igang
    const customer = await customersRepository.getCustomerById(
      Number(customerId),
    );
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    const id = Number(customerId);
    if (checkingOutCustomers.includes(id)) {
      return res.status(400).json({ error: "Checkout already in progress" });
    }
    checkingOutCustomers.push(id);
    checkoutCustomer = id;

    const order = await ordersRepository.checkout(id);
    res.status(201).json(order);
  } catch (error) {
    // CHECKOUT er vores egen fejlkode som kommer fra repository
    // Det er fx hvis kurven er tom eller der ikke er flere på lager
    if (error.code === "CHECKOUT") {
      return res.status(400).json({ error: error.message });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (checkoutCustomer !== undefined) {
      checkingOutCustomers = checkingOutCustomers.filter((id) => id !== checkoutCustomer);
    }
  }
}
