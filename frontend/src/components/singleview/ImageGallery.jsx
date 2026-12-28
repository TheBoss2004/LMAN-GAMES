import { useState } from "react";

const arrowLeft = "/arrow_left.svg";
const arrowRight = "/arrow_right.svg";
const dotGray = "/dot_gray.svg";
const dotGreen = "/dot_neon_green.svg";

export default function ImageGallery({ images }) {
  const [index, setIndex] = useState(0);

  if (!images?.length) {
    return null;
  }

  const safeIndex = Math.min(index, images.length - 1);
  const selected = images[safeIndex];

  function showNext() {
    setIndex((currentIndex) =>
      ((Math.min(currentIndex, images.length - 1) + 1) % images.length)
    );
  }

  function showPrevious() {
    setIndex((currentIndex) =>
      (Math.min(currentIndex, images.length - 1) - 1 + images.length) %
      images.length
    );
  }

  return (
    <>
      <div
        className="relative aspect-[4/3] rounded-card border border-borders-primary"
        style={{
          background: `linear-gradient(135deg, ${selected.colors[0]}, ${selected.colors[1]})`,
        }}
      >
        <button
          onClick={showPrevious}
          aria-label="Previous image"
          className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bg-primary/70"
        >
          <img src={arrowLeft} alt="" />
        </button>
        <button
          onClick={showNext}
          aria-label="Next image"
          className="absolute right-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bg-primary/70"
        >
          <img src={arrowRight} alt="" />
        </button>

        {/* Prikker */}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {images.map((image, i) => (
            <img
              key={image.label ?? i}
              src={i === safeIndex ? dotGreen : dotGray}
              alt=""
            />
          ))}
        </div>
      </div>

      <p className="mb-3 mt-6 flex justify-between m_font">
        <span>Explore the Horizon</span>
        <span className="text-text-secondary">{safeIndex + 1} / {images.length}</span>
      </p>

      {/* Miniaturer */}
      <div className="grid grid-cols-3 gap-4">
        {images.map((image, i) => (
          <button
            key={image.label ?? i}
            type="button"
            onClick={() => setIndex(i)}
            className="text-left"
          >
            <div
              className={`aspect-video rounded-controls border-2 ${i === safeIndex ? "border-brand-primary" : "border-transparent"}`}
              style={{ background: `linear-gradient(135deg, ${image.colors[0]}, ${image.colors[1]})` }}
            />
            <span className={`mt-2 block s_font ${i === safeIndex ? "text-brand-primary" : "text-text-secondary"}`}>
              {image.label}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}