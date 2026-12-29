export default function GameInfo({ game }) {
  return (
    <div>
      <p className="s_font font-semibold uppercase text-brand-primary">{game.genres.join(" / ")}</p>
      <h1 className="mt-2 xxl_title">{game.title}</h1>

      {/* Platform-tags */}
      <ul className="mt-4 flex flex-wrap gap-2">
        {game.platforms.map((platform) => (
          <li key={platform.product_id} className="rounded-md bg-controls-bg px-3 py-1 s_font">
            {platform.platform}
          </li>
        ))}
      </ul>

      {/* Fakta i 2 kolonner */}
      <dl className="mt-6 grid grid-cols-2 gap-5 border-b border-borders-primary pb-6 m_font">
        <div>
          <dt className="s_font text-text-secondary">Release date</dt>
          <dd>{game.releaseDate || "Not specified"}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Developer</dt>
          <dd>{game.developer || "Not specified"}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Publisher</dt>
          <dd>{game.publisher || "Not specified"}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Genre</dt>
          <dd>{game.genres.join(" · ") || "Not specified"}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Age rating</dt>
          <dd>{game.ageRating}</dd>
        </div>
      </dl>

      <h2 className="mt-6 m_font font-semibold">About the game</h2>
      <p className="mt-2 m_font leading-relaxed text-text-secondary">{game.description || "No description available."}</p>
    </div>
  );
}