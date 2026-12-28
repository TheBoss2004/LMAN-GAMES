import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getGameById } from "../api/gamesApi.js";
import ImageGallery from "../components/singleview/ImageGallery.jsx";
import GameInfo from "../components/singleview/GameInfo.jsx";
import PurchasePanel from "../components/singleview/PurchasePanel.jsx";

const backArrow = "/gray_arrow_line_right.svg";

export default function GameDetailPage() {
  const { id } = useParams(); 

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadGame() {
      setLoading(true);
      setError(null);
      try {
        const data = await getGameById(id);
        setGame(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadGame();
  }, [id]);

  if (loading) return <p className="text-text-secondary">Loading...</p>;
  if (error) return <p className="text-warning-tag-text">{error}</p>;

  return (
    <div>
      <Link to="/games" className="mb-6 inline-flex items-center gap-2 m_font text-text-secondary hover:text-text-primary">
        <img src={backArrow} alt="" className="rotate-180" />
        Back to games
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <ImageGallery images={game.images} />
        <div>
          <GameInfo game={game} />
          <PurchasePanel key={game.id} game={game} />
        </div>
      </div>
    </div>
  );
}
