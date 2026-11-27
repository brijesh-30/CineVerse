# CineVerse

A modern, responsive React + Vite movie discovery web app powered by **The Movie Database (TMDB) API**. Browse trending films, filter by category or genre, watch trailers inline, explore cast details, and save your favorite movies locally.

## Features

- **Hero Spotlight Banner**: Highlights the top movie of the active feed with quick access to details and favorites.
- **Category & Genre Filtering**: Switch between *Popular*, *Top Rated*, *Now Playing*, and *Upcoming*, or filter by TMDB genres.
- **Movie Search & Pagination**: Search movies by title with instant clear/reset, empty-state handling, and *Load More* pagination.
- **Movie Details Modal**: View backdrop artwork, synopsis, runtime, TMDB rating, genres, director, top cast, and an inline YouTube trailer player.
- **Persistent Favorites**: Save and manage favorite movies in `localStorage` with a live favorites counter in the navigation bar.
- **Polished Dark UI**: Shimmer skeleton loaders, poster fallbacks for missing artwork, and mobile-friendly layouts.

## Tech Stack

- **React 18** + **React Router v6**
- **Vite**
- **TMDB API v3**
- **ESLint**

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A free **TMDB API Key (v3)** from [The Movie Database](https://www.themoviedb.org/settings/api)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a `.env` file in the project root (you can copy `.env.example`):
   ```env
   VITE_TMDB_API_KEY=your_tmdb_api_key_here
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint across the project

## Project Structure

```text
src/
├── components/
│   ├── MovieCard.jsx          # Movie card with poster fallback, rating, and favorite button
│   ├── MovieDetailsModal.jsx  # Details modal with backdrop, inline trailer, and cast
│   └── NavBar.jsx             # Navigation bar with active link states and favorites badge
├── contexts/
│   └── MovieContext.jsx       # Favorites state persisted in localStorage
├── css/                       # Component and page stylesheets
├── pages/
│   ├── Home.jsx               # Hero banner, search, categories, genres, and movie grid
│   └── Favorites.jsx          # Saved favorites page and empty state
├── services/
│   └── api.js                 # TMDB API client and error handling
├── App.jsx
└── main.jsx
```

## Attribution

This project uses the **TMDB API** but is not endorsed or certified by TMDB.
