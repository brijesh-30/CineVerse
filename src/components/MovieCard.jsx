import { useState } from "react";
import "../css/MovieCard.css";
import { useMovieContext } from "../contexts/MovieContext";

function MovieCard({ movie, onSelect }) {
  const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext();
  const [imgError, setImgError] = useState(false);
  const favorite = isFavorite(movie.id);

  function onFavoriteClick(e) {
    e.stopPropagation();
    if (favorite) {
      removeFromFavorites(movie.id);
    } else {
      addToFavorites(movie);
    }
  }

  function handleCardClick() {
    if (onSelect) {
      onSelect(movie.id);
    }
  }

  function handleKeyDown(e) {
    if (onSelect && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onSelect(movie.id);
    }
  }

  const releaseYear = movie.release_date?.split("-")[0] || "TBA";
  const rating =
    typeof movie.vote_average === "number" && movie.vote_average > 0
      ? movie.vote_average.toFixed(1)
      : null;
  const hasPoster = Boolean(movie.poster_path) && !imgError;

  return (
    <div
      className={`movie-card ${onSelect ? "clickable" : ""}`}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      <div className="movie-poster">
        {hasPoster ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="movie-poster-fallback">
            <span>No Poster Available</span>
          </div>
        )}

        <button
          type="button"
          className={`favorite-btn ${favorite ? "active" : ""}`}
          onClick={onFavoriteClick}
          aria-label={
            favorite
              ? `Remove ${movie.title} from favorites`
              : `Add ${movie.title} to favorites`
          }
          aria-pressed={favorite}
        >
          ♥
        </button>

        {onSelect && (
          <div className="movie-overlay">
            <span className="view-details-hint">View Details</span>
          </div>
        )}
      </div>

      <div className="movie-info">
        <h3 title={movie.title}>{movie.title}</h3>
        <div className="movie-meta">
          <p>{releaseYear}</p>
          {rating && <span className="movie-rating">★ {rating}</span>}
        </div>
      </div>
    </div>
  );
}

export default MovieCard;
