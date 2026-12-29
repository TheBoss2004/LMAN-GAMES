import { useState, useEffect, useRef } from "react";
import { getRentalGames } from "../api/gamesApi.js";
import GameCard from "../components/GameCard/GameCard.jsx";

export default function HomePage() {
    const [games, setGames] = useState([]);
    const [error, setError] = useState("");
    const [visibleCount, setVisibleCount] = useState(8);
    const loadMore = useRef(null);

    // Hent spil fra backend.
    useEffect(() => {
        async function loadGames() {
            try {
                const data = await getRentalGames();
                setGames(data);
                setVisibleCount(8);
            } catch (error) {
                setError(error.message);
            }
        }

        loadGames();
    }, []);

    // Vis otte spil mere, når brugeren når bunden af spiloversigten.
    useEffect(() => {
        if (visibleCount >= games.length || !loadMore.current) {
            return;
        }

        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                setVisibleCount(count => Math.min(count + 8, games.length));
            }
        });

        observer.observe(loadMore.current);

        // Stop den gamle observer, når listen ændres eller siden forlades.
        return () => observer.disconnect();
    }, [visibleCount, games.length]);

    return (
        <section className="text-left">
            <h1 className="l_title" style={{ margin: "0 0 24px" }}>Games for rent</h1>

            {error && <p>{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {games.slice(0, visibleCount).map(game => (
                    <GameCard
                        key={game.game_id}
                        game={{
                            id: game.game_id,
                            title: game.title,
                            ageRating: game.age_rating ? `PEGI ${game.age_rating}` : "",
                            genre: game.genres.join(", "),
                            platforms: game.platforms.join(", "),
                            rentPrice: game.display_price,
                            fromPrice: true,
                            stock: getStock(game.products),
                            cardImage: `/images/${game.game_id}/screenshot-1.jpg`,
                            coverImage: game.cover_image,
                            colors: ["#1b2535"]
                        }}
                    />
                ))}
            </div>

            {/* Når dette element bliver synligt, vises næste gruppe spil. */}
            {visibleCount < games.length && (
                <div ref={loadMore} className="h-1" aria-hidden="true" />
            )}
        </section>
    );
}

// Beregn antal ledige eksemplarer til udlejning.
function getStock(products) {
    let stock = 0;

    for (const product of products) {
        stock = stock + Number(product.available_rentals);
    }

    return stock;
}