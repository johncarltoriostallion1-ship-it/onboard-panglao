import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import "./styles.css";
import Layout from "./components/Layout";
import Admin from "./pages/Admin";
import { SiteProvider } from "./site";
import { About, Contact, Gallery, Home, Packages, Reviews, Rooms, Tours, Videos } from "./pages/Pages";

const Router = import.meta.env.VITE_HASH_ROUTER === "1" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SiteProvider>
    <Router>
      <Routes>
        <Route path="admin/*" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="packages" element={<Packages />} />
          <Route path="tours" element={<Tours />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="videos" element={<Videos />} />
          <Route path="about" element={<About />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </Router>
    </SiteProvider>
  </StrictMode>
);
