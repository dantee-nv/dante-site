import React, { useState } from "react";
import { motion as Motion } from "framer-motion";

import AccordionItem from "../components/AccordionItem";
import SkillsArcade from "../components/SkillsArcade";
import { sections, skillGroups, summary } from "../data/background";
import usePageTitle from "../hooks/usePageTitle";

const page = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

function CompanyHeader({ company, companyUrl, role, meta }) {
  return (
    <div className="company-header">
      <div className="company-line">
        <div className="company-left">
          {companyUrl ? (
            <span className="company-link-group">
              <a
                className="company-name"
                href={companyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {company}
              </a>

              <a
                className="company-link-icon"
                href={companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${company}`}
                title={`Open ${company}`}
              >
                ↗
              </a>
            </span>
          ) : (
            <span className="company-name">{company}</span>
          )}

          <span className="company-sep">•</span>

          <span className="company-role">{role}</span>
        </div>
      </div>

      {meta ? <div className="company-meta">{meta}</div> : null}
    </div>
  );
}

function SkillColumn({ groups }) {
  return (
    <div className="skills-column">
      {groups.map((group) => (
        <React.Fragment key={group.title}>
          <h4>{group.title}</h4>
          <ul>
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </React.Fragment>
      ))}
    </div>
  );
}

export default function Background() {
  usePageTitle(
    "Background",
    "Work experience at Medtronic, Corrie Health and imec, plus skills, research and education. Medical device R&D, design verification and now software and AI."
  );

  const [skillsArcadeOpen, setSkillsArcadeOpen] = useState(false);
  const [work, research, education] = ["work-experience", "research", "education"].map((id) =>
    sections.find((section) => section.id === id)
  );
  const half = Math.ceil(skillGroups.length / 2);

  const renderEntries = (section) =>
    section.entries.map((entry) => (
      <React.Fragment key={`${entry.company}-${entry.role}`}>
        <CompanyHeader
          company={entry.company}
          companyUrl={entry.companyUrl}
          role={entry.role}
          meta={entry.meta}
        />
        <ul>
          {entry.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </React.Fragment>
    ));

  return (
    <Motion.section
      className="page background-page"
      variants={page}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.15 }}
    >
      <h2>Background</h2>

      <h3 className="background-intro-title">Summary</h3>
      <p className="background-intro">{summary}</p>

      <div className="accordion">
        <AccordionItem id={work.id} title={work.title} defaultOpen>
          {renderEntries(work)}
        </AccordionItem>

        <AccordionItem id="skills" title="Skills">
          <div className="skills-grid">
            <SkillColumn groups={skillGroups.slice(0, half)} />
            <SkillColumn groups={skillGroups.slice(half)} />
          </div>

          <div className="skills-actions">
            <button
              type="button"
              className="company-link-group skills-challenge-btn"
              onClick={() => setSkillsArcadeOpen(true)}
            >
              <span className="company-name">Skills Challenge</span>
              <span className="company-link-icon" aria-hidden="true">
                ↗
              </span>
            </button>
          </div>
        </AccordionItem>

        <AccordionItem id={research.id} title={research.title}>
          {renderEntries(research)}
        </AccordionItem>

        <AccordionItem id={education.id} title={education.title}>
          {renderEntries(education)}
        </AccordionItem>
      </div>

      <SkillsArcade open={skillsArcadeOpen} onClose={() => setSkillsArcadeOpen(false)} />
    </Motion.section>
  );
}
