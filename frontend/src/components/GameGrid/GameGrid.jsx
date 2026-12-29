import { useState, useEffect, useRef } from "react";
import GameCard from "../GameCard/GameCard.jsx";

export default function GameGrid({ games, mode = "rent" }) {
    const [visibleCount, setVisibleCount] = useState(8);
    const loadMore = useRef(null);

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
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {games.slice(0, visibleCount).map(game => (
                    <GameCard key={game.game_id} game={getCardData(game, mode)} />
                ))}
            </div>

            {/* Når dette element bliver synligt, vises næste gruppe spil. */}
            {visibleCount < games.length && (
                <div ref={loadMore} className="h-1" aria-hidden="true" />
            )}
        </>
    );
}

// Brug kun de produkter, der matcher de valgte filtre.
function getCardData(game, mode) {
    let stock = 0;
    let fromPrice = mode === "rent";
    const platforms = [];

    for (const product of game.products) {
        if (mode === "buy") {
            stock = stock + Number(product.purchase_stock || 0);
        } else {
            stock = stock + Number(product.available_rentals || 0);
        }

        // Undgå at vise samme platform flere gange.
        if (!platforms.includes(product.platform)) {
            platforms.push(product.platform);
        }

        if (product.display_price !== game.display_price) {
            fromPrice = true;
        }
    }

    return {
        id: game.game_id,
        title: game.title,
        ageRating: game.age_rating ? `PEGI ${game.age_rating}` : "",
        genre: game.genres.join(", "),
        platforms: platforms.join(", "),
        mode: mode,
        rentPrice: game.display_price,
        purchasePrice: game.display_price,
        fromPrice: fromPrice,
        stock: stock,
        coverImage: game.cover_image,
        colors: ["#1b2535"]
    };
}
