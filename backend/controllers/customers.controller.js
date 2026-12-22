// Controllere for kunder; bruger customers.
import * as customersRepository from "../repositories/customers.repository.js";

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
    const customer = await customersRepository.getCustomerById(req.params.id);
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
    } = req.body;

    const customer = await customersRepository.createCustomer(
      firstName,
      lastName,
      dateOfBirth,
      email,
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
    const {
      first_name: firstName,
      last_name: lastName,
      date_of_birth: dateOfBirth,
      email,
      phone,
    } = req.body;

    const customer = await customersRepository.updateCustomer(
      req.params.id,
      firstName,
      lastName,
      dateOfBirth,
      email,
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
    const result = await customersRepository.deleteCustomer(req.params.id);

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
