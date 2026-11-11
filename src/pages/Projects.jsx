import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";

import { projectCardList, projects } from "../data/projects";
import usePageTitle from "../hooks/usePageTitle";
import { buildProjectSearchIndex, searchProjects } from "../utils/projectSearch";

const projectSearchIndex = buildProjectSearchIndex(projects);

const quickSearches = [
  {
    label: "RAG",
    query: "rag langchain faiss approved",
    excludeSlugs: ["cabbie-ios"],
  },
  {
    label: "AWS",
    query: "aws lambda api gateway dynamodb bedrock ses",
    excludeSlugs: ["cabbie-ios"],
  },
  {
    label: "Healthcare",
    query: "clinical biomedical medical",
    excludeSlugs: ["cabbie-ios"],
  },
  {
    label: "AI",
    query: "llm openai embeddings model",
  },
  {
    label: "Full Stack",
    query: "react api lambda frontend backend",
  },
  {
    label: "Frontend",
    query: "react ux browser frontend",
  },
  {
    label: "Backend",
    query: "python lambda api gateway dynamodb",
  },
  {
    label: "Evals + Guardrails",
    query: "guardrails grounded approved answers",
  },
  {
    label: "Automation",
    query: "n8n email automation",
    excludeSlugs: ["clinical-ner-finetune", "rag-hr-chatbot"],
  },
  {
    label: "Semantic Search",
    query: "titan reranking scholar",
  },
  {
    label: "Data Pipelines",
    query: "scraping data pipeline playwright",
  },
];

const page = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export default function Projects() {
  usePageTitle(
    "Projects",
    "Case studies from Dante Navarro: RAG and agent systems, data pipelines, automation and apps, each with the result and the build."
  );
  const [draftSearchQuery, setDraftSearchQuery] = useState("");
  const [highlightedProjectSlugList, setHighlightedProjectSlugList] = useState([]);
  const [isDraggingShortcuts, setIsDraggingShortcuts] = useState(false);
  const [selectedQuickSearchLabel, setSelectedQuickSearchLabel] = useState("");
  const shortcutDragState = useRef({
    isDragging: false,
    pointerId: null,
    scrollLeft: 0,
    startX: 0,
  });
  const suppressShortcutClick = useRef(false);
  const featuredProjects = projectCardList.filter((project) => project.featured);
  const otherProjects = projectCardList.filter((project) => !project.featured);
  const highlightedProjectSlugs = new Set(highlightedProjectSlugList);

  function handleSearchChange(event) {
    const nextQuery = event.target.value;
    setDraftSearchQuery(nextQuery);
    setSelectedQuickSearchLabel("");

    if (!nextQuery.trim()) {
      setHighlightedProjectSlugList([]);
    }
  }

  function runSubmittedSearch(query) {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setHighlightedProjectSlugList([]);
      return;
    }

    setHighlightedProjectSlugList(searchProjects(trimmedQuery, projectSearchIndex));
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setSelectedQuickSearchLabel("");
    runSubmittedSearch(draftSearchQuery);
  }

  function handleQuickSearch(quickSearch) {
    if (suppressShortcutClick.current) {
      suppressShortcutClick.current = false;
      return;
    }

    if (selectedQuickSearchLabel === quickSearch.label) {
      setSelectedQuickSearchLabel("");
      setDraftSearchQuery("");
      setHighlightedProjectSlugList([]);
      return;
    }

    setSelectedQuickSearchLabel(quickSearch.label);
    setDraftSearchQuery("");
    const excludedSlugs = new Set(quickSearch.excludeSlugs || []);
    setHighlightedProjectSlugList(
      searchProjects(quickSearch.query, projectSearchIndex).filter((slug) => !excludedSlugs.has(slug))
    );
  }

  function handleShortcutPointerDown(event) {
    if (event.button !== 0) {
      return;
    }

    shortcutDragState.current = {
      isDragging: false,
      pointerId: event.pointerId,
      scrollLeft: event.currentTarget.scrollLeft,
      startX: event.clientX,
    };
  }

  function handleShortcutPointerMove(event) {
    const dragState = shortcutDragState.current;

    if (dragState.pointerId !== event.pointerId) {
      return;
    }

    const nextDistance = event.clientX - dragState.startX;

    if (Math.abs(nextDistance) > 4) {
      dragState.isDragging = true;
      suppressShortcutClick.current = true;
      setIsDraggingShortcuts(true);

      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }

    if (!dragState.isDragging) {
      return;
    }

    event.preventDefault();
    event.currentTarget.scrollLeft = dragState.scrollLeft - nextDistance;
  }

  function handleShortcutPointerEnd(event) {
    if (shortcutDragState.current.pointerId !== event.pointerId) {
      return;
    }

    shortcutDragState.current.pointerId = null;
    shortcutDragState.current.isDragging = false;
    setIsDraggingShortcuts(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleSearchKeyDown(event) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    runSubmittedSearch(draftSearchQuery);
  }

  function formatStatus(status) {
    if (!status) {
      return "";
    }

    return status
      .split("-")
      .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
      .join(" ");
  }

  return (
    <Motion.section
      className="page"
      variants={page}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.15 }}
    >
      <div className="projects-header">
        <div className="projects-header-copy">
          <Motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04, duration: 0.45 }}
          >
            Projects
          </Motion.h2>
          <Motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.09, duration: 0.5 }}
          >
            Explore shipped work, in-progress builds and{" "}
            <span className="projects-copy-break">upcoming experiments.</span>
          </Motion.p>
        </div>

        <Motion.form
          className="projects-search"
          role="search"
          onSubmit={handleSearchSubmit}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.11, duration: 0.45 }}
        >
          <div className="projects-search-main">
            <label className="sr-only" htmlFor="projects-search-input">
              Search projects
            </label>
            <div className="projects-search-control">
              <input
                id="projects-search-input"
                className="projects-search-input"
                type="search"
                value={draftSearchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search projects by skill, stack, or outcome"
                autoComplete="off"
              />
              <button className="projects-search-submit" type="submit">
                Search
              </button>
            </div>
            <div className="projects-search-info-wrap">
              <button
                className="projects-search-info"
                type="button"
                aria-label="About project search"
                aria-describedby="projects-search-tooltip"
              >
                i
              </button>
              <span
                className="projects-search-tooltip"
                id="projects-search-tooltip"
                role="tooltip"
              >
                Local search highlights matching project cards from the full project
                context. No generated answers, snippets, API calls, or RAG. For this use
                case, simpler retrieval is the right tool.
              </span>
            </div>
          </div>
          <div
            className={`projects-search-shortcuts${isDraggingShortcuts ? " dragging" : ""}`}
            aria-label="Suggested project searches"
            onPointerCancel={handleShortcutPointerEnd}
            onPointerDown={handleShortcutPointerDown}
            onPointerMove={handleShortcutPointerMove}
            onPointerUp={handleShortcutPointerEnd}
          >
            {quickSearches.map((quickSearch) => (
              <button
                className={`projects-search-chip${
                  selectedQuickSearchLabel === quickSearch.label ? " active" : ""
                }`}
                key={quickSearch.label}
                type="button"
                aria-pressed={selectedQuickSearchLabel === quickSearch.label}
                onClick={() => handleQuickSearch(quickSearch)}
              >
                {quickSearch.label}
              </button>
            ))}
          </div>
        </Motion.form>
      </div>

      <p className="section-label projects-label">Featured</p>
      <ul className="featured-list">
        {featuredProjects.map((project) => (
          <li key={project.slug}>
            <Link
              className={`featured-card${highlightedProjectSlugs.has(project.slug) ? " search-match" : ""}`}
              to={`/projects/${project.slug}`}
            >
              <div className="featured-card-top">
                <h3 className="featured-card-title">{project.title}</h3>
                <span className={`project-status ${project.status}`}>
                  {formatStatus(project.status)}
                </span>
              </div>
              <p className="featured-card-summary">{project.summary}</p>
              {project.flow.length > 0 ? (
                <ol className="flow" aria-label={`${project.title}: ${project.flow.join(", ")}`}>
                  {project.flow.map((step) => (
                    <li className="flow-node" key={step}>
                      {step}
                    </li>
                  ))}
                </ol>
              ) : null}
              <ul
                className="project-skill-list project-skill-list-outline"
                aria-label={`${project.title} skills`}
              >
                {(project.atGlance?.skills || []).slice(0, 4).map((skill, index) => (
                  <li
                    className="project-skill-chip project-skill-chip-outline"
                    key={`${project.slug}-skill-${skill.label}-${index}`}
                  >
                    {skill.label}
                  </li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>

      <p className="section-label projects-label">More projects</p>
      <ul className="project-rows">
        {otherProjects.map((project) => (
          <li key={project.slug}>
            <Link
              className={`project-row${highlightedProjectSlugs.has(project.slug) ? " search-match" : ""}`}
              to={`/projects/${project.slug}`}
            >
              <span className="project-row-title">{project.title}</span>
              <span className={`project-status ${project.status}`}>
                {formatStatus(project.status)}
              </span>
              <span className="project-row-summary">{project.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Motion.section>
  );
}
