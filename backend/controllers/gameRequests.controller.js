// Controllere for spilønsker; bruger game_requests, notifications.
import * as gameRequestsRepository from "../repositories/gameRequests.repository.js";

// getAllGameRequests - hent alle spilønsker
// getGameRequestsByCustomer - hent kundens spilønsker
// createGameRequest - opret spilønske
// updateGameRequestStatus - ret status og send besked
// Status er 'Pending', 'Approved' eller 'Rejected'.
