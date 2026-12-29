import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { getGameById } from "../api/gamesApi.js";
import ImageGallery from "../components/singleview/ImageGallery.jsx";
import GameInfo from "../components/singleview/GameInfo.jsx";
import PurchasePanel from "../components/singleview/PurchasePanel.jsx";

const backArrow = "/gray_arrow_line_right.svg";

export default function GameDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);

  // Hent spillet igen, hvis brugeren åbner et andet spil.
  useEffect(() => {
    let active = true;

    async function loadGame() {
      try {
        const game = await getGameById(id);
        if (active) setResult({ id: id, game: game, error: "" });
      } catch (error) {
        if (active) setResult({ id: id, game: null, error: error.message });
      }
    }

    loadGame();

    return () => { active = false; };
  }, [id]);

  const loading = !result || result.id !== id;
  const game = result?.game;
  const backTo = location.state?.backTo || "/games";

  return (
    <div className="text-left text-text-primary">
      <Link to={backTo} state={{ mode: location.state?.mode }} className="mb-6 inline-flex items-center gap-2 m_font text-text-secondary hover:text-text-primary">
        <img src={backArrow} alt="" className="rotate-180" />
        Back to games
      </Link>

      {loading ? <p role="status">Loading...</p> : result.error ? (
        <p role="alert" className="text-warning-tag-text">{result.error}</p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-2">
          <ImageGallery key={game.id} images={game.images} />
          <div className="min-w-0">
            <GameInfo game={game} />
            <PurchasePanel key={game.id} game={game}
              initialMode={location.state?.mode} initialPlatform={location.state?.platform} />
          </div>
        </div>
      )}
    </div>
  );
}
