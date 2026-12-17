// Controllere for genrer; bruger genres.
import * as genresRepository from "../repositories/genres.repository.js";

// Hent alle genrer
export const getAllGenres = async (req, res) => {
  try {
    const allGenres = await genresRepository.getAllGenres();
    res.json(allGenres);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error", code: err.code });
  }
};

// Hent én genre ud fra id i URL'en
export const getGenreById = async (req, res) => {
  try {
    const genre = await genresRepository.getGenreById(req.params.id);
    if (!genre) {
      return res.status(404).json({ error: "Genre not found" });
    }
    res.status(200).json(genre);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Opret en ny genre ud fra body
export const createGenre = async (req, res) => {
  try {
    const { genre_id: genreId, name } = req.body;
    const genre = await genresRepository.createGenre(genreId, name);
    res.status(201).json(genre);
  } catch (err) {
    console.log(err);
    // 23505 = genre_id eller name findes allerede
    if (err.code === "23505") {
      return res.status(400).json({ error: "Genre already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

// Opdatér en genre ud fra id i URL'en
export const updateGenre = async (req, res) => {
  try {
    const { name } = req.body;
    const genre = await genresRepository.updateGenre(req.params.id, name);

    if (!genre) {
      return res.status(404).json({ error: "Genre not found" });
    }

    res.status(200).json(genre);
  } catch (err) {
    console.log(err);
    // 23505 = name findes allerede
    if (err.code === "23505") {
      return res.status(400).json({ error: "Genre name already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

// Slet en genre ud fra id i URL'en
export const deleteGenre = async (req, res) => {
  try {
    const deleted = await genresRepository.deleteGenre(req.params.id);

    if (deleted === 0) {
      return res.status(404).json({ error: "Genre not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.log(err);
    // 23503 = genren bruges stadig af et spil i game_genres
    if (err.code === "23503") {
      return res.status(400).json({ error: "Genre is used by a game" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};
