import { useState } from "react";
import "./css/App.css";
import Favorites from "./pages/Favorites";
import Home from "./pages/Home";
import { Routes, Route } from "react-router-dom";
import { MovieProvider } from "./contexts/MovieContext";
import NavBar from "./components/NavBar";
import MovieDetailsModal from "./components/MovieDetailsModal";

function App() {
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  return (
    <MovieProvider>
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={<Home onSelectMovie={setSelectedMovieId} />}
          />
          <Route
            path="/favorites"
            element={<Favorites onSelectMovie={setSelectedMovieId} />}
          />
        </Routes>
      </main>
      <MovieDetailsModal
        movieId={selectedMovieId}
        onClose={() => setSelectedMovieId(null)}
      />
    </MovieProvider>
  );
}

export default App;
