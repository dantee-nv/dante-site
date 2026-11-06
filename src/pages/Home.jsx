import React from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import usePageTitle from "../hooks/usePageTitle";

const page = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const results = [
  { value: "95%", label: "less manual review time" },
  { value: "5M+", label: "data entries automated" },
  { value: "2 mo", label: "faster FDA submission" },
];

const featured = [
  {
    slug: "amc-booking-agent",
    title: "AMC Booking Agent",
    stack: "FastMCP, Claude Code, pytest",
    metric: "5 typed tools",
  },
  {
    slug: "clinical-rag",
    title: "Clinical RAG Evaluation Lab",
    stack: "Bedrock, BM25, Lambda",
    metric: "100% safety pass",
  },
  {
    slug: "ophthalmic-imaging-pipeline",
    title: "Ophthalmic Imaging Pipeline",
    stack: "Dagster, lakeFS, Terraform",
    metric: "8 accepted, 2 quarantined",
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
          Verification engineer building production AI for regulated healthcare.
        </h1>

        <p className="subhead">
          I design the evidence behind medical devices and now apply the same standard to LLM
          systems: grounded, traceable, tested.
        </p>

        <dl className="home-results">
          {results.map((item) => (
            <div className="home-result" key={item.label}>
              <dt className="home-result-value">{item.value}</dt>
              <dd className="home-result-label">{item.label}</dd>
            </div>
          ))}
        </dl>

        <div className="home-list-head">
          <h2 className="home-list-title">Projects</h2>
          <Link className="home-list-all" to="/projects">
            All projects
          </Link>
        </div>

        <ul className="home-list">
          {featured.map((project) => (
            <li key={project.slug}>
              <Link className="home-row" to={`/${project.slug}`}>
                <span className="home-row-title">{project.title}</span>
                <span className="home-row-stack">{project.stack}</span>
                <span className="home-row-metric">{project.metric}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Motion.section>
  );
}
