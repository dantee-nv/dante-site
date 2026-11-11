import React from "react";
import { Navigate, useParams } from "react-router-dom";

import { getProjectBySlug } from "../data/projects";
import NotFound from "./NotFound";

// Old links used /<slug>. Send known project slugs to /projects/<slug>.
export default function ProjectSlugRedirect() {
  const { projectSlug } = useParams();

  if (getProjectBySlug(projectSlug)) {
    return <Navigate to={`/projects/${projectSlug}`} replace />;
  }

  return <NotFound />;
}
