import { useEffect, useState } from "react";
import { getMovieDetails } from "../services/api";
import { useMovieContext } from "../contexts/MovieContext";
import "../css/MovieDetailsModal.css";

function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function MovieDetailsModal({ movieId, onClose }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext();

  useEffect(() => {
    if (!movieId) return;

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setMovie(null);
    setShowTrailer(false);

    getMovieDetails(movieId, controller.signal)
      .then((data) => {
        setMovie(data);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load movie details.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [movieId]);

  useEffect(() => {
    if (!movieId) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [movieId, onClose]);

  if (!movieId) return null;

  const favorite = movie ? isFavorite(movie.id) : false;
  const videos = movie?.videos?.results ?? [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.find((v) => v.site === "YouTube" && v.type === "Teaser");
  const runtime = formatRuntime(movie?.runtime);
  const director = movie?.credits?.crew?.find(
    (person) => person.job === "Director"
  );
  const topCast = movie?.credits?.cast?.slice(0, 6) ?? [];

  const handleToggleFavorite = () => {
    if (!movie) return;
    if (favorite) {
      removeFromFavorites(movie.id);
    } else {
      addToFavorites(movie);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Movie details"
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        {loading && <div className="modal-status">Loading details...</div>}
        {error && <div className="modal-status modal-error">{error}</div>}

        {movie && (
          <>
            {movie.backdrop_path && !showTrailer && (
              <div
                className="modal-hero"
                style={{
                  backgroundImage: `url(https://image.tmdb.org/t/p/w1280${movie.backdrop_path})`,
                }}
              >
                <div className="modal-hero-fade" />
              </div>
            )}

            {showTrailer && trailer && (
              <div className="modal-trailer-embed">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                  title={`${movie.title} Trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className="modal-inner">
              <div className="modal-body">
                <div className="modal-poster">
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={movie.title}
                    />
                  ) : (
                    <div className="modal-poster-fallback">No Poster</div>
                  )}
                </div>

                <div className="modal-details">
                  <h2>{movie.title}</h2>
                  {movie.tagline && (
                    <p className="modal-tagline">{movie.tagline}</p>
                  )}

                  <div className="modal-stats">
                    {movie.release_date && (
                      <span>{movie.release_date.split("-")[0]}</span>
                    )}
                    {runtime && <span>{runtime}</span>}
                    {movie.vote_average > 0 && (
                      <span className="modal-rating">
                        ★ {movie.vote_average.toFixed(1)}
                      </span>
                    )}
                    {director && <span>Dir. {director.name}</span>}
                  </div>

                  {movie.genres?.length > 0 && (
                    <div className="modal-genres">
                      {movie.genres.map((genre) => (
                        <span key={genre.id} className="genre-chip">
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="modal-overview">
                    {movie.overview || "No overview available for this movie."}
                  </p>

                  <div className="modal-actions">
                    {trailer && (
                      <button
                        type="button"
                        className="modal-trailer-btn"
                        onClick={() => setShowTrailer((prev) => !prev)}
                      >
                        {showTrailer ? "Hide Trailer" : "▶ Play Trailer"}
                      </button>
                    )}

                    <button
                      type="button"
                      className={`modal-fav-btn ${favorite ? "active" : ""}`}
                      onClick={handleToggleFavorite}
                    >
                      {favorite
                        ? "♥ Remove from Favorites"
                        : "♥ Add to Favorites"}
                    </button>

                    {trailer && (
                      <a
                        href={`https://www.youtube.com/watch?v=${trailer.key}`}
                        target="_blank"
                        rel="noreferrer"
                        className="modal-external-link"
                      >
                        Open on YouTube ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {topCast.length > 0 && (
                <div className="modal-cast-section">
                  <h3>Top Cast</h3>
                  <div className="modal-cast-grid">
                    {topCast.map((actor) => (
                      <div key={actor.id} className="cast-card">
                        {actor.profile_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                            alt={actor.name}
                            className="cast-avatar"
                            loading="lazy"
                          />
                        ) : (
                          <div className="cast-avatar cast-avatar-fallback">
                            {getInitials(actor.name)}
                          </div>
                        )}
                        <div className="cast-info">
                          <span className="cast-name">{actor.name}</span>
                          {actor.character && (
                            <span className="cast-character">
                              {actor.character}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MovieDetailsModal;
