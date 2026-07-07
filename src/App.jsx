import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar    from "./components/Navbar";
import Footer    from "./components/Footer";
import Home      from "./pages/Home";
import Heroes    from "./pages/Heroes";
import HeroDetail from "./pages/HeroDetail";
import Wars      from "./pages/Wars";
import WarDetail  from "./pages/WarDetail";
import MapPage   from "./pages/MapPage";
import Leaders   from "./pages/Leaders";
import Ministers from "./pages/Ministers";
import Quiz      from "./pages/Quiz";
import SearchResults from "./pages/SearchResults";

import "./styles.css";
import "./components/Navbar.css";
import "./components/PlaqueCard.css";
import "./pages/Home.css";
import "./pages/Pages.css";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/heroes"      element={<Heroes />} />
          <Route path="/heroes/:id"  element={<HeroDetail />} />
          <Route path="/wars"        element={<Wars />} />
          <Route path="/wars/:id"    element={<WarDetail />} />
          <Route path="/map"         element={<MapPage />} />
          <Route path="/leaders"     element={<Leaders />} />
          <Route path="/ministers"   element={<Ministers />} />
          <Route path="/quiz"        element={<Quiz />} />
          <Route path="/search"      element={<SearchResults />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
