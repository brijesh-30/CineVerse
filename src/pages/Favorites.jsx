import "../css/Favorites.css";
import { Link } from "react-router-dom";
import { useMovieContext } from "../contexts/MovieContext";
import MovieCard from "../components/MovieCard";

function Favorites({ onSelectMovie }) {
  const { favorites, clearFavorites } = useMovieContext();

  if (favorites.length > 0) {
    return (
      <div className="favorites">
        <div className="favorites-header">
          <h2>Your Favorites ({favorites.length})</h2>
          <button
            type="button"
            className="clear-favorites-btn"
            onClick={clearFavorites}
          >
            Clear All
          </button>
        </div>
        <div className="movies-grid">
          {favorites.map((movie) => (
            <MovieCard
              movie={movie}
              key={movie.id}
              onSelect={onSelectMovie}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-empty">
      <h2>No Favorite Movies Yet</h2>
      <p>Start adding movies to your favorites and they will appear here!</p>
      <Link to="/" className="browse-movies-link">
        Browse Movies
      </Link>
    </div>
  );
}

export default Favorites;
