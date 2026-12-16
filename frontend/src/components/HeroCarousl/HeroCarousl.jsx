import { useEffect, useState } from "react";
import { Link } from "react-router";
import styles from "./HeroCarousel.module.css";

export default function HeroCarousel({ games }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (games.length === 0) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % games.length), 9000);
    return () => clearTimeout(timer);
  }, [index, games.length]);

  if (games.length === 0) return null;

  const game = games[index];
  const next = () => setIndex((index + 1) % games.length);
  const prev = () => setIndex((index - 1 + games.length) % games.length);

  const counter = `${String(index + 1).padStart(2, "0")} / ${String(games.length).padStart(2, "0")}`;

  return (
    <section
      className={styles.hero}
      style={{ background: `linear-gradient(110deg, var(--bg-card) 35%, ${game.colors[0]} 70%, ${game.colors[1]})` }}
    >
      <div className={styles.content}>
        <p className={styles.label}>Featured / {game.genre}</p>
        <h1 className={styles.title}>{game.title}</h1>
        <p className={styles.description}>{game.description}</p>
        <p className={styles.price}>
          {game.rentPrice} kr. <span>/ 7 days</span>
        </p>
        <div className={styles.actions}>
          <Link to={`/games/${game.id}`} className={styles.primary}>Rent</Link>
          <Link to={`/games/${game.id}`} className={styles.secondary}>View game</Link>
        </div>
      </div>

      <div className={styles.controls}>
        <button onClick={prev} aria-label="Previous game">Previous</button>
        <span>{counter}</span>
        <button onClick={next} aria-label="Next game">Next</button>
      </div>
    </section>
  );
}
