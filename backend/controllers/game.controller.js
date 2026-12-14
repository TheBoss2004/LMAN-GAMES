// Controllere for spil; bruger games, game_genres, game_developers, game_publishers, game_images.
import * as gameRepository from "../repositories/game.repository.js";

// getAllGames - hent spil
// getGameById - hent spil med relaterede data
// createGame - opret spil
// updateGame - ret spil
// deleteGame - slet spil (ingen ON DELETE CASCADE)
// addGameGenre - tilføj genre til spil
// removeGameGenre - fjern genre fra spil
// addGameDeveloper - tilføj udvikler til spil
// removeGameDeveloper - fjern udvikler fra spil
// addGamePublisher - tilføj udgiver til spil
// removeGamePublisher - fjern udgiver fra spil
// addGameImage - tilføj billede til spil
// removeGameImage - fjern billede fra spil
