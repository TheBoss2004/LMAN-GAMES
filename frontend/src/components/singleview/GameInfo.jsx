export default function GameInfo({ game }) {
  return (
    <div>
      <p className="s_font font-semibold uppercase text-brand-primary">{game.genres.join(" / ")}</p>
      <h1 className="mt-2 xxl_title">{game.title}</h1>

      {/* Platform-tags */}
      <ul className="mt-4 flex gap-2">
        {game.platforms.map((platform) => (
          <li key={platform.name} className="rounded-md bg-controls-bg px-3 py-1 s_font">
            {platform.name}
          </li>
        ))}
      </ul>

      {/* Fakta i 2 kolonner */}
      <dl className="mt-6 grid grid-cols-2 gap-5 border-b border-borders-primary pb-6 m_font">
        <div>
          <dt className="s_font text-text-secondary">Release date</dt>
          <dd>{game.releaseDate}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Developer</dt>
          <dd>{game.developer}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Genre</dt>
          <dd>{game.genres.join(" · ")}</dd>
        </div>
        <div>
          <dt className="s_font text-text-secondary">Age rating</dt>
          <dd>{game.ageRating}</dd>
        </div>
      </dl>

      <h2 className="mt-6 m_font font-semibold">About the game</h2>
      <p className="mt-2 m_font leading-relaxed text-text-secondary">{game.description}</p>
    </div>
  );
}