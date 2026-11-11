import React from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import usePageTitle from "../hooks/usePageTitle";

const page = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const qualities = [
  {
    icon: "evidence",
    tone: "teal",
    title: "Evidence-first",
    desc: "Every claim traces back to data, a source or a test.",
  },
  {
    icon: "audit",
    tone: "pink",
    title: "Audit-ready",
    desc: "Built the way regulated work has to be: documented and reviewable.",
  },
  {
    icon: "route",
    tone: "orange",
    title: "End to end",
    desc: "From first prototype to a deployed, working system.",
  },
];

const capabilities = [
  {
    title: "AI and LLM systems",
    desc: "RAG, semantic search and LLM workflows that cite their sources.",
    flow: ["question", "retrieve", "cite", "safety check"],
  },
  {
    title: "Data pipelines and automation",
    desc: "Python pipelines that validate their inputs and produce results someone can audit.",
    flow: ["raw", "validate", "quarantine", "release"],
  },
  {
    title: "Full-stack and mobile",
    desc: "React front ends, serverless AWS backends and native iOS apps.",
    flow: ["React", "API Gateway", "Lambda", "DynamoDB"],
  },
  {
    title: "Verification in regulated medtech",
    desc: "Design verification strategy and traceable evidence for FDA submissions.",
    flow: ["risk", "test rationale", "evidence", "submission"],
  },
  {
    title: "Test systems and prototyping",
    desc: "3D-printed fixtures, sensors and CAD that recreate real-world conditions.",
    flow: ["sensor", "fixture", "test run", "data"],
  },
];

function QualityIcon({ icon }) {
  if (icon === "evidence") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5" />
        <circle cx="11" cy="14" r="2.5" />
        <path d="m13 16 2 2" />
      </svg>
    );
  }

  if (icon === "audit") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" />
    </svg>
  );
}

export default function Home() {
  usePageTitle("Home");

  return (
    <Motion.section
      className="hero"
      variants={page}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.15 }}
    >
      <div className="hero-inner">
        <p className="home-eyebrow">
          <span className="home-eyebrow-accent">Los Angeles</span>
          <span aria-hidden="true">/</span>
          <span>R&amp;D engineer, medical devices</span>
        </p>

        <h1 className="headline">
          Building AI and automation for people who can&apos;t afford wrong answers.
        </h1>

        <p className="subhead">
          Six years of medical device engineering, now applied to LLM tools, data pipelines and
          the software around them.
        </p>

        <p className="section-label home-label">How I work</p>
        <ul className="home-qualities">
          {qualities.map((item) => (
            <li className="home-quality" key={item.title}>
              <span className={`icon-ring tone-${item.tone}`}>
                <QualityIcon icon={item.icon} />
              </span>
              <h2 className="home-quality-title">{item.title}</h2>
              <p className="home-quality-desc">{item.desc}</p>
            </li>
          ))}
        </ul>

        <p className="section-label home-label">What I do</p>
        <ul className="home-list">
          {capabilities.map((item) => (
            <li className="home-row" key={item.title}>
              <div className="home-row-text">
                <h3 className="home-row-title">{item.title}</h3>
                <p className="home-row-desc">{item.desc}</p>
              </div>
              <ol className="flow" aria-label={`${item.title}: ${item.flow.join(", ")}`}>
                {item.flow.map((step) => (
                  <li className="flow-node" key={step}>
                    {step}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>

        <nav className="home-links" aria-label="Explore the site">
          <Link to="/projects">See projects</Link>
          <Link to="/background">Read my background</Link>
          <Link to="/contact">Get in touch</Link>
        </nav>
      </div>
    </Motion.section>
  );
}
