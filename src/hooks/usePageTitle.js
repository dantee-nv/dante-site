import { useEffect } from "react";

const SITE_URL = "https://dantenavarro.com";
const DEFAULT_DESCRIPTION =
  "Dante Navarro, R&D engineer in Los Angeles. Six years in medical devices, now building LLM tools, data pipelines and the software around them.";

function setMeta(selector, attribute, value) {
  const element = document.head.querySelector(selector);

  if (element) {
    element.setAttribute(attribute, value);
  }
}

export default function usePageTitle(title, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    const fullTitle = title === "Home" ? "Dante Navarro" : `Dante Navarro – ${title}`;
    const url = `${SITE_URL}${window.location.pathname === "/" ? "/" : window.location.pathname}`;

    document.title = fullTitle;
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('link[rel="canonical"]', "href", url);
  }, [title, description]);
}
