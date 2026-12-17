// Controllere for platforme; bruger platforms.
import * as platformsRepository from "../repositories/platforms.repository.js";

// getAllPlatforms - hent alle platforme (tabel: platforms)
export const getAllPlatforms = async (req, res) => {
  try {
    const allPlatforms = await platformsRepository.getAllPlatforms();
    res.json(allPlatforms);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error", code: err.code });
  }
};

// getPlatformById - hent platform efter id (tabel: platforms)
export const getPlatformById = async (req, res) => {
  try {
    const platform = await platformsRepository.getPlatformById(req.params.id);
    if (!platform) {
      return res.status(404).json({ error: "Platform not found" });
    }
    res.status(200).json(platform);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// createPlatform - opret platform (tabel: platforms)
export const createPlatform = async (req, res) => {
  try {
    const { platform_id: platformId, name } = req.body;
    const platform = await platformsRepository.createPlatform(platformId, name);
    res.status(201).json(platform);
  } catch (err) {
    console.log(err);
    // 23505 = platform_id eller name findes allerede
    if (err.code === "23505") {
      return res.status(400).json({ error: "Platform already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

// updatePlatform - opdatér platform (tabel: platforms)
export const updatePlatform = async (req, res) => {
  try {
    const { name } = req.body;
    const platform = await platformsRepository.updatePlatform(
      req.params.id,
      name,
    );

    if (!platform) {
      return res.status(404).json({ error: "Platform not found" });
    }

    res.status(200).json(platform);
  } catch (err) {
    console.log(err);
    // 23505 = name findes allerede
    if (err.code === "23505") {
      return res.status(400).json({ error: "Platform name already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

// deletePlatform - slet platform (tabel: platforms)
export const deletePlatform = async (req, res) => {
  try {
    const deleted = await platformsRepository.deletePlatform(req.params.id);

    if (deleted === 0) {
      return res.status(404).json({ error: "Platform not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.log(err);
    // 23503 = platformen bruges stadig af et spil i game_genres
    if (err.code === "23503") {
      return res.status(400).json({ error: "Platform is used by a game" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};
