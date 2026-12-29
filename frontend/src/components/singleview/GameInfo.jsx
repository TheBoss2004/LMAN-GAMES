import { useEffect, useRef, useState } from "react";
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
  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const descriptionRef = useRef(null);

  // Tjek om beskrivelsen fylder mere end tre linjer, også når vinduet ændrer størrelse.
  useEffect(() => {
    if (expanded) return;

    const description = descriptionRef.current;
    const observer = new ResizeObserver(() => {
      setHasMore(description.scrollHeight > description.clientHeight + 1);
    });

    observer.observe(description);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <div>
      <p className={styles.genre}>{game.genres.join(" / ")}</p>
      <h1 className={styles.title}>{game.title}</h1>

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
        {/* Platform-tags */}
        <div>
          <dt>Platforms</dt>
          <dd>
            {game.platforms.length > 0 ? (
              <ul className={styles.platforms}>
                {game.platforms.map((platform) => (
                  <li key={platform.product_id}>{platform.platform}</li>
                ))}
              </ul>
            ) : "Not specified"}
          </dd>
        </div>
      </dl>

      <h2 className={styles.aboutTitle}>About the game</h2>
      {/* Vis højst tre linjer, indtil brugeren vælger at læse mere. */}
      <p
        id={`game-description-${game.id}`}
        ref={descriptionRef}
        className={expanded ? styles.description : `${styles.description} ${styles.descriptionPreview}`}
      >
        {game.description || "No description available."}
      </p>
      {(hasMore || expanded) && (
        <button
          type="button"
          className={styles.readMore}
          aria-expanded={expanded}
          aria-controls={`game-description-${game.id}`}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "... Read more"}
        </button>
      )}
    </div>
  );
}
