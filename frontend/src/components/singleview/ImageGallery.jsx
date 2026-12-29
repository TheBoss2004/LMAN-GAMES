import { useState } from "react";

const arrowLeft = "/arrow_left.svg";
const arrowRight = "/arrow_right.svg";
const dotGray = "/dot_gray.svg";
const dotGreen = "/dot_neon_green.svg";

export default function ImageGallery({ images }) {
  const [index, setIndex] = useState(0);

  if (!images?.length) {
    return <p className="text-text-secondary">No images available.</p>;
  }

  const selected = images[index];

  function showNext() {
    setIndex((index + 1) % images.length);
  }

  function showPrevious() {
    setIndex((index - 1 + images.length) % images.length);
  }

  return (
    <div className="min-w-0">
      {/* Vis det valgte lokale billede uden at beskære det. */}
      <div className="relative aspect-video overflow-hidden rounded-card border border-borders-primary bg-bg-primary">
        <img src={selected.image_path} alt={selected.alt_text || ""} className="h-full w-full object-contain" />

        {images.length > 1 && (
          <>
            <button type="button" onClick={showPrevious} aria-label="Previous image"
              className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bg-primary/70">
              <img src={arrowLeft} alt="" />
            </button>
            <button type="button" onClick={showNext} aria-label="Next image"
              className="absolute right-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bg-primary/70">
              <img src={arrowRight} alt="" />
            </button>
            {/* Prikker */}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-bg-primary/70 p-2">
              {images.map((image, i) => (
                <button key={image.image_id} type="button" onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1}`} aria-pressed={i === index}>
                  <img src={i === index ? dotGreen : dotGray} alt="" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="mb-3 mt-6 flex justify-between m_font">
        <span>Game images</span>
        <span className="text-text-secondary">{index + 1} / {images.length}</span>
      </p>

      {/* Miniaturer */}
      <div className="grid grid-cols-4 gap-3">
        {images.map((image, i) => (
          <button key={image.image_id} type="button" onClick={() => setIndex(i)}
            aria-label={image.alt_text || `Show image ${i + 1}`} aria-pressed={i === index}
            className="text-left">
            <img src={image.image_path} alt="" loading="lazy"
              className={`aspect-video w-full rounded-controls border-2 bg-bg-primary object-contain ${i === index ? "border-brand-primary" : "border-transparent"}`} />
            <span className={`mt-2 block s_font ${i === index ? "text-brand-primary" : "text-text-secondary"}`}>
              {image.is_cover ? "Cover" : `Image ${i + 1}`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
