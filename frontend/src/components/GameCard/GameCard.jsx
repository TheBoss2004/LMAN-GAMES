import { Link } from "react-router";
import Badge from "../bagde/bagde.jsx";
import styles from "./GameCard.module.css";

export default function GameCard({ game }) {
  const { id, title, ageRating, genre, platforms, rentPrice, stock, colors } = game;

  return (
    <article className={styles.card}>
      {/* Vis coverbilledet, når spillet har et billede. */}
      <div
        className={styles.image}
        style={{
          backgroundColor: colors[0],
          backgroundImage: game.coverImage
            ? `url(${game.coverImage})`
            : "none"
        }}
      >
        <Badge stock={stock} />
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.pegi}>{ageRating}</span>
        </div>
        <p className={styles.meta}>{genre}</p>
        <p className={styles.meta}>{platforms}</p>

        <div className={styles.footer}>
          <p className={styles.price}>
            {game.fromPrice && <span className={styles.from}>From </span>}
            {rentPrice} kr. <span>/ 7 days</span>
          </p>
          <Link to={`/games/${id}`} className={styles.button}>Rent Now</Link>
        </div>
      </div>
    </article>
  );
}
