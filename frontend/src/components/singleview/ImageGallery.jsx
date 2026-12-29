import { useState } from "react";
import styles from "./SingleView.module.css";

const arrowLeft = "/arrow_left.svg";
const arrowRight = "/arrow_right.svg";

export default function ImageGallery({ images }) {
  const [index, setIndex] = useState(0);

  if (!images?.length) {
    return <p className="text-text-secondary">No images available.</p>;
  }

  // Brug spillets skærmbilleder i galleriet. Vis coveret, hvis der ikke er skærmbilleder.
  const screenshots = images.filter(image => !image.is_cover);
  const galleryImages = screenshots.length > 0 ? screenshots : images;
  const selected = galleryImages[index];

  function showNext() {
    setIndex((index + 1) % galleryImages.length);
  }

  function showPrevious() {
    setIndex((index - 1 + galleryImages.length) % galleryImages.length);
  }

  return (
    <div className={styles.gallery}>
      {/* Vis det valgte lokale billede. Coveret beskæres ikke. */}
      <div className={styles.galleryMain}>
        <img src={selected.image_path} alt={selected.alt_text || ""}
          className={selected.is_cover ? styles.coverImage : styles.mainImage} />

        {galleryImages.length > 1 && (
          <>
            <button type="button" onClick={showPrevious} aria-label="Previous image"
              className={`${styles.galleryArrow} ${styles.previous}`}>
              <img src={arrowLeft} alt="" />
            </button>
            <button type="button" onClick={showNext} aria-label="Next image"
              className={`${styles.galleryArrow} ${styles.next}`}>
              <img src={arrowRight} alt="" />
            </button>
            {/* Prikker */}
            <div className={styles.dots}>
              {galleryImages.map((image, i) => (
                <button key={image.image_id} type="button" onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1}`} aria-pressed={i === index}
                  className={styles.dot} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className={styles.galleryHeader}>
        <h2>Game images</h2>
        <span>{String(index + 1).padStart(2, "0")} / {String(galleryImages.length).padStart(2, "0")}</span>
      </div>

      {/* Miniaturer */}
      <div className={styles.thumbnails}>
        {galleryImages.map((image, i) => (
          <button key={image.image_id} type="button" onClick={() => setIndex(i)}
            aria-label={image.alt_text || `Show image ${i + 1}`} aria-pressed={i === index}>
            <img src={image.image_path} alt="" loading="lazy"
              className={image.is_cover ? styles.coverImage : styles.mainImage} />
          </button>
        ))}
      </div>
    </div>
  );
}
