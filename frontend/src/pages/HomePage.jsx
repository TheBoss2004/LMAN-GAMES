import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getRentalGames } from "../api/gamesApi.js";
import GameGrid from "../components/GameGrid/GameGrid.jsx";

export default function HomePage() {
    const [games, setGames] = useState([]);
    const [error, setError] = useState("");

    // Hent spil fra backend.
    useEffect(() => {
        async function loadGames() {
            try {
                const data = await getRentalGames();
                setGames(data);
            } catch (error) {
                setError(error.message);
            }
        }

        loadGames();
    }, []);

    return (
        <section className="text-left">
            <div className="flex items-center justify-between gap-4 mb-6">
                <h1 className="l_title" style={{ margin: 0 }}>Games for rent</h1>
                <Link to="/games" className="text-brand-primary">Explore all games →</Link>
            </div>
            {error && <p>{error}</p>}
            <GameGrid games={games} />
        </section>
    );
}
