import MovieCard from "../components/MovieCard";
import { useState, useEffect, useCallback } from "react";
import {
  searchMovies,
  getMoviesByCategory,
  getMoviesByGenre,
  getGenres,
  MOVIE_CATEGORIES,
} from "../services/api";
import { useMovieContext } from "../contexts/MovieContext";
import "../css/Home.css";

const SKELETON_COUNT = 12;

function mergeUniqueMovies(existing, incoming) {
  const seen = new Set(existing.map((movie) => movie.id));
  const unique = incoming.filter((movie) => !seen.has(movie.id));
  return [...existing, ...unique];
}

function Home({ onSelectMovie }) {
  const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [category, setCategory] = useState("popular");
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getGenres(controller.signal)
      .then((list) => setGenres(list))
      .catch(() => {
        // Genre bar is optional; ignore non-critical load errors
      });
    return () => controller.abort();
  }, []);

  const fetchMovies = useCallback(
    async ({
      query,
      selectedCategory,
      genreId,
      targetPage,
      append,
      signal,
    }) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        let data;
        if (query) {
          data = await searchMovies(query, targetPage, signal);
        } else if (genreId !== null) {
          data = await getMoviesByGenre(genreId, targetPage, signal);
        } else {
          data = await getMoviesByCategory(selectedCategory, targetPage, signal);
        }

        setMovies((prev) =>
          append ? mergeUniqueMovies(prev, data.results) : data.results
        );
        setTotalPages(data.totalPages);
        setPage(targetPage);
        setError(null);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load movies...");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchMovies({
      query: activeQuery,
      selectedCategory: category,
      genreId: selectedGenre,
      targetPage: 1,
      append: false,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [activeQuery, category, selectedGenre, fetchMovies]);

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveQuery(searchQuery.trim());
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setActiveQuery("");
  };

  const handleCategoryChange = (nextCategory) => {
    setSearchQuery("");
    setActiveQuery("");
    setSelectedGenre(null);
    setCategory(nextCategory);
  };

  const handleGenreChange = (genreId) => {
    setSearchQuery("");
    setActiveQuery("");
    setSelectedGenre((prev) => (prev === genreId ? null : genreId));
  };

  const handleLoadMore = () => {
    if (loadingMore || page >= totalPages) return;
    fetchMovies({
      query: activeQuery,
      selectedCategory: category,
      genreId: selectedGenre,
      targetPage: page + 1,
      append: true,
    });
  };

  const activeCategoryLabel =
    MOVIE_CATEGORIES.find((c) => c.id === category)?.label || "Popular";
  const activeGenreName =
    genres.find((g) => g.id === selectedGenre)?.name || null;

  const featuredMovie =
    !loading && !activeQuery && movies.length > 0
      ? movies.find((m) => m.backdrop_path) || movies[0]
      : null;
  const featuredFavorite = featuredMovie ? isFavorite(featuredMovie.id) : false;

  const handleToggleFeaturedFavorite = () => {
    if (!featuredMovie) return;
    if (featuredFavorite) {
      removeFromFavorites(featuredMovie.id);
    } else {
      addToFavorites(featuredMovie);
    }
  };

  return (
    <div className="home">
      {featuredMovie && (
        <section
          className="hero-banner"
          style={
            featuredMovie.backdrop_path
              ? {
                  backgroundImage: `url(https://image.tmdb.org/t/p/w1280${featuredMovie.backdrop_path})`,
                }
              : undefined
          }
        >
          <div className="hero-overlay">
            <div className="hero-content">
              <span className="hero-badge">
                Featured • {activeGenreName || activeCategoryLabel}
              </span>
              <h1>{featuredMovie.title}</h1>
              <div className="hero-meta">
                {featuredMovie.release_date && (
                  <span>{featuredMovie.release_date.split("-")[0]}</span>
                )}
                {featuredMovie.vote_average > 0 && (
                  <span className="hero-rating">
                    ★ {featuredMovie.vote_average.toFixed(1)}
                  </span>
                )}
              </div>
              {featuredMovie.overview && (
                <p className="hero-overview">{featuredMovie.overview}</p>
              )}
              <div className="hero-actions">
                <button
                  type="button"
                  className="hero-primary-btn"
                  onClick={() => onSelectMovie?.(featuredMovie.id)}
                >
                  ▶ Watch &amp; Details
                </button>
                <button
                  type="button"
                  className={`hero-secondary-btn ${
                    featuredFavorite ? "active" : ""
                  }`}
                  onClick={handleToggleFeaturedFavorite}
                >
                  {featuredFavorite ? "♥ In Favorites" : "♥ Add to Favorites"}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-wrapper">
          <input
            type="text"
            placeholder="Search for movies..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value;
              setSearchQuery(value);
              if (!value.trim() && activeQuery) {
                setActiveQuery("");
              }
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      <div className="category-tabs" role="tablist" aria-label="Movie categories">
        {MOVIE_CATEGORIES.map((item) => {
          const isActive =
            !activeQuery && selectedGenre === null && category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-tab ${isActive ? "active" : ""}`}
              onClick={() => handleCategoryChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {genres.length > 0 && (
        <div className="genre-bar" aria-label="Filter by genre">
          <button
            type="button"
            className={`genre-pill ${
              !activeQuery && selectedGenre === null ? "active" : ""
            }`}
            onClick={() => handleGenreChange(null)}
          >
            All Genres
          </button>
          {genres.map((genre) => {
            const isActive = !activeQuery && selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                className={`genre-pill ${isActive ? "active" : ""}`}
                onClick={() => handleGenreChange(genre.id)}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      )}

      {activeQuery && (
        <div className="search-status">
          Showing results for <strong>&ldquo;{activeQuery}&rdquo;</strong>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="movies-grid" aria-label="Loading movies">
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <div className="skeleton-card" key={index} aria-hidden="true">
              <div className="skeleton-poster shimmer" />
              <div className="skeleton-info">
                <div className="skeleton-line title shimmer" />
                <div className="skeleton-line meta shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : movies.length === 0 && !error ? (
        <div className="empty-results">
          <h3>No movies found</h3>
          <p>
            {activeQuery
              ? `No matches for "${activeQuery}". Try another title.`
              : "No movies available right now."}
          </p>
        </div>
      ) : (
        <>
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard
                movie={movie}
                key={movie.id}
                onSelect={onSelectMovie}
              />
            ))}
          </div>

          {page < totalPages && (
            <div className="pagination-container">
              <button
                type="button"
                className="load-more-btn"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
