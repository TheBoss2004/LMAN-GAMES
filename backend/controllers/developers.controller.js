// Controllere for udviklere.
import * as developersRepository from "../repositories/developers.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Hent alle spiludviklere.
export async function getAllDevelopers(req, res) {
  try {
    const developers = await developersRepository.getAllDevelopers();
    res.status(200).json(developers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent én udvikler ud fra dens ID.
export async function getDeveloperById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const developer = await developersRepository.getDeveloperById(id);
    if (!developer) {
      return res.status(404).json({ error: "Developer not found" });
    }
    res.status(200).json(developer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opret en ny udvikler.
export async function createDeveloper(req, res) {
  try {
    const { developer_id: id, name, country = null } = req.body || {};
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    if (typeof name !== "string" || name.trim() === "" || name.trim().length > 120) {
      return res.status(400).json({ error: "Invalid name" });
    }
    if (country != null && (!Number.isInteger(country) || country < 1 || country > 2147483647)) {
      return res.status(400).json({ error: "Invalid country" });
    }

    const developer = await developersRepository.createDeveloper(Number(id), name.trim(), country);
    res.status(201).json(developer);
  } catch (error) {
    // 23505 = ID findes allerede.
    if (error.code === "23505") {
      return res.status(400).json({ error: "Developer already exists" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opdater udviklerens oplysninger.
export async function updateDeveloper(req, res) {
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

    const developer = await developersRepository.updateDeveloper(id, name.trim(), country);
    if (!developer) {
      return res.status(404).json({ error: "Developer not found" });
    }
    res.status(200).json(developer);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Slet den valgte udvikler.
export async function deleteDeveloper(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const deleted = await developersRepository.deleteDeveloper(id);
    if (deleted === 0) {
      return res.status(404).json({ error: "Developer not found" });
    }
    res.status(204).send();
  } catch (error) {
    // 23503 = rækken bruges stadig af et spil.
    if (error.code === "23503") {
      return res.status(400).json({ error: "Developer is used by a game" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
