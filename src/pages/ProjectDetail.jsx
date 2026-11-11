import React from "react";
import { Link, useParams } from "react-router-dom";
import { motion as Motion } from "framer-motion";

import BarChart from "../components/BarChart";
import { getProjectBySlug } from "../data/projects";
import usePageTitle from "../hooks/usePageTitle";
import NotFound from "./NotFound";

const AmcThirtyDayWatchSignupPanel = React.lazy(() => import("../components/AmcThirtyDayWatchSignupPanel"));
const CodingChallengeChatPanel = React.lazy(() => import("../components/CodingChallengeChatPanel"));
const ClinicalRagDemoPanel = React.lazy(() => import("../components/ClinicalRagDemoPanel"));
const MermaidDiagram = React.lazy(() => import("../components/MermaidDiagram"));
const OphthalmicPipelineDemoPanel = React.lazy(() => import("../components/OphthalmicPipelineDemoPanel"));
const PaperSearchDemoPanel = React.lazy(() => import("../components/PaperSearchDemoPanel"));
const ProjectDemoPanel = React.lazy(() => import("../components/ProjectDemoPanel"));

const page = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

function formatStatus(status) {
  if (!status) {
    return "";
  }

  return status
    .split("-")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function formatSkillLane(lane) {
  if (lane === "ai") {
    return "AI";
  }

  if (!lane) {
    return "General";
  }

  return `${lane.charAt(0).toUpperCase()}${lane.slice(1)}`;
}

function renderMetaRows(meta) {
  const rows = [
    { label: "Role", value: meta?.role },
    { label: "Stack", value: meta?.stack },
  ].filter((row) => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <div className="project-meta">
      {rows.map((row) => (
        <p key={row.label} className="project-meta-line">
          <span className="project-meta-label">{row.label}:</span> {row.value}
        </p>
      ))}
    </div>
  );
}

function renderCtaAction(action, index) {
  if (!action?.label || !action?.to) {
    return null;
  }

  if (action.external) {
    return (
      <a
        key={`${action.label}-${index}`}
        className="btn ghost"
        href={action.to}
        target="_blank"
        rel="noreferrer"
      >
        {action.label}
      </a>
    );
  }

  return (
    <Link key={`${action.label}-${index}`} className="btn ghost" to={action.to}>
      {action.label}
    </Link>
  );
}

function DemoPanel({ slug }) {
  const panels = {
    "rag-hr-chatbot": ProjectDemoPanel,
    "semantic-paper-search-bedrock": PaperSearchDemoPanel,
    "clinical-rag": ClinicalRagDemoPanel,
    "ophthalmic-imaging-pipeline": OphthalmicPipelineDemoPanel,
    "coding-challenge-chatbot": CodingChallengeChatPanel,
  };
  const Panel = panels[slug];

  if (!Panel) {
    return null;
  }

  return (
    <React.Suspense fallback={null}>
      <Panel />
    </React.Suspense>
  );
}

export default function ProjectDetail() {
  const { projectSlug } = useParams();
  const project = getProjectBySlug(projectSlug);
  usePageTitle(
    project ? project.title : "Page not found",
    project ? project.cardSummary || project.summary : undefined
  );

  if (!project) {
    return <NotFound />;
  }

  const ctaActions = project.cta.filter((action) => action?.label && action?.to);
  const lead = [project.opportunity?.problem, project.opportunity?.fix].filter(Boolean).join(" ");
  const result = project.opportunity?.outcome || "";
  const atGlanceSkills = project.atGlance?.skills || [];
  const atGlanceMetrics = project.atGlance?.metrics || [];
  const shouldRenderAmcSignup = project.slug === "amc-imax-scraper-n8n-automation";

  return (
    <Motion.section
      className="page"
      variants={page}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.15 }}
    >
      <Link className="btn ghost" to="/projects">
        Back to Projects
      </Link>

      <header className="project-detail-hero">
        <div className="project-detail-title-row">
          <h2>{project.title}</h2>
          {project.status ? (
            <span className={`project-status ${project.status}`}>
              {formatStatus(project.status)}
            </span>
          ) : null}
        </div>
        <p>{project.summary}</p>
        {renderMetaRows(project.meta)}
      </header>

      {result ? (
        <section className="project-result" aria-label="Result">
          <p className="section-label">Result</p>
          <p className="project-result-text">{result}</p>
        </section>
      ) : null}

      {atGlanceSkills.length > 0 || atGlanceMetrics.length > 0 ? (
        <section className="project-section project-at-glance">
          <h3>At a Glance</h3>

          {atGlanceSkills.length > 0 ? (
            <div>
              <h4>Skills Used</h4>
              <ul className="project-skill-list" aria-label={`${project.title} skills used`}>
                {atGlanceSkills.map((skill, index) => (
                  <li
                    className={`project-skill-chip lane-${skill.lane}`}
                    key={`${project.slug}-detail-skill-${skill.label}-${index}`}
                  >
                    <span className="project-skill-lane">{formatSkillLane(skill.lane)}</span>
                    <span>{skill.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {atGlanceMetrics.length > 0 ? (
            <div>
              <h4>Project Signals</h4>
              <ul className="project-metric-row" aria-label={`${project.title} project signals`}>
                {atGlanceMetrics.map((metric, index) => (
                  <li
                    className={`project-metric-pill tone-${metric.tone}`}
                    key={`${project.slug}-detail-metric-${metric.label}-${index}`}
                  >
                    <span className="project-metric-label">{metric.label}</span>
                    <span className="project-metric-value">{metric.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="project-case-study">
        {lead ? <p className="project-lead">{lead}</p> : null}

        {project.template === "stub" ? (
          <section className="project-section">
            <h3>In Progress</h3>
            <p>
              This page is intentionally lightweight while the project is being defined and
              built. It will expand into a full case study as work ships.
            </p>
          </section>
        ) : null}

        {project.sections.length > 0 ? (
          <div className="project-sections">
            {project.sections.map((section) => (
              <React.Fragment key={section.heading}>
                <section className="project-section">
                  <h3>{section.heading}</h3>
                  {section.body ? <p>{section.body}</p> : null}
                  {section.visual?.kind === "mermaid" ? (
                    <React.Suspense fallback={null}>
                      <MermaidDiagram
                        markdown={section.visual.markdown}
                        caption={section.visual.caption}
                        ariaLabel={section.visual.caption || `${section.heading} diagram`}
                      />
                    </React.Suspense>
                  ) : null}
                  {section.visual?.kind === "bars" ? (
                    <BarChart
                      title={section.visual.title}
                      groups={section.visual.groups}
                      caption={section.visual.caption}
                    />
                  ) : null}
                  {section.visual?.kind === "image" && section.visual.src ? (
                    <figure className="project-diagram project-diagram-image">
                      <img
                        className="project-diagram-image-media"
                        src={section.visual.src}
                        alt={
                          section.visual.alt || section.visual.caption || `${section.heading} visual`
                        }
                        loading="lazy"
                      />
                      {section.visual.caption ? (
                        <figcaption className="project-diagram-caption">
                          {section.visual.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : null}
                  {Array.isArray(section.bullets) && section.bullets.length > 0 ? (
                    <ul>
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>

                {shouldRenderAmcSignup && section.heading === "Work Completed" ? (
                  <React.Suspense fallback={null}>
                    <AmcThirtyDayWatchSignupPanel />
                  </React.Suspense>
                ) : null}
              </React.Fragment>
            ))}
          </div>
        ) : null}

        {project.highlights.length > 0 ? (
          <section className="project-highlights">
            <h3>Highlights</h3>
            <ul>
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <DemoPanel slug={project.slug} />

      {ctaActions.length > 0 ? (
        <div className="project-cta-row">
          {ctaActions.map((action, index) => renderCtaAction(action, index))}
        </div>
      ) : null}
    </Motion.section>
  );
}
