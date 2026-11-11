import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Layout from "./components/Layout";
import Home from "./pages/Home";

const Projects = React.lazy(() => import("./pages/Projects"));
const ProjectDetail = React.lazy(() => import("./pages/ProjectDetail"));
const ProjectSlugRedirect = React.lazy(() => import("./pages/ProjectSlugRedirect"));
const Background = React.lazy(() => import("./pages/Background"));
const Contact = React.lazy(() => import("./pages/Contact"));
const NotFound = React.lazy(() => import("./pages/NotFound"));

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      <React.Suspense fallback={null}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:projectSlug" element={<ProjectDetail />} />
            <Route path="/background" element={<Background />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/:projectSlug" element={<ProjectSlugRedirect />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </React.Suspense>
    </Layout>
  );
}
