// Controllere for aldersmærkninger.
import * as ageRatingsRepository from "../repositories/ageRatings.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Hent alle aldersmærkninger.
export async function getAllAgeRatings(req, res) {
  try {
    const ageRatings = await ageRatingsRepository.getAllAgeRatings();
    res.status(200).json(ageRatings);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent én aldersmærkning ud fra dens ID.
export async function getAgeRatingById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const ageRating = await ageRatingsRepository.getAgeRatingById(id);
    if (!ageRating) {
      return res.status(404).json({ error: "Age rating not found" });
    }
    res.status(200).json(ageRating);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opret en ny aldersmærkning.
export async function createAgeRating(req, res) {
  try {
    const { age_rating_id: id, system, label, minimum_age: minimumAge } = req.body || {};
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    if (typeof system !== "string" || system.trim() === "" || system.trim().length > 20) {
      return res.status(400).json({ error: "Invalid system" });
    }
    if (typeof label !== "string" || label.trim() === "" || label.trim().length > 10) {
      return res.status(400).json({ error: "Invalid label" });
    }
    if (!Number.isInteger(minimumAge) || minimumAge < 0 || minimumAge > 32767) {
      return res.status(400).json({ error: "Invalid minimum age" });
    }

    const ageRating = await ageRatingsRepository.createAgeRating(Number(id), system.trim(), label.trim(), minimumAge);
    res.status(201).json(ageRating);
  } catch (error) {
    // 23505 = ID findes allerede.
    if (error.code === "23505") {
      return res.status(400).json({ error: "Age rating already exists" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opdater den valgte aldersmærkning.
export async function updateAgeRating(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const { system, label, minimum_age: minimumAge } = req.body || {};
    if (typeof system !== "string" || system.trim() === "" || system.trim().length > 20) {
      return res.status(400).json({ error: "Invalid system" });
    }
    if (typeof label !== "string" || label.trim() === "" || label.trim().length > 10) {
      return res.status(400).json({ error: "Invalid label" });
    }
    if (!Number.isInteger(minimumAge) || minimumAge < 0 || minimumAge > 32767) {
      return res.status(400).json({ error: "Invalid minimum age" });
    }

    const ageRating = await ageRatingsRepository.updateAgeRating(id, system.trim(), label.trim(), minimumAge);
    if (!ageRating) {
      return res.status(404).json({ error: "Age rating not found" });
    }
    res.status(200).json(ageRating);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Slet den valgte aldersmærkning.
export async function deleteAgeRating(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const deleted = await ageRatingsRepository.deleteAgeRating(id);
    if (deleted === 0) {
      return res.status(404).json({ error: "Age rating not found" });
    }
    res.status(204).send();
  } catch (error) {
    // 23503 = rækken bruges stadig af et spil.
    if (error.code === "23503") {
      return res.status(400).json({ error: "Age rating is used by a game" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
