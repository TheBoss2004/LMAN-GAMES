// Controllere for udgivere.
import * as publishersRepository from "../repositories/publishers.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Hent alle spiludgivere.
export async function getAllPublishers(req, res) {
  try {
    const publishers = await publishersRepository.getAllPublishers();
    res.status(200).json(publishers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent én udgiver ud fra dens ID.
export async function getPublisherById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const publisher = await publishersRepository.getPublisherById(id);
    if (!publisher) {
      return res.status(404).json({ error: "Publisher not found" });
    }
    res.status(200).json(publisher);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opret en ny udgiver.
export async function createPublisher(req, res) {
  try {
    const { publisher_id: id, name, country = null } = req.body || {};
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    if (typeof name !== "string" || name.trim() === "" || name.trim().length > 120) {
      return res.status(400).json({ error: "Invalid name" });
    }
    if (country != null && (!Number.isInteger(country) || country < 1 || country > 2147483647)) {
      return res.status(400).json({ error: "Invalid country" });
    }

    const publisher = await publishersRepository.createPublisher(Number(id), name.trim(), country);
    res.status(201).json(publisher);
  } catch (error) {
    // 23505 = ID findes allerede.
    if (error.code === "23505") {
      return res.status(400).json({ error: "Publisher already exists" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opdater udgiverens oplysninger.
export async function updatePublisher(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const { name, country = null } = req.body || {};
    if (typeof name !== "string" || name.trim() === "" || name.trim().length > 120) {
      return res.status(400).json({ error: "Invalid name" });
    }
    if (country != null && (!Number.isInteger(country) || country < 1 || country > 2147483647)) {
      return res.status(400).json({ error: "Invalid country" });
    }

    const publisher = await publishersRepository.updatePublisher(id, name.trim(), country);
    if (!publisher) {
      return res.status(404).json({ error: "Publisher not found" });
    }
    res.status(200).json(publisher);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Slet den valgte udgiver.
export async function deletePublisher(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const deleted = await publishersRepository.deletePublisher(id);
    if (deleted === 0) {
      return res.status(404).json({ error: "Publisher not found" });
    }
    res.status(204).send();
  } catch (error) {
    // 23503 = rækken bruges stadig af et spil.
    if (error.code === "23503") {
      return res.status(400).json({ error: "Publisher is used by a game" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
