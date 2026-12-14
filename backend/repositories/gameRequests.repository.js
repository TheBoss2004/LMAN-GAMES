// Databaseadgang for spilønsker; bruger game_requests, notifications.
import db from "../db.js";

// getAllGameRequests - hent rækker fra game_requests
// getGameRequestsByCustomer - hent kundens spilønsker
// createGameRequest - opret række i game_requests
// updateGameRequestStatus - ret status og opret besked i notifications
// Status er 'Pending', 'Approved' eller 'Rejected'.
