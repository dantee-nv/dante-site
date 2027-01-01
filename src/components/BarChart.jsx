import React from "react";

export default function BarChart({ title, groups, caption }) {
  if (!Array.isArray(groups) || groups.length === 0) {
    return null;
  }

  return (
    <figure className="bar-chart">
      {title ? <p className="bar-chart-title">{title}</p> : null}

      {groups.map((group) => (
        <div className="bar-chart-group" key={group.label}>
          <p className="bar-chart-group-label">{group.label}</p>
          <ul className="bar-chart-rows">
            {group.rows.map((row) => (
              <li className="bar-chart-row" key={row.label}>
                <span className="bar-chart-name">{row.label}</span>
                <span className="bar-chart-track" aria-hidden="true">
                  <span
                    className={`bar-chart-fill${row.highlight ? " highlight" : ""}`}
                    style={{ width: `${Math.min(Math.max(row.value, 0), 100)}%` }}
                  />
                </span>
                <span className={`bar-chart-value${row.highlight ? " highlight" : ""}`}>
                  {row.value}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {caption ? <figcaption className="project-diagram-caption">{caption}</figcaption> : null}
    </figure>
  );
}
