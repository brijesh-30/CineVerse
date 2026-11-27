const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

export const MOVIE_CATEGORIES = [
  { id: "popular", label: "Popular" },
  { id: "top_rated", label: "Top Rated" },
  { id: "now_playing", label: "Now Playing" },
  { id: "upcoming", label: "Upcoming" },
];

const ALLOWED_CATEGORIES = new Set(MOVIE_CATEGORIES.map((c) => c.id));

/**
 * Fetch a TMDB endpoint with API key validation and HTTP error checking.
 */
async function fetchFromTMDB(endpoint, params = {}, signal) {
  if (!API_KEY) {
    throw new Error(
      "Missing TMDB API key. Set VITE_TMDB_API_KEY in your .env file."
    );
  }

  const searchParams = new URLSearchParams({
    api_key: API_KEY,
    ...params,
  });

  const response = await fetch(`${BASE_URL}${endpoint}?${searchParams}`, {
    signal,
  });

  if (!response.ok) {
    let message = `TMDB request failed (${response.status})`;
    try {
      const errorData = await response.json();
      if (errorData?.status_message) {
        message = errorData.status_message;
      }
    } catch {
      // Ignore JSON parse errors on failed responses
    }
    throw new Error(message);
  }

  return response.json();
}

export const getMoviesByCategory = async (
  category = "popular",
  page = 1,
  signal
) => {
  const safeCategory = ALLOWED_CATEGORIES.has(category) ? category : "popular";
  const data = await fetchFromTMDB(
    `/movie/${safeCategory}`,
    { page: String(page) },
    signal
  );
  return {
    results: data.results ?? [],
    totalPages: data.total_pages ?? 1,
  };
};

export const getPopularMovies = async (page = 1, signal) => {
  const { results } = await getMoviesByCategory("popular", page, signal);
  return results;
};

export const searchMovies = async (query, page = 1, signal) => {
  const data = await fetchFromTMDB(
    "/search/movie",
    { query, page: String(page) },
    signal
  );
  return {
    results: data.results ?? [],
    totalPages: data.total_pages ?? 1,
  };
};

export const getGenres = async (signal) => {
  const data = await fetchFromTMDB("/genre/movie/list", {}, signal);
  return data.genres ?? [];
};

export const getMoviesByGenre = async (genreId, page = 1, signal) => {
  const data = await fetchFromTMDB(
    "/discover/movie",
    {
      with_genres: String(genreId),
      sort_by: "popularity.desc",
      page: String(page),
    },
    signal
  );
  return {
    results: data.results ?? [],
    totalPages: data.total_pages ?? 1,
  };
};

export const getMovieDetails = async (movieId, signal) => {
  return fetchFromTMDB(
    `/movie/${movieId}`,
    { append_to_response: "videos,credits" },
    signal
  );
};
