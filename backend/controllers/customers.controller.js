// Controllere for kunder; bruger customers.
import * as customersRepository from "../repositories/customers.repository.js";
import { validId, validDate } from "../utils/catalogueValidation.js";

// getAllCustomers - hent alle kunder
export async function getAllCustomers(req, res) {
  try {
    const customers = await customersRepository.getAllCustomers();
    res.status(200).json(customers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// getCustomerById - hent kunde efter id
export async function getCustomerById(req, res) {
  try {
    const customerId = Number(req.params.id);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const customer = await customersRepository.getCustomerById(customerId);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.status(200).json(customer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// createCustomer - opret kunde
export async function createCustomer(req, res) {
  try {
    const {
      first_name: firstName,
      last_name: lastName,
      date_of_birth: dateOfBirth,
      email,
      phone,
    } = req.body || {};

    // Tjek de obligatoriske felter og længder fra databasen.
    if (typeof firstName !== "string" || firstName.trim() === "" || firstName.trim().length > 80) {
      return res.status(400).json({ error: "Invalid first name" });
    }
    if (typeof lastName !== "string" || lastName.trim() === "" || lastName.trim().length > 80) {
      return res.status(400).json({ error: "Invalid last name" });
    }
    if (typeof email !== "string" || email.trim().length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: "Invalid email" });
    }
    if (!validDate(dateOfBirth)) {
      return res.status(400).json({ error: "Invalid date of birth" });
    }
    if (phone != null && (typeof phone !== "string" || phone.length > 30)) {
      return res.status(400).json({ error: "Invalid phone" });
    }

    const customer = await customersRepository.createCustomer(
      firstName.trim(),
      lastName.trim(),
      dateOfBirth,
      email.trim(),
      phone,
    );

    res.status(201).json(customer);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(400).json({ error: "Email already exists" });
    }

    res.status(500).json({ error: "Internal server error" });
  }
}

// updateCustomer - ret kunde
export async function updateCustomer(req, res) {
  try {
    const customerId = Number(req.params.id);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const {
      first_name: firstName,
      last_name: lastName,
      date_of_birth: dateOfBirth,
      email,
      phone,
    } = req.body || {};

    // Tjek de obligatoriske felter og længder fra databasen.
    if (typeof firstName !== "string" || firstName.trim() === "" || firstName.trim().length > 80) {
      return res.status(400).json({ error: "Invalid first name" });
    }
    if (typeof lastName !== "string" || lastName.trim() === "" || lastName.trim().length > 80) {
      return res.status(400).json({ error: "Invalid last name" });
    }
    if (typeof email !== "string" || email.trim().length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: "Invalid email" });
    }
    if (!validDate(dateOfBirth)) {
      return res.status(400).json({ error: "Invalid date of birth" });
    }
    if (phone != null && (typeof phone !== "string" || phone.length > 30)) {
      return res.status(400).json({ error: "Invalid phone" });
    }

    const customer = await customersRepository.updateCustomer(
      customerId,
      firstName.trim(),
      lastName.trim(),
      dateOfBirth,
      email.trim(),
      phone,
    );
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.status(200).json(customer);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(400).json({ error: "Email already exists" });
    }

    res.status(500).json({ error: "Internal server error" });
  }
}

// deleteCustomer - slet kunde (ingen ON DELETE CASCADE)
export async function deleteCustomer(req, res) {
  try {
    const customerId = Number(req.params.id);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const result = await customersRepository.deleteCustomer(customerId);

    if (result === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.log(error);

    if (error.code === "23503") {
      return res.status(400).json({ error: "Customer is still in use" });
    }

    res.status(500).json({ error: "Internal server error" });
  }
}
