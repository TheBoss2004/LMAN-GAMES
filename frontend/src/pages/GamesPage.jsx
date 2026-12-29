import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { getCatalogueGames, getGenres, getPlatforms } from "../api/gamesApi.js";
import GameGrid from "../components/GameGrid/GameGrid.jsx";
import styles from "./GamesPage.module.css";

export default function GamesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search") || "";
    const location = useLocation();
    const [mode, setMode] = useState(location.state?.mode === "rent" ? "rent" : "buy");
    const [sort, setSort] = useState("newest");
    const [genre, setGenre] = useState("");
    const [platform, setPlatform] = useState("");
    const [price, setPrice] = useState("");
    const [genres, setGenres] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [filterError, setFilterError] = useState("");
    const [result, setResult] = useState(null);

    // Nøglen ændres, når et filter ændres, så GameGrid starter med otte spil.
    const filterKey = JSON.stringify([mode, sort, genre, platform, price, search]);
    const loading = !result || result.key !== filterKey;
    const renting = mode === "rent";

    // Hent genrer og platforme én gang, når siden åbnes.
    useEffect(() => {
        async function loadFilters() {
            try {
                const genreData = await getGenres();
                const platformData = await getPlatforms();
                setGenres(genreData.sort((a, b) => a.name.localeCompare(b.name)));
                setPlatforms(platformData.sort((a, b) => a.name.localeCompare(b.name)));
            } catch (error) {
                setFilterError(error.message);
            }
        }

        loadFilters();
    }, []);

    // Hent en ny liste, hver gang brugeren ændrer et filter.
    useEffect(() => {
        let active = true;

        async function loadGames() {
            try {
                const games = await getCatalogueGames(mode, sort, genre, platform, price, search);
                if (active) setResult({ key: filterKey, games: games, error: "" });
            } catch (error) {
                if (active) setResult({ key: filterKey, games: [], error: error.message });
            }
        }

        loadGames();

        // Ignorer gamle svar, hvis brugeren hurtigt ændrer et filter igen.
        return () => { active = false; };
    }, [mode, sort, genre, platform, price, search, filterKey]);

    // Skift mellem køb og leje. Prisintervallerne er forskellige.
    function changeMode(newMode) {
        if (mode !== newMode) {
            setMode(newMode);
            setPrice("");
        }
    }

    // Nulstil alle filtre, men behold køb eller leje.
    function clearFilters() {
        setSort("newest");
        setGenre("");
        setPlatform("");
        setPrice("");
        setSearchParams({});
    }

    return (
        <section className={styles.page}>
            <div className={styles.header}>
                <div>
                    <span className={styles.eyebrow}>{renting ? "PLAY YOUR NEXT ADVENTURE" : "OWN YOUR NEXT ADVENTURE"}</span>
                    <h1>{renting ? "Games for rent" : "Games for sale"}</h1>
                    <p>{renting
                        ? "Discover games to rent for seven days."
                        : "Build your collection with new games for every platform."}</p>
                </div>
                <div className={styles.tabs}>
                    <button type="button" className={renting ? styles.tab : styles.activeTab}
                        aria-pressed={!renting} onClick={() => changeMode("buy")}>Games for sale</button>
                    <button type="button" className={renting ? styles.activeTab : styles.tab}
                        aria-pressed={renting} onClick={() => changeMode("rent")}>Games for rent</button>
                </div>
            </div>

            <div className={styles.filters}>
                <div className={styles.filterHeader}>
                    <h2>Filters</h2>
                    <button type="button" className={styles.clear} onClick={clearFilters}>Clear all</button>
                </div>
                {filterError && <p role="alert">{filterError}</p>}
                <div className={styles.fields}>
                    <label>
                        Sort by
                        <select value={sort} onChange={event => setSort(event.target.value)}>
                            <option value="newest">Newest first</option>
                            <option value="name-asc">Name: A–Z</option>
                            <option value="name-desc">Name: Z–A</option>
                            <option value="price-asc">Price: Low to high</option>
                            <option value="price-desc">Price: High to low</option>
                        </select>
                    </label>
                    <label>
                        Genre
                        <select value={genre} onChange={event => setGenre(event.target.value)}>
                            <option value="">All genres</option>
                            {genres.map(item => (
                                <option key={item.genre_id} value={item.name}>{item.name}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Platform
                        <select value={platform} onChange={event => setPlatform(event.target.value)}>
                            <option value="">All platforms</option>
                            {platforms.map(item => (
                                <option key={item.platform_id} value={item.name}>{item.name}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Price
                        <select value={price} onChange={event => setPrice(event.target.value)}>
                            <option value="">Any price</option>
                            {renting ? (
                                <>
                                    <option value="0-19.99">Under 20 kr.</option>
                                    <option value="20-39.99">20–39 kr.</option>
                                    <option value="40-">40 kr. and above</option>
                                </>
                            ) : (
                                <>
                                    <option value="0-99.99">Under 100 kr.</option>
                                    <option value="100-199.99">100–199 kr.</option>
                                    <option value="200-399.99">200–399 kr.</option>
                                    <option value="400-">400 kr. and above</option>
                                </>
                            )}
                        </select>
                    </label>
                </div>
            </div>

            <div className={styles.collection}>
                <div>
                    <span className={styles.eyebrow}>THE FULL COLLECTION</span>
                    <h2>{search ? `Search results for "${search}"` : "All games"}</h2>
                </div>
                {!loading && !result.error && <p aria-live="polite">{result.games.length} {result.games.length === 1 ? "game" : "games"} found</p>}
            </div>
            {loading ? <p role="status">Loading games...</p> : result.error ? (
                <p role="alert">{result.error}</p>
            ) : result.games.length === 0 ? (
                <p>No games match your filters.</p>
            ) : (
                <GameGrid key={filterKey} games={result.games} mode={mode} />
            )}
        </section>
    );
}
