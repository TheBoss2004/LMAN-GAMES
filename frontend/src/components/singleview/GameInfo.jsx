import styles from "./SingleView.module.css";

// Vis udgivelsesdatoen som dag, måned og år.
function displayDate(date) {
  if (!date) return "Not specified";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  });
}

export default function GameInfo({ game }) {
  return (
    <div>
      <p className={styles.genre}>{game.genres.join(" / ")}</p>
      <h1 className={styles.title}>{game.title}</h1>

      {/* Platform-tags */}
      <ul className={styles.platforms}>
        {game.platforms.map((platform) => (
          <li key={platform.product_id}>{platform.platform}</li>
        ))}
      </ul>

      {/* Fakta i 2 kolonner */}
      <dl className={styles.facts}>
        <div>
          <dt>Release date</dt>
          <dd>{displayDate(game.releaseDate)}</dd>
        </div>
        <div>
          <dt>Developer</dt>
          <dd>{game.developer || "Not specified"}</dd>
        </div>
        <div>
          <dt>Genre</dt>
          <dd>{game.genres.join(" · ") || "Not specified"}</dd>
        </div>
        <div>
          <dt>Age rating</dt>
          <dd>{game.ageRating}</dd>
        </div>
        <div>
          <dt>Publisher</dt>
          <dd>{game.publisher || "Not specified"}</dd>
        </div>
      </dl>

      <h2 className={styles.aboutTitle}>About the game</h2>
      <p className={styles.description}>{game.description || "No description available."}</p>
    </div>
  );
}
