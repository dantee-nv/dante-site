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
  { value: "Evidence-first", label: "Every claim traces back to data, a source or a test." },
  { value: "Audit-ready", label: "Built the way regulated work has to be: documented and reviewable." },
  { value: "End to end", label: "From first prototype to a deployed, working system." },
];

const capabilities = [
  {
    title: "AI and LLM systems",
    desc: "RAG, semantic search and LLM workflows that cite their sources, with latency, cost and safety checks built in.",
    tags: "RAG, embeddings, evals, guardrails",
  },
  {
    title: "Data pipelines and automation",
    desc: "Python pipelines that replace manual processing, validate their inputs and produce results someone can audit.",
    tags: "Python, Dagster, AWS, Playwright",
  },
  {
    title: "Full-stack and mobile",
    desc: "React front ends, serverless AWS backends and native iOS apps, shipped end to end.",
    tags: "React, Lambda, SwiftUI",
  },
  {
    title: "Verification in regulated medtech",
    desc: "Design verification strategy, test rationales and traceable evidence that supports FDA submissions.",
    tags: "DV strategy, ISO 5840, risk-based testing",
  },
  {
    title: "Test systems and prototyping",
    desc: "3D-printed fixtures, sensors and CAD that recreate real-world conditions for testing.",
    tags: "SolidWorks, sensors, rapid prototyping",
  },
];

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

        <dl className="home-results">
          {qualities.map((item) => (
            <div className="home-result" key={item.label}>
              <dt className="home-result-value">{item.value}</dt>
              <dd className="home-result-label">{item.label}</dd>
            </div>
          ))}
        </dl>

        <div className="home-list-head">
          <h2 className="home-list-title">What I do</h2>
        </div>

        <ul className="home-list">
          {capabilities.map((item) => (
            <li className="home-row" key={item.title}>
              <span className="home-row-title">{item.title}</span>
              <span className="home-row-desc">{item.desc}</span>
              <span className="home-row-tags">{item.tags}</span>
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
