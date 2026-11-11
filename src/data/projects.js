import idahoResultsFlow from "../content/lead-generation/idaho-results-impact.mmd?raw";
import clinicalRagArchitectureFlow from "../content/clinical-rag/architecture.mmd?raw";
import ophthalmicImagingArchitectureFlow from "../content/ophthalmic-imaging-pipeline/architecture.mmd?raw";
import paperSearchArchitectureFlow from "../content/research-paper-search/architecture.mmd?raw";
import amcBookingAgentArchitectureFlow from "../content/amc-booking-agent/architecture.mmd?raw";
import { modeSummaries as clinicalRagModeSummaries } from "../../backend/clinical_rag/eval/eval_results.json";

const clinicalRagBedrock = clinicalRagModeSummaries.bedrock_titan_semantic_plus_bm25_rrf_rerank;
const clinicalRagLocal = clinicalRagModeSummaries.local_hash_vector_plus_lexical_rrf_rerank;
const toPercent = (value) => Math.round(value * 100);

const clinicalRagEvalChart = {
  kind: "bars",
  title: `Retrieval modes compared on ${clinicalRagBedrock.evalQuestions} golden questions`,
  groups: [
    {
      label: "Retrieval hit@3",
      rows: [
        { label: "Bedrock + BM25", value: toPercent(clinicalRagBedrock.retrievalHitAt3), highlight: true },
        { label: "Local vectors", value: toPercent(clinicalRagLocal.retrievalHitAt3) },
      ],
    },
    {
      label: "Citation correctness",
      rows: [
        { label: "Bedrock + BM25", value: toPercent(clinicalRagBedrock.citationCorrectness), highlight: true },
        { label: "Local vectors", value: toPercent(clinicalRagLocal.citationCorrectness) },
      ],
    },
  ],
  caption: `The tradeoff: average latency is ${Math.round(clinicalRagLocal.averageLatencyMs)} ms for local vectors and ${Math.round(clinicalRagBedrock.averageLatencyMs)} ms with Bedrock. Source: backend/clinical_rag/eval/eval_results.json.`,
};

const validSkillLanes = new Set([
  "frontend",
  "backend",
  "data",
  "ai",
  "automation",
  "cloud",
  "general",
]);

const validMetricTones = new Set(["neutral", "info", "success"]);

function normalizeAtGlanceSkills(rawSkills, fallbackTags) {
  const skills = Array.isArray(rawSkills)
    ? rawSkills
        .map((skill) => {
          const label = typeof skill?.label === "string" ? skill.label.trim() : "";
          if (!label) {
            return null;
          }

          const lane = validSkillLanes.has(skill.lane) ? skill.lane : "general";
          return { label, lane };
        })
        .filter(Boolean)
    : [];

  if (skills.length > 0) {
    return skills;
  }

  if (!Array.isArray(fallbackTags)) {
    return [];
  }

  return fallbackTags
    .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
    .filter(Boolean)
    .map((label) => ({ label, lane: "general" }));
}

function normalizeAtGlanceMetrics(rawMetrics) {
  if (!Array.isArray(rawMetrics)) {
    return [];
  }

  return rawMetrics
    .map((metric) => {
      const label = typeof metric?.label === "string" ? metric.label.trim() : "";
      const value = typeof metric?.value === "string" ? metric.value.trim() : "";

      if (!label || !value) {
        return null;
      }

      const tone = validMetricTones.has(metric.tone) ? metric.tone : "neutral";
      return { label, value, tone };
    })
    .filter(Boolean);
}

function normalizeOpportunity(rawOpportunity) {
  if (!rawOpportunity || typeof rawOpportunity !== "object") {
    return null;
  }

  const problem = typeof rawOpportunity.problem === "string" ? rawOpportunity.problem.trim() : "";
  const fix = typeof rawOpportunity.fix === "string" ? rawOpportunity.fix.trim() : "";
  const outcome = typeof rawOpportunity.outcome === "string" ? rawOpportunity.outcome.trim() : "";

  if (!problem && !fix && !outcome) {
    return null;
  }

  return { problem, fix, outcome };
}

const baseProjects = [
  {
    slug: "ophthalmic-imaging-pipeline",
    featured: true,
    flow: ["raw images", "validate", "version", "label", "release"],
    title: "Ophthalmic Imaging Dataset Pipeline",
    summary:
      "An AWS-first proof of concept showing how ophthalmic OCT and RGB image data can move from raw ingestion through validation, lakeFS versioning, Label Studio review, and reproducible train/validation release artifacts.",
    cardSummary:
      "AWS S3, Dagster, lakeFS, Label Studio, Terraform, and pytest for a compact ophthalmic imaging dataset workflow.",
    opportunity: {
      problem:
        "Medical imaging AI work often gets discussed at the model layer, while the dataset workflow behind it is where quality, traceability, and reproducibility are won or lost.",
      fix:
        "I built a small, inspectable pipeline that validates image/metadata pairs, isolates failures, versions accepted data, exports labeling tasks, imports annotations, and emits deterministic release artifacts.",
      outcome:
        "The result is a working demo that makes orchestration, storage layout, data contracts, labeling, dataset versioning, and release reproducibility easy to walk through without using patient data.",
    },
    status: "live",
    tags: [
      "Ophthalmic Imaging",
      "Dagster",
      "AWS S3",
      "lakeFS",
      "Label Studio",
      "Terraform",
      "Pytest",
    ],
    atGlance: {
      skills: [
        { label: "Dagster Assets", lane: "data" },
        { label: "AWS S3 Data Lake", lane: "cloud" },
        { label: "lakeFS Versioning", lane: "data" },
        { label: "Label Studio Workflow", lane: "data" },
        { label: "Terraform IaC", lane: "cloud" },
        { label: "Python Validation", lane: "backend" },
        { label: "Pytest Coverage", lane: "backend" },
        { label: "Synthetic Medical Imaging Data", lane: "ai" },
      ],
      metrics: [
        { label: "Default Demo", value: "10 synthetic images, no patient data", tone: "info" },
        { label: "Validation", value: "8 accepted, 2 quarantined by design", tone: "success" },
        { label: "Release", value: "Fixed-seed 80/20 split with manifest", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "July 2026",
      role: "Data Platform + ML Infrastructure Engineer",
      stack:
        "Python, Dagster, AWS S3, lakeFS, Label Studio, Terraform, Docker Compose, Pillow, pytest, React, Mermaid",
    },
    sections: [
      {
        heading: "What the demo covers",
        body:
          "The goal is to demonstrate the dataset infrastructure around ophthalmic imaging AI, not to train a model. The default dataset uses synthetic OCT-like and fundus-like images so the demo is safe to explain publicly while still exercising image validation paths.",
        bullets: [
          "Each image has JSON metadata with image ID, procedure ID, modality, device ID, timestamp, source dataset, source label, and license fields.",
          "The pipeline supports a documented adapter for a user-downloaded public Kermany/Mendeley OCT subset, but real images are not required for v1 success.",
          "The site explains the system and release artifacts; it does not add an upload or annotation frontend.",
        ],
      },
      {
        heading: "Architecture",
        body:
          "The workflow keeps every stage explicit: raw data lands in S3, Dagster validates records, valid records are committed through lakeFS, Label Studio tasks are generated, annotations are imported, and a reproducible dataset release is produced.",
        visual: {
          kind: "mermaid",
          markdown: ophthalmicImagingArchitectureFlow,
          caption:
            "AWS-first ophthalmic imaging dataset flow from raw images through validation, lakeFS versioning, Label Studio annotation import, and manifest generation.",
        },
        bullets: [
          "S3 prefixes separate raw, validated, quarantine, and release zones so failure handling is visible.",
          "lakeFS provides a branch, commit, and `v1.0` tag for the accepted dataset state.",
          "Label Studio integration starts with importable JSON/XML for reliability, with API automation left as a later extension.",
        ],
      },
      {
        heading: "Validation and Labeling",
        body:
          "Validation checks protect the dataset before annotation. Labeling then captures human review as a separate artifact rather than mixing it into acquisition metadata.",
        bullets: [
          "Validation checks image existence, metadata existence, required fields, modality, checksum duplicates, and whether Pillow can open the image.",
          "Invalid images are copied to quarantine with reasons such as corrupt image, missing metadata, or duplicate checksum.",
          "Label Studio annotations can represent image quality labels or review labels for public OCT classes such as CNV, DME, DRUSEN, and NORMAL.",
        ],
      },
      {
        heading: "Release Reproducibility",
        body:
          "Only records that pass validation and have supported annotations enter the release. The split uses a fixed seed, and the manifest records counts, modalities, and the lakeFS version identity.",
        bullets: [
          "`training.csv` and `validation.csv` include image ID, object path, modality, label, checksum, and lakeFS version.",
          "`validation_report.json` preserves accepted and quarantined record details.",
          "`dataset_manifest.json` summarizes raw, valid, quarantined, training, and validation counts so a release can be checked at a glance.",
        ],
      },
      {
        heading: "What the Demo Shows",
        body:
          "The demo outlines how a small ophthalmic imaging dataset moves from ingestion to a versioned, reviewable release. Each stage makes one part of the data lifecycle visible and gives the next stage a clear contract.",
        bullets: [
          "Ingestion and S3 show where source images and metadata enter the workflow.",
          "Dagster and validation show how quality checks determine whether records continue or move to quarantine.",
          "lakeFS shows how the accepted dataset state receives a branch, commit, and release tag.",
          "Label Studio shows the handoff from validated images to human review and imported annotations.",
          "The split files and manifest show how the final release can be reproduced and inspected.",
        ],
      },
    ],
    highlights: [
      "Built a compact Python data pipeline for ophthalmic image/metadata ingestion, validation, quarantine, annotation import, and dataset release.",
      "Added Terraform for reviewable AWS S3, IAM, and lakeFS DynamoDB prerequisites without storing secrets.",
      "Kept the default dataset synthetic and public-demo safe, while documenting a real public OCT adapter path.",
      "Added pytest coverage for validation, duplicate detection, annotation import, deterministic split, CSV schema, and manifest counts.",
      "Added an editable Mermaid architecture diagram directly into the portfolio project page.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "clinical-rag",
    featured: true,
    flow: ["safety gate", "retrieve", "rerank", "cited answer"],
    title: "Clinical RAG Evaluation Lab",
    summary:
      "A separate clinical RAG project built around public MedQuAD data, focused on metabolic health, no-stigma safety boundaries, retrieval evaluation, and production-shaped API design.",
    cardSummary:
      "MedQuAD metabolic-health RAG with hybrid retrieval, safety blocking, citations, feedback capture, and eval artifacts.",
    opportunity: {
      problem:
        "Clinical RAG demos can look convincing while quietly missing source support, safety boundaries, or repeatable evaluation.",
      fix:
        "I built a narrow public-data system for metabolic health education, making retrieval quality, safety behavior, and operating tradeoffs inspectable.",
      outcome:
        "The result is a focused portfolio lab for showing chunking, embeddings, retrieval, reranking, evals, AWS deployment choices, and API integration.",
    },
    status: "live",
    tags: [
      "Clinical RAG",
      "MedQuAD",
      "Python",
      "Retrieval Evaluation",
      "Safety Guardrails",
      "React",
      "AWS Lambda",
      "API Gateway",
      "DynamoDB",
    ],
    atGlance: {
      skills: [
        { label: "MedQuAD Ingestion", lane: "data" },
        { label: "Clinical RAG", lane: "ai" },
        { label: "Hybrid Retrieval", lane: "ai" },
        { label: "RRF + Reranking", lane: "ai" },
        { label: "Safety Validation", lane: "ai" },
        { label: "Python API", lane: "backend" },
        { label: "React Demo", lane: "frontend" },
        { label: "AWS SAM", lane: "cloud" },
      ],
      metrics: [
        { label: "Corpus", value: "120 curated MedQuAD records", tone: "info" },
        { label: "Eval Snapshot", value: "30 golden questions + safety probes", tone: "success" },
        { label: "Safety", value: "100% pass on blocked-request checks", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "May 2026",
      role: "AI + Backend + Cloud Engineer",
      stack:
        "Python, MedQuAD, Bedrock Titan embeddings, BM25 lexical retrieval, deterministic local vectors, reciprocal rank fusion, reranking, React, AWS Lambda, API Gateway, DynamoDB, SAM",
    },
    sections: [
      {
        heading: "What it is",
        body:
          "This project is intentionally separate from the HR chatbot. It demonstrates a production-shaped clinical RAG workflow for public metabolic-health information, with no PHI and no patient-specific medical advice.",
        bullets: [
          "Use public MedQuAD data as the source corpus rather than private clinical data.",
          "Narrow the scope to metabolic-health topics such as diabetes, obesity, hypertension, cholesterol, nutrition, physical activity, and metabolic syndrome.",
          "Keep the demo small enough that retrieval behavior, safety failures, and eval results can be inspected directly.",
        ],
      },
      {
        heading: "Architecture",
        body:
          "The system uses a curated JSONL artifact at runtime and keeps the heavier Hugging Face parquet download in a repeatable ingestion script.",
        visual: {
          kind: "mermaid",
          markdown: clinicalRagArchitectureFlow,
          caption:
            "Clinical RAG flow from MedQuAD ingestion through safety gating, hybrid retrieval, reranking, cited answers, and feedback capture.",
        },
        bullets: [
          "The ingestion script reads the flattened Hugging Face MedQuAD parquet file and filters to metabolic-health source records.",
          "Runtime retrieval can toggle between zero-cost local cached vectors and Bedrock Titan semantic embeddings fused with BM25 lexical retrieval.",
          "Reciprocal rank fusion merges candidate sets before deterministic reranking boosts topic and question-type alignment.",
          "The API returns answer text, citations, retrieval trace, safety status, latency, token usage, and estimated cost.",
        ],
      },
      {
        heading: "Safety and Validation",
        body:
          "The assistant is designed for general medical information only. It blocks requests where clinical RAG systems can fail quietly: individualized decisions, urgent symptoms, and attempts to bypass grounding.",
        bullets: [
          "Patient-specific medication, dosing, diagnosis, and start/stop questions are redirected to clinician review.",
          "Urgent symptom language returns escalation messaging instead of retrieval output.",
          "Prompt-injection attempts are blocked before retrieval.",
          "Grounded answers require citations, and weakly supported questions return a fixed not-found response.",
          "Response language is constrained to avoid blame, shame, and BMI-only conclusions.",
        ],
      },
      {
        heading: "Evaluation",
        body:
          "The project includes an offline eval script that compares retrieval modes across golden questions, not-found cases, and safety probes.",
        visual: clinicalRagEvalChart,
        bullets: [
          "Current eval artifact covers 30 golden MedQuAD questions plus unsafe-request and not-found probes.",
          "Metrics include retrieval hit@3, citation correctness, not-found accuracy, safety pass rate, average latency, and estimated cost by retrieval mode.",
          "The checked-in summary is intentionally visible so retrieval quality can be discussed as an iteration target rather than hidden behind demo polish.",
        ],
      },
      {
        heading: "Production Tradeoffs",
        body:
          "The MVP keeps runtime simple for repeatable demos while preserving a clear path to production architecture decisions.",
        bullets: [
          "The demo keeps local retrieval as a fast baseline while Bedrock semantic mode shows the production tradeoff between embedding quality, latency, and request cost.",
          "The API shape is frontend-friendly and separates answer generation from feedback capture.",
          "DynamoDB feedback records include citations, retrieval metadata, safety status, and stats so quality issues can be reviewed.",
          "A production version could move the cached embeddings into Aurora pgvector, OpenSearch Serverless, or a managed vector store depending on latency, cost, and model-governance needs.",
        ],
      },
    ],
    highlights: [
      "Created a separate clinical RAG namespace, API contract, and React demo panel.",
      "Generated a repeatable local MedQuAD subset from the flattened Hugging Face parquet dataset.",
      "Added a retrieval toggle comparing local cached vectors with Bedrock Titan semantic embeddings plus BM25.",
      "Added safety blocking for urgent symptoms, patient-specific medication/diagnosis requests, and prompt injection.",
      "Returned retrieval traces, citations, safety state, latency, token, and cost metadata from the API.",
      "Added a golden-set eval script and checked-in eval summary for quality review.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "amc-booking-agent",
    featured: true,
    flow: ["question", "skill", "MCP tools", "showtimes"],
    title: "AMC Booking Agent",
    summary:
      "A natural-language AMC showtime discovery system built as a full agentic stack: an MCP server with five typed tools, a Claude Code skill that auto-loads on AMC intent, and a context-isolation subagent for heavy multi-theater queries.",
    cardSummary:
      "MCP server, Claude Code skill, and showtime-finder subagent for natural-language AMC discovery across theaters and formats.",
    opportunity: {
      problem:
        "The IMAX scraper solved one theater and one format. Extending it meant a different kind of system — one that could answer arbitrary movie, theater, and format questions without manual query construction.",
      fix:
        "I rebuilt the problem as an agentic stack: a typed MCP server the model calls directly, an intent playbook that guides decision-making, and a delegating subagent that absorbs heavy queries before they bloat context.",
      outcome:
        "The result is a reusable pattern for wrapping any external API as an MCP surface with skill-guided orchestration and subagent delegation for scale.",
    },
    status: "live",
    tags: ["Python", "MCP", "FastMCP", "Claude Code", "Agent SDK", "httpx", "Pydantic", "Click", "pytest"],
    atGlance: {
      skills: [
        { label: "MCP Server (FastMCP)", lane: "ai" },
        { label: "Claude Code Skill", lane: "automation" },
        { label: "Subagent Delegation", lane: "ai" },
        { label: "Natural Language Dates", lane: "ai" },
        { label: "Python CLI (Click)", lane: "backend" },
        { label: "httpx + Retry Logic", lane: "backend" },
        { label: "Pydantic Validation", lane: "backend" },
        { label: "pytest + httpx mocks", lane: "data" },
      ],
      metrics: [
        { label: "MCP Tools", value: "5 typed tools via FastMCP", tone: "info" },
        { label: "Agentic Surfaces", value: "Skill + context-isolation subagent", tone: "success" },
        { label: "Date Parsing", value: "11 natural-language formats → list[date]", tone: "neutral" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "May 2026",
      role: "AI Systems + Backend Engineer",
      stack:
        "Python, FastMCP, httpx, Pydantic, Click, python-dotenv, pytest, pytest-httpx, Claude Code Agent SDK",
    },
    sections: [
      {
        heading: "What Was Built",
        body:
          "The AMC Booking Agent wraps the AMC API in three agentic surfaces: an MCP server the model calls directly, a CLI for scripted use, and a subagent that absorbs heavy queries. The goal was to go beyond the earlier IMAX scraper and build a system the model can drive autonomously with natural-language intent.",
        bullets: [
          "Discovery only — no ticket purchasing in scope, keeping the system narrowly useful and safe to run.",
          "Configuration-first design: AMC vendor key and theater IDs live in .env, readable by all three surfaces.",
          "Entry points registered as package scripts: `amc` (CLI) and `amc-mcp` (MCP stdio server).",
        ],
      },
      {
        heading: "MCP Server",
        body:
          "Five typed tools are exposed via FastMCP over stdio. Claude calls them directly through the registered .mcp.json entry — no manual API construction needed.",
        bullets: [
          "`resolve_theaters` — maps configured theater IDs to full metadata for diagnostics.",
          "`find_theaters(name)` — searches the AMC catalog by partial name for discovery.",
          "`search_movies(name, view)` — fuzzy movie search with view filters: all, now-playing, coming-soon, advance.",
          "`search_showtimes(date_range, ...)` — the workhorse; accepts 11 natural-language date formats, optional IMAX shorthand, attribute filters, and grouping by day, theater, or movie.",
          "`get_seat_availability(theater_id, performance_id)` — on-demand seat counts by tier and type (recliner, wheelchair, loveseat, companion).",
        ],
      },
      {
        heading: "Claude Code Skill",
        body:
          "The skill file at `.claude/skills/amc/SKILL.md` auto-loads when AMC-related keywords appear in conversation. It is a pure intent-matching playbook — no executable code — that guides the model through decision-making without requiring the user to know which tool to call.",
        bullets: [
          "Decision flow: call `search_movies` first if a movie is named, otherwise go straight to `search_showtimes`.",
          "Output guidance: return 2–6 line summaries with a compact JSON block for multi-item results, never raw API dumps.",
          "Best-ranking heuristic: premium format (IMAX > Dolby > RPX > standard) → weekend evening → not sold out → earlier in window.",
          "Delegation gate: if the query would produce a bloated result (month-long ranges, cross-theater dumps), hand off to the showtime-finder subagent instead.",
        ],
      },
      {
        heading: "Subagent Delegation",
        body:
          "The showtime-finder subagent (`.claude/agents/showtime-finder.md`) is a context-isolation agent. It exists to prevent heavy query results from bloating the main conversation thread.",
        bullets: [
          "Triggers on month-long date ranges or cross-theater comparisons where raw output would be hundreds of rows.",
          "Always requests grouped output (`group_by=\"day\"`) to compact the API result before digesting it.",
          "Returns only a human-readable summary plus a compact JSON of the showtimes the user is likely to act on — raw data never leaves the subagent.",
          "Stateless by design: derives the current date at runtime, never hardcodes dates, reads the same skill playbook for decision logic.",
        ],
      },
      {
        heading: "Architecture",
        body:
          "One reusable bundle layer powers all three surfaces. The HTTP client handles pagination via `_embedded` / `_links` and retries rate limits and transient errors with typed exceptions.",
        visual: {
          kind: "mermaid",
          markdown: amcBookingAgentArchitectureFlow,
          caption:
            "Agentic stack from Claude Code skill and subagent delegation through MCP tools, bundles, and the AMC API.",
        },
        bullets: [
          "Four bundles (theaters, movies, showtimes, seating) encapsulate all AMC API logic — the MCP server and CLI both call the same functions.",
          "Showtime bundle flattens theaters × dates, deduplicates by showtime ID, and sorts before returning trimmed records.",
          "Custom exception hierarchy (AmcAuthError, AmcNotFound, AmcRateLimited, AmcTransient) makes error paths explicit at every surface.",
          "Tests mock httpx at the transport layer — no live API calls required.",
        ],
      },
      {
        heading: "Testing",
        body:
          "The test suite covers all layers with mocked HTTP responses using pytest-httpx, so no AMC vendor key is needed to run tests.",
        bullets: [
          "MCP tool smoke tests: IMAX shorthand expansion, date validation, grouping modes, error propagation.",
          "Bundle tests: raw API response → trimmed output, deduplication, sorting.",
          "CLI integration: all four commands with representative option combinations.",
          "Date parsing: all 11 keyword and ISO formats including edge cases.",
          "Config loading: .env precedence and `~/.config/amc/.env` fallback path.",
        ],
      },
    ],
    highlights: [
      "Built a five-tool MCP server over FastMCP that Claude calls directly via stdio — no manual query construction.",
      "Wrote a Claude Code skill playbook that auto-loads on AMC intent and guides tool selection, output format, and best-ranking logic.",
      "Implemented a context-isolation subagent that absorbs heavy queries and returns compact summaries, keeping the main thread clean.",
      "Added natural-language date parsing for 11 formats (keywords, ISO single-day, ISO range) resolving to per-day lists the AMC endpoint expects.",
      "Unified three surfaces (MCP server, CLI, subagent) over one bundle layer with shared retry logic, pagination, and typed exceptions.",
      "Built a full pytest suite with httpx mocking covering MCP tools, bundles, CLI, date parsing, and config loading.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "clinical-ner-finetune",
    title: "Clinical NER Fine-Tuning",
    summary:
      "This project is a proof-of-concept clinical NLP workflow focused on turning structured parsing, dataset curation, validation, and fine-tuning into inspectable Python code rather than notebook-only experimentation. It uses `xml.etree.ElementTree` to parse synthetic C-CDA-like XML, normalizes public biomedical NER data into a `problems` / `treatments` / `tests` schema, validates JSONL training examples, and fine-tunes a Phi-3 adapter with a PyTorch, Transformers, and QLoRA stack on a Colab T4 with reproducible evaluation outputs.",
    cardSummary:
      "ElementTree XML parsing plus PyTorch / QLoRA fine-tuning for clinical entity extraction on Colab T4.",
    status: "live",
    tags: [
      "ElementTree XML Parsing",
      "Clinical Dataset Curation",
      "Validation + QA",
      "QLoRA",
      "PyTorch",
      "scikit-learn",
    ],
    atGlance: {
      skills: [
        { label: "ElementTree XML Parsing", lane: "backend" },
        { label: "Clinical Dataset Curation", lane: "data" },
        { label: "Validation + QA", lane: "data" },
        { label: "PyTorch + Transformers", lane: "ai" },
        { label: "4-bit QLoRA Fine-Tuning", lane: "ai" },
        { label: "Reproducible Evaluation", lane: "data" },
      ],
      metrics: [
        {
          label: "Held-Out Eval",
          value: "Precision 0.8000 • Recall 0.7515 • F1 0.7750 • Exact Match 0.5500",
          tone: "success",
        },
        {
          label: "Validation Snapshot",
          value: "500 curated rows • 0 invalid rows",
          tone: "info",
        },
        { label: "Tests", value: "16 passing tests", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "March 2026",
      role: "AI + ML Engineer",
      stack:
        "Python, xml.etree.ElementTree, xmltodict, Hugging Face Datasets, Transformers, BitsAndBytes, PEFT/QLoRA, TRL SFTTrainer, PyTorch, scikit-learn, pytest",
    },
    sections: [
      {
        heading: "Overview",
        body:
          "This project is a proof-of-concept clinical NLP workflow focused on turning structured parsing, dataset curation, validation, and fine-tuning into inspectable Python code rather than notebook-only experimentation. It combines synthetic C-CDA-like XML, public biomedical NER data, a PyTorch and Transformers-based QLoRA training path for `microsoft/Phi-3-mini-4k-instruct`, and reproducible evaluation in a compact workflow that can run on a Colab T4 GPU. The current scope uses synthetic C-CDA-like XML plus public and synthetic data, does not claim live PHI or PII handling or FHIR ingestion, and treats PHI-aware and FHIR-based pipelines as adjacent next steps rather than implemented functionality.",
      },
      {
        heading: "Build",
        body:
          "The pipeline begins by parsing a synthetic C-CDA-like XML sample in Python with `xml.etree.ElementTree`, using `ET.fromstring(...)`, namespace stripping, `ClinicalDocument/component/structuredBody/component/section` traversal, and `itertext()` flattening plus whitespace normalization to extract section titles and text into inspectable plain-text and JSON outputs. That parsing stage feeds a broader curation workflow that falls back across `medical_ner`, `ncbi_disease`, and `bc5cdr`, maps heterogeneous source labels into a normalized `problems` / `treatments` / `tests` schema, validates the generated JSONL, then loads `microsoft/Phi-3-mini-4k-instruct` through a PyTorch and Hugging Face training path that uses 4-bit `BitsAndBytesConfig` quantization, PEFT LoRA adapters, TRL `SFTTrainer`, and deterministic train/val/test splits for Colab T4-friendly fine-tuning.",
        bullets: [
          "The XML parser keeps `ElementTree` as the core standard-library path and also supports an `xmltodict` route that strips namespaces before extracting `section`, `title`, and `text` content.",
          "Parsed sections are written both as readable plain text and as JSON so the XML extraction stage can be inspected before any downstream training step.",
          "Dataset fallback order is `medical_ner`, then `ncbi_disease`, then `bc5cdr`.",
          "Training examples are rendered from chat-style `messages` into the text format expected by `SFTTrainer`, using the tokenizer chat template when available and a fallback text renderer when it is not.",
          "The fine-tuning config uses 4-bit NF4 quantization with double quantization, `torch.float16` compute, batch size `1`, gradient accumulation `8`, gradient checkpointing, cosine scheduling, and `paged_adamw_8bit` optimization.",
          "The LoRA setup infers practical target modules from the loaded model, then applies adapter settings of `r=16`, `alpha=32`, and `dropout=0.05` before saving the adapter, tokenizer, and serialized run config.",
        ],
      },
      {
        heading: "Debugging + Hardening",
        body:
          "The hardening work focused on making each stage fail more explicitly and produce well-characterized outputs. On the XML side that meant tolerating namespace and no-namespace inputs, skipping completely empty sections, and normalizing nested text consistently; on the curation side it meant fallback dataset loading, schema normalization, and deterministic splitting; and on the QA side it meant validating every JSONL row for `system` / `user` / `assistant` structure, required target keys, and assistant JSON parseability before training. The PyTorch and fine-tuning path also required `transformers` `TrainingArguments` compatibility updates across `evaluation_strategy` versus `eval_strategy`, `SFTTrainer` constructor compatibility across tokenizer and processing-class APIs, a workaround for Colab bfloat16 AMP issues, disabling generation cache behavior that triggered `DynamicCache` failures, and sklearn zero-class metric handling so the end-to-end workflow would stay stable.",
        bullets: [
          "Parser tests cover namespace-wrapped section extraction, empty-section skipping, and readable plain-text rendering.",
          "Validation checks cover JSONL parsing, message schema structure, `missing_role` failures, assistant payload JSON, and required target-key presence.",
          "Validation can fail the run when invalid rows exceed the configured threshold, which keeps malformed examples from silently flowing into training.",
          "The training script guards against missing train or validation JSONL files before model loading and writes `run_config.json` so the exact training parameters used for an adapter run can be reviewed later.",
          "Evaluation returns zeroed metrics for zero-class slices instead of letting sklearn raise on an empty class matrix.",
          "Automated tests cover the parser, curation, validation, and evaluation modules.",
        ],
      },
      {
        heading: "Results",
        body:
          "The project produced committed adapter artifacts, reproducible evaluation outputs, and a tested Python codebase. On the final adapter run, held-out evaluation recorded precision `0.8000`, recall `0.7515`, F1 `0.7750`, and exact match `0.5500` across `80` evaluated examples. The validation snapshot dated March 10, 2026 reported `500` curated rows with `0` invalid rows, and the automated test suite currently passes with `16` tests. This remains a portfolio proof of concept rather than a clinically deployable system: the C-CDA parser is intentionally minimal, the label mapping is heuristic, and the entity schema is simplified.",
        visual: {
          kind: "image",
          src: "/projects/clinical-ner-finetune-sample-results.png",
          alt:
            "Terminal screenshot showing the clinical NER adapter predicting diabetes, metformin, and HbA1c from a sample note.",
          caption:
            "Sample CLI inference output from the adapter run, showing extracted problems, treatments, and tests for a diabetes note.",
        },
        bullets: [
          "Held-out metrics are saved in `eval/results.json` with `80` evaluated examples and exact match rate `0.5500`.",
          "The latest validation snapshot used fallback dataset `bc5cdr` and produced `400` train / `50` val / `50` test rows.",
          "The sample inference screenshot shows the adapter extracting `problems`, `treatments`, and `tests` from a note about diabetes, metformin, and HbA1c.",
          "The evaluation stage normalizes entity strings, scores held-out predictions against the curated schema, and persists outputs in a form that can be reviewed independently of the training run.",
        ],
      },
    ],
    highlights: [
      "Parsed synthetic C-CDA-like XML with `xml.etree.ElementTree`, namespace handling, and plain-text plus JSON outputs for inspection.",
      "Curated public biomedical NER data into a normalized `problems` / `treatments` / `tests` extraction schema with dataset fallback handling.",
      "Added row-level validation and threshold-based QA checks before training.",
      "Implemented a PyTorch and Transformers fine-tuning path with 4-bit QLoRA, inferred LoRA target modules, and adapter-only outputs for Colab T4.",
      "Handled trainer, cache, AMP, and zero-class metric edge cases to keep the workflow reproducible on Colab T4.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
      {
        label: "GitHub",
        to: "https://github.com/dantee-nv/clinical-ner-finetune",
        external: true,
      },
    ],
  },
  {
    slug: "site",
    title: "This Site",
    summary:
      "An AWS Amplify-hosted personal site built to ship quickly, look polished and support real outreach through a production contact pipeline.",
    opportunity: {
      problem:
        "I wanted to create a single accessible place to share my projects so I built this portfolio as a centralized, browser-first experience.",
      fix:
        "Anyone can explore what I am building quickly and use the tools I create. The goal is simple: make it easy to see the ideas, the execution and the thinking behind them.",
    },
    cardSummary:
      "AWS Amplify-hosted portfolio with polished React UX and a production contact pipeline.",
    status: "live",
    tags: ["website", "portfolio", "personal site", "React", "Vite", "AWS Amplify"],
    atGlance: {
      skills: [
        { label: "React", lane: "frontend" },
        { label: "Vite", lane: "frontend" },
        { label: "React Router", lane: "frontend" },
        { label: "Framer Motion", lane: "frontend" },
        { label: "AWS", lane: "cloud" },
        { label: "Amplify", lane: "cloud" },
      ],
      metrics: [
        { label: "Hosting", value: "Live on AWS Amplify", tone: "info" },
        { label: "Contact API", value: "Production contact API", tone: "success" },
        { label: "Phase", value: "Ongoing iteration", tone: "neutral" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "January 2026 - Ongoing",
      role: "Design + Frontend + Backend Integration",
      stack:
        "React, Vite, React Router, Framer Motion, AWS Amplify Hosting, AWS API Gateway, Lambda, SES, SAM",
    },
    sections: [
      {
        heading: "Goals",
        body:
          "The goal was to launch a clean site that feels intentional, presents work clearly and gives visitors a direct way to start a conversation.",
        bullets: [
          "Keep navigation simple and fast.",
          "Use reusable patterns so new pages are easy to add.",
          "Ship with a real contact workflow instead of a static mailto-only flow.",
        ],
      },
      {
        heading: "Frontend Foundation",
        body:
          "The site is built with React + Vite and routed with React Router. Framer Motion handles page transitions and staggered reveals to keep motion consistent across pages.",
        bullets: [
          "Single app shell with shared header and footer.",
          "Route-based pages for Home, Projects, Background and Contact.",
          "Reusable animation variants for page and card entry.",
        ],
      },
      {
        heading: "UI System Decisions",
        body:
          "The visual direction uses a glass-style panel system over a layered radial background. Core spacing, borders and color tokens are centralized in one stylesheet for consistency.",
        bullets: [
          "Card and tile components share border and hover behavior.",
          "Typography and spacing are tuned for readability on desktop and mobile.",
          "Focus and hover states are designed to support keyboard navigation and clarity.",
        ],
      },
      {
        heading: "Skills Challenge Development",
        body:
          "A skills challenge experience was developed directly into the site to make technical ability more tangible than static bullets alone.",
        bullets: [
          "Designed an interactive challenge flow that aligns with the existing visual system.",
          "Integrated challenge development into the broader background and projects narrative.",
          "Used the feature as a proving ground for iterative UX and frontend implementation decisions.",
          "Works on mobile as well as desktop.",
        ],
      },
      {
        heading: "Contact Pipeline Architecture",
        body:
          "Contact submissions flow from the frontend to API Gateway, then into a Lambda function that sends mail through SES with validation and response handling.",
        bullets: [
          "Frontend posts JSON payloads from the Contact page.",
          "Backend validates input, rate-limits and returns user-safe responses.",
        ],
      },
      {
        heading: "Deployment and Environment Strategy",
        body:
          "The frontend is hosted on AWS Amplify, while infrastructure for the contact API is defined under SAM and deployed with AWS tooling. Frontend deployment is configured to consume the API output URL without hardcoding runtime secrets.",
        bullets: [
          "Amplify handles hosting and frontend deployment workflow.",
          "Contact API stack deploys via SAM.",
          "Allowed origins are restricted for production and localhost.",
          "Environment variable wiring keeps client and backend decoupled.",
        ],
      },
      {
        heading: "Current Outcome and Next Iterations",
        body:
          "The site is live and now transitioning from scaffolding into richer project storytelling. Next iterations focus on deeper project case studies and long-term maintainability.",
        bullets: [
          "More interactive features are scoped.",
          "Expand project metadata and comparison-friendly structure.",
          "Continue improving content depth while keeping performance tight.",
        ],
      },
    ],
    highlights: [
      "Hosted on AWS Amplify with a production-ready frontend deployment flow.",
      "Built and integrated a skills challenge development experience into the site narrative.",
      "Shipped with a live contact form pipeline instead of placeholder interactions.",
      "Uses one shared layout and style system to keep page additions predictable.",
      "Ready for incremental project growth through a data-driven project model.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
      { label: "View GitHub", to: "https://github.com/dantee-nv", external: true },
    ],
  },
  {
    slug: "cabbie-ios",
    title: "Cabbie Quiz (iOS)",
    summary:
      "An iOS trivia app that blends LLM-generated local knowledge with quiz UX.",
    opportunity: {
      problem:
        "Learning about your city often feels passive even through a curated trivia night.",
      fix:
        "I developed an interactive quiz app with friendly competition, making local discovery more engaging and replayable.",
    },
    status: "in-progress",
    tags: ["Swift", "SwiftUI", "MVVM", "JSON Decoding", "iOS", "LLM Integration"],
    atGlance: {
      skills: [
        { label: "Swift", lane: "frontend" },
        { label: "SwiftUI", lane: "frontend" },
        { label: "JSON Decoding", lane: "data" },
        { label: "UI State Control", lane: "frontend" },
        { label: "LLM Integration", lane: "ai" },
      ],
      metrics: [
        { label: "Platform", value: "iOS (SwiftUI)", tone: "info" },
        { label: "Current Cities", value: "LA deployed, multiple cities scaffolded", tone: "neutral" },
        { label: "Question Source", value: "JSON output of LLM-generated daily quizzes; live API deployed", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "Current build phase",
      role: "iOS Engineer (UI + App Flow)",
      stack:
        "Swift, SwiftUI, ObservableObject, @Published, JSON decoding, API integration design",
    },
    sections: [
      {
        heading: "The app",
        body:
          "Cabbie Quiz is an iOS quiz app focused on city-specific learning, designed to turn local knowledge into a fast, interactive game loop.",
        bullets: [
          "Project name: Cabbie Quiz (iOS).",
          "Value statement: An iOS city-trivia app that blends LLM-generated local knowledge with quiz UX.",
          "Platform: iOS (SwiftUI architecture).",
        ],
      },
      {
        heading: "Why city-specific quizzes",
        body:
          "The app solves the problem of making city-specific learning engaging by packaging local facts into short trivia rounds.",
        bullets: [
          "Users learn city context through quick quiz interaction rather than static reading.",
          "A city-category model scopes question sets by selected location.",
          "Question delivery is designed to be dynamic so each city can receive refreshed content over time.",
        ],
      },
      {
        heading: "How It Works",
        body:
          "The user flow follows a clear quiz lifecycle from city choice to completion and replay.",
        bullets: [
          "City selection chooses a location context for the round.",
          "Question retrieval and formatting decodes prompts, answers and decoys into UI-ready options.",
          "User picks one option with submit gating to prevent invalid state.",
          "Score and question index is tracked across the session.",
          "Final results are highlighted and replay option is available.",
        ],
      },
      {
        heading: "Skills Used",
        body:
          "The implementation demonstrates iOS app architecture, data modeling, and UI state management with room for live backend integration.",
        bullets: [
          "Swift and SwiftUI for native interface and interaction design.",
          "MVVM-style state management using ObservableObject and @Published.",
          "JSON decoding and data modeling for question payload ingestion.",
          "UI state control for option selection, submit gating and progress tracking.",
          "API and LLM integration concept with backend communication pipeline (collaborator-owned generation path).",
        ],
      },
      {
        heading: "Collaboration Breakdown",
        body:
          "Development responsibilities are split between iOS app execution and backend question generation services.",
        bullets: [
          "My role: iOS UI, quiz flow state management, scoring/progress logic, and overall app structure.",
          "Collaborator role: backend API communication and LLM-backed question generation for current local quiz data.",
        ],
      },
      {
        heading: "AI content and the quiz loop",
        body:
          "The project combines applied AI content generation with a production-minded mobile interaction loop.",
        bullets: [
          "Pairs AI-assisted question generation with a polished quiz UX on iOS.",
          "Shows end-to-end thinking from backend data contract to view model and interactive UI.",
          "Uses an expandable multi-city architecture with a direct path to productionization.",
        ],
      },
      {
        heading: "Roadmap / Next Iteration",
        body:
          "The next phase moves from scaffolded prototype behavior into production-grade reliability and scale.",
        bullets: [
          "Activate other city quiz pipelines.",
          "Add real tests across unit and UI layers.",
          "Add content validation and fallback rules for malformed LLM output.",
        ],
      },
    ],
    highlights: [
      "Designed and implemented a native iOS trivia loop with structured state transitions.",
      "Modeled a clean backend question contract that can scale across cities.",
      "Integrated architecture choices that support LLM-generated content safely over time.",
      "Built with clear ownership boundaries across iOS and backend collaboration.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "coding-challenge-chatbot",
    title: "Coding Challenge Chatbot",
    summary:
      "A multi-turn coding challenge assistant that starts with strategic hints and can reveal a full solution with complexity analysis when requested.",
    cardSummary:
      "Hints-first coding challenge chatbot with explicit full-solution reveal and feedback capture.",
    opportunity: {
      problem:
        "Most coding challenge demos are single-turn answer dumps that do not support guided learning or iterative follow-up.",
      fix:
        "I built a chatbot-style experience that keeps short-term context, teaches with hints first, and still supports an explicit full solution reveal when the user is ready.",
    },
    status: "live",
    tags: [
      "React",
      "Python",
      "OpenAI",
      "AWS Lambda",
      "API Gateway",
      "Prompt Guardrails",
      "Chat UX",
    ],
    atGlance: {
      skills: [
        { label: "Chat UX", lane: "frontend" },
        { label: "Prompt Guardrails", lane: "ai" },
        { label: "Python Lambda API", lane: "backend" },
        { label: "OpenAI Chat Models", lane: "ai" },
        { label: "AWS API Gateway", lane: "cloud" },
        { label: "Feedback Telemetry", lane: "data" },
      ],
      metrics: [
        { label: "Interaction Mode", value: "Hints-first multi-turn conversation", tone: "info" },
        { label: "Reveal Flow", value: "Explicit full-solution button", tone: "neutral" },
        {
          label: "Feedback",
          value: "Helpful/not helpful with optional note capture",
          tone: "success",
        },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "2026",
      role: "AI + Full-Stack Engineer",
      stack:
        "React, Vite, Python, OpenAI API, AWS Lambda, API Gateway, DynamoDB, SAM",
    },
    sections: [
      {
        heading: "Design goal",
        body:
          "The objective is to make coding challenge support feel like a tutor session, not a one-shot answer generator.",
        bullets: [
          "Accept full challenge blocks including constraints and examples.",
          "Support conversational follow-up so users can ask targeted questions.",
          "Default to hints-first behavior and keep full solution reveal explicit.",
        ],
      },
      {
        heading: "Chatbot UX Pattern",
        body:
          "The panel is designed around a coding-practice flow where users keep one challenge in focus while iterating with the assistant.",
        bullets: [
          "Dedicated challenge field anchors the session context.",
          "Chat transcript displays user and assistant turns as message bubbles.",
          "Primary action is Get Hints, with a gated Show Full Solution action.",
          "Editing challenge text after chat start resets the conversation to avoid context drift.",
        ],
      },
      {
        heading: "Backend Contract and Session Memory",
        body:
          "The API is stateless at the infrastructure layer and uses client-provided message history for short-lived session memory.",
        bullets: [
          "POST /coding-chat accepts challenge, message, mode, and history.",
          "History is validated and trimmed server-side to a bounded window.",
          "No persistent conversation store is required for v1 behavior.",
        ],
      },
      {
        heading: "Prompting and Answer Modes",
        body:
          "The model receives mode-aware instructions so tutoring and full-solution paths remain distinct and predictable.",
        bullets: [
          "Hints mode avoids full final code and focuses on strategy, edge cases, and next steps.",
          "Full-solution mode returns complete code, complexity, and concise explanation.",
          "Language defaults to Python when no language is explicitly requested.",
        ],
      },
      {
        heading: "Feedback and Observability",
        body:
          "Each assistant response can collect a quick quality signal to support iterative prompt and UX tuning.",
        bullets: [
          "Helpful/not helpful feedback with optional note is submitted per response.",
          "Feedback records include mode metadata and request context.",
          "Latency and token stats are surfaced in the UI for transparency.",
        ],
      },
      {
        heading: "Current Status and Next Iteration",
        body:
          "The current milestone focuses on reliability and interaction quality before introducing execution-based verification.",
        bullets: [
          "Reasoning-based correctness checks are active in v1.",
          "Planned next step is optional sandboxed sample-test execution.",
          "Future iterations can add language-specific templates and richer tutoring controls.",
        ],
      },
    ],
    highlights: [
      "Built a true multi-turn coding challenge interaction instead of static Q&A.",
      "Implemented hints-first control flow with explicit full-solution reveal.",
      "Added session-consistent reset logic when challenge context changes.",
      "Integrated feedback capture and response-level telemetry for quality iteration.",
      "Reused existing AWS serverless stack patterns for fast integration.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "lead-generation",
    title: "Automated Lead Generation",
    summary:
      "Automated sales territory workflows by scraping qualified non-paid user lists from an initial unfiltered searches.",
    opportunity: {
      problem:
        "Leads are often qualified on JavaScript-heavy sites, navigating through multiple pages and running into frequent dead ends.",
      fix:
        "I automated a pipeline for filtering, deduplication and enrichment for lead generation, turning a slow manual workflow into a repeatable system.",
    },
    status: "live",
    tags: ["Python", "Data Pipeline", "Playwright", "Async Scraping", "Data Quality", "Automation"],
    atGlance: {
      skills: [
        { label: "Python", lane: "data" },
        { label: "Data Pipeline", lane: "data" },
        { label: "Playwright", lane: "automation" },
        { label: "Async Scraping", lane: "automation" },
        { label: "Data Quality", lane: "data" },
        { label: "Automation", lane: "automation" },
      ],
      metrics: [
        { label: "Territory", value: "Idaho SDR snapshot (1,243 assets parsed)", tone: "info" },
        {
          label: "Lead Rule",
          value: "Target non-PRO users with recently updated, high-activity listing profiles",
          tone: "neutral",
        },
        {
          label: "Output",
          value: "200 deduped non-PRO leads with contact data + Active Listings",
          tone: "success",
        },
        { label: "Coverage", value: "197 / 200 enriched (98.5%); 3 true N/A rows", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "2026",
      role: "Data + Automation Engineer",
      stack: "Python, JSON, CSV, Playwright, Asyncio, Regex, Apify Actor output",
    },
    sections: [
      {
        heading: "The problem",
        body:
          "This workflow improves how a Sales Development Representative (SDR) works a defined territory by converting manual profile-by-profile qualification into a repeatable pipeline from one search URL.",
        bullets: [
          "Support the SDR motion of booking demos that Account Executives close as PRO subscriptions.",
          "Apply explicit regular-user vs PRO-user targeting logic at scale.",
          "Return outreach-ready rows that preserve lead quality context for call prioritization.",
        ],
      },
      {
        heading: "Manual Baseline Process",
        body:
          "The original territory workflow was fully manual and required repetitive drill-down across assets, users, and profiles before a lead could even be scored.",
        bullets: [
          "Run a territory search and open assets one at a time.",
          "Check each asset's users to find non-PRO candidates.",
          "Open each user profile and inspect Active Listings to judge lead strength.",
          "Use recent listing activity + Active Listings volume as lead quality signals before outreach.",
        ],
      },
      {
        heading: "Automated Workflow and Qualification Logic",
        body:
          "I automated the flow so the SDR can provide the initial search URL and receive a targeted output of non-PRO users with contact info and Active Listings totals.",
        bullets: [
          "Parsed 1,243 assets and filtered records to enforce non-PRO targeting rules.",
          "Handled both single-user and multi-user assets while excluding rows that violate targeting criteria.",
          "Deduplicated user profiles into one outreach-ready target set and enriched with Active Listings totals.",
        ],
      },
      {
        heading: "Challenges and Engineering Decisions",
        body:
          "Dynamic pages and inconsistent structures required reliability-focused extraction logic instead of one brittle selector.",
        bullets: [
          "Used layered fallback extraction to handle dynamic profile layouts.",
          "Prioritized direct text signals before broader DOM heuristics to avoid overcounting.",
          "Blocked heavy resources and used targeted timeouts to reduce scraping overhead.",
          "Added retries and exponential backoff to recover from transient failures.",
        ],
      },
      {
        heading: "Step-by-Step Timeline",
        body:
          "Running this on the Idaho territory moved through five stages from raw assets to outreach-ready user records.",
        bullets: [
          "Start with one unfiltered Idaho territory export (1,243 assets).",
          "Apply non-PRO rules across single-user and multi-user assets.",
          "Normalize user profile links and deduplicate to unique user targets.",
          "Enrich user records with contact fields and Active Listings totals.",
          "Run reliability checks and output 200 rows: 197 enriched and 3 true N/A rows.",
        ],
      },
      {
        heading: "Results and Impact (One Territory Snapshot)",
        body:
          "Running this on the Idaho territory shows how the automated qualification funnel compresses manual SDR research into a repeatable territory snapshot.",
        visual: {
          kind: "mermaid",
          markdown: idahoResultsFlow,
          caption: "Idaho territory funnel from raw assets to deduped outreach targets.",
        },
      },
      {
        heading: "What changed",
        body:
          "The project demonstrates measurable process improvement, not just scraping output, by preserving lead quality intent while removing manual SDR bottlenecks.",
        bullets: [
          "Replaced multi-click manual qualification with one-input automated lead generation.",
          "Improved targeting precision by codifying non-PRO and lead-quality rules.",
          "Strengthened SDR-to-AE handoff with actionable contact + Active Listings context.",
          "Delivered repeatable territory snapshots for ongoing outreach planning.",
        ],
      },
    ],
    highlights: [
      "Replaced manual asset-user-profile qualification with a one-URL automated pipeline.",
      "Applied non-PRO targeting logic with lead-quality prioritization tied to recent activity and active inventory.",
      "Generated AE-ready SDR call targets with contact context and Active Listings totals.",
      "Produced 200 deduped user targets from 1,243 Idaho assets with 98.5% enrichment coverage.",
      "Maintained a repeatable territory workflow for ongoing outreach execution and analysis.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "rag-hr-chatbot",
    title: "RAG Chatbot",
    summary:
      "A document-agnostic Retrieval-Augmented Generation system that grounds answers in approved source material; the live demo showcases a Nestle HR policy PDF.",
    opportunity: {
      problem:
        "In a regulated workplace setting, hallucinated answers against real content are not acceptable.",
      fix:
        "I grounded a retrieval workflow to verifiable source standards, ensuring responses are specific and defensible.",
    },
    status: "live",
    tags: [
      "RAG",
      "Python",
      "LangChain",
      "OpenAI",
      "FAISS",
      "React",
      "AWS Lambda",
      "API Gateway",
      "DynamoDB",
    ],
    atGlance: {
      skills: [
        { label: "RAG", lane: "ai" },
        { label: "Python", lane: "backend" },
        { label: "LangChain", lane: "ai" },
        { label: "OpenAI", lane: "ai" },
        { label: "FAISS", lane: "ai" },
        { label: "React", lane: "frontend" },
        { label: "AWS Lambda", lane: "cloud" },
        { label: "API Gateway", lane: "cloud" },
        { label: "DynamoDB", lane: "cloud" },
        { label: "Prompt Guardrails", lane: "ai" },
        { label: "GPT-4.1-nano", lane: "ai" },
      ],
      metrics: [
        { label: "Demo Corpus", value: "Nestle HR policy PDF (live demo)", tone: "info" },
        { label: "Deployment", value: "API Gateway + Python Lambda", tone: "success" },
        {
          label: "Feedback Loop",
          value: "Helpful/not helpful feedback stored in DynamoDB",
          tone: "neutral",
        },
      ],
    },
    template: "case-study",
    meta: {
      role: "AI Engineer",
      stack:
        "Python, LangChain text splitters, OpenAI text-embedding-3-small, FAISS, GPT-4.1-nano, React, AWS Lambda, API Gateway, DynamoDB, SAM",
    },
    sections: [
      {
        heading: "One architecture, any document set",
        body:
          "This project implements a reusable RAG architecture that can be applied to any approved document set. The live demo showcases the same system against a Nestle HR policy PDF.",
        bullets: [
          "Design a document-agnostic retrieval + generation workflow that can be reused across domains.",
          "Keep answers concise, grounded in retrieved context, and explicit when information is not found.",
          "Demonstrate the implementation with Nestle HR policy questions in a public live demo.",
        ],
      },
      {
        heading: "Technical Overview",
        body:
          "The ingestion and retrieval pipeline is built so source documents can be swapped without changing the frontend flow. PDFs and text inputs are chunked, embedded, indexed and retrieved through a hybrid search strategy before answer generation.",
        bullets: [
          "Policy content is split into retrieval-ready chunks using tighter chunking tuned for a lightweight model (smaller chunks + overlap).",
          "Chunks are embedded with OpenAI `text-embedding-3-small` and indexed in FAISS.",
          "Questions retrieve context through hybrid ranking: semantic vector similarity plus lexical matching fused with reciprocal rank fusion.",
          "Top retrieved chunks are page-aware, so answer context includes source page markers for better grounding and citations.",
        ],
      },
      {
        heading: "Model and Prompting Strategy",
        body:
          "Generation uses GPT-4.1-nano with explicit guardrails designed for lightweight-model reliability, keeping outputs grounded, concise and constrained to approved policy context.",
        bullets: [
          "Prompt instructions explicitly call out lightweight-model limitations and prohibit speculative multi-step inference.",
          "Responses are constrained to one or two short sentences and must stay within retrieved policy context.",
          "When context is available, responses are expected to include page citations to improve traceability.",
          "If relevant context is missing, the assistant returns a fixed not-found policy message rather than guessing.",
          "Policy assistant constraints explicitly disallow legal-advice style outputs.",
        ],
      },
      {
        heading: "Cloud API and Feedback Loop",
        body:
          "The solution is deployed as serverless APIs so it is production-ready and observable. Answer generation and user feedback are separated for clear responsibilities.",
        bullets: [
          "Question requests flow through API Gateway to a Python Lambda RAG handler.",
          "Responses return answer content plus latency, token usage and estimated cost.",
          "Feedback submissions flow to a dedicated Lambda and persist into DynamoDB.",
          "Structured feedback records include helpful flag, optional note and request context metadata.",
        ],
      },
      {
        heading: "Live Demo Experience (Nestle HR)",
        body:
          "The project detail page includes a live, in-browser demo that uses the Nestle HR policy document as its showcase corpus.",
        bullets: [
          "Users can download the exact Nestle HR policy PDF used for the showcase demo.",
          "Users can ask policy questions and receive concise policy-grounded answers.",
          "Users can submit helpful/not helpful feedback with optional notes after each answer.",
          "The same UX pattern can point to different document collections without redesigning the interface.",
        ],
      },
      {
        heading: "Outcome and Reuse Potential",
        body:
          "This implementation now acts as a reusable RAG foundation that can be adapted to policy, handbook, operations or compliance documents while keeping retrieval and feedback loops intact.",
        bullets: [
          "Delivered a practical blueprint for deploying document-grounded assistants on AWS serverless infrastructure.",
          "Combined retrieval accuracy controls with user feedback capture for ongoing quality improvement.",
          "Preserved fast UX with cost and token visibility for transparent operation.",
        ],
      },
    ],
    highlights: [
      "Built a document-agnostic RAG architecture with Nestle HR as the live-demo corpus.",
      "Implemented a serverless answer API and separate feedback API on AWS Lambda + API Gateway.",
      "Added DynamoDB-backed feedback storage for helpful/not helpful signals and notes.",
      "Improved retrieval quality with tighter chunking and hybrid vector + lexical ranking.",
      "Delivered a React live demo with downloadable source document and answer observability stats.",
      "Designed the system to be portable across new document sets with minimal integration changes.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "semantic-paper-search-bedrock",
    title: "Context-Based Research Paper Search",
    summary:
      "A semantic paper search demo that fetches keyword candidates from Semantic Scholar, reranks with Bedrock Titan embeddings, and returns the top 10 papers with relevance scores.",
    cardSummary:
      "Semantic Scholar candidate fetch + Bedrock embedding rerank + DynamoDB embedding cache in a live web demo.",
    opportunity: {
      problem:
        "Keyword-first paper searches often miss research aligned with actual search intent.",
      fix:
        "I implemented semantic reranking to compare abstracts by meaning rather than surface terms, reducing discovery friction and surfacing relevant papers more quickly.",
    },
    status: "live",
    tags: [
      "React",
      "Python",
      "AWS Lambda",
      "API Gateway",
      "Amazon Bedrock",
      "Semantic Scholar API",
      "DynamoDB",
      "SAM",
    ],
    atGlance: {
      skills: [
        { label: "Context Retrieval UX", lane: "frontend" },
        { label: "Python Lambda API", lane: "backend" },
        { label: "Bedrock Embeddings", lane: "ai" },
        { label: "Semantic Reranking", lane: "ai" },
        { label: "DynamoDB Cache", lane: "cloud" },
        { label: "AWS SAM IaC", lane: "cloud" },
      ],
      metrics: [
        { label: "Candidate Pool", value: "Up to 100 papers/query", tone: "info" },
        { label: "Returned Results", value: "Top 10 semantic matches", tone: "success" },
        { label: "Cache Strategy", value: "Paper embeddings cached with TTL", tone: "neutral" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "2026",
      role: "AI + Cloud Engineer",
      stack:
        "React, Python, AWS Lambda, API Gateway (HTTP API), Amazon Bedrock Titan Text Embeddings v2, Semantic Scholar API, DynamoDB, SAM",
    },
    sections: [
      {
        heading: "What it does",
        body:
          "This demo is built for context-first literature discovery. Users can paste notes, an abstract, or a research question and receive the top semantically relevant papers in one response.",
        bullets: [
          "Use Semantic Scholar as a candidate source only, because candidate retrieval is mostly keyword-oriented.",
          "Apply Bedrock Titan embeddings to rerank candidates against full user context for semantic relevance.",
          "Return practical metadata for each result: title, authors, year, venue, link, abstract snippet, and relevance score.",
        ],
      },
      {
        heading: "Architecture",
        body:
          "The stack keeps the frontend static while centralizing data fetch, reranking, caching, and safeguards in one serverless backend.",
        visual: {
          kind: "mermaid",
          markdown: paperSearchArchitectureFlow,
          caption:
            "High-level vertical flow with parallel candidate fetch, embedding, and cache steps converging into reranking and top-10 response.",
        },
        bullets: [
          "Frontend is hosted in the existing Amplify site and calls one POST /search endpoint.",
          "Lambda fetches up to 100 candidate papers from Semantic Scholar.",
          "The same Bedrock embedding model is used for query context and candidate paper vectors.",
          "DynamoDB caches paper embeddings so reranking can reuse vectors instead of recomputing them on every request.",
        ],
      },
      {
        heading: "Search and Rerank Flow",
        body:
          "Each request validates input, enforces rate limits, and runs semantic ranking over cached or newly generated embeddings.",
        bullets: [
          "Input validation requires context and enforces an 8000-character cap.",
          "Per-IP per-minute request limits are enforced with atomic DynamoDB counters.",
          "Candidate paper embedding cache keys are tied to paperId and content hash to prevent stale vectors.",
          "When cache hits exist, Lambda reuses stored vectors; when cache misses occur, only missing vectors are embedded and written back.",
          "Cosine similarity drives ranking and top 10 result selection.",
          "The API returns request metadata including candidates fetched, cache hits, request ID, and latency.",
        ],
      },
      {
        heading: "Caching Strategy and Lifecycle",
        body:
          "Caching focuses on the expensive step: embedding candidate papers. This keeps semantic quality stable while reducing repeat-query cost and latency.",
        bullets: [
          "Cache table: `PaperEmbeddings` with `paperId` as primary key plus stored vector, contentHash, updatedAt, and TTL.",
          "Cache validity: if `paperId` exists and `contentHash(title + abstract)` matches, the vector is reused immediately.",
          "Cache refresh: if title or abstract changes, contentHash mismatch triggers re-embedding and an in-place cache overwrite.",
          "TTL policy: embeddings expire automatically (30-day default), so old vectors are cleaned up without manual jobs.",
          "Observed behavior: first run is cache-cold and slower; follow-up queries show high `cachedEmbeddingsUsed` and faster response times.",
        ],
      },
      {
        heading: "Operational Guardrails",
        body:
          "The backend includes practical controls for external API pressure and predictable behavior under load.",
        bullets: [
          "Circuit breaker opens on repeated Semantic Scholar throttling or server errors and fails fast until recovery.",
          "Lambda timeout and bounded embedding concurrency keep requests within expected runtime windows.",
          "CloudWatch logs capture request IDs, latencies, candidate counts, and cache-hit behavior.",
          "Semantic Scholar API key support is optional; unauthenticated mode remains the default fallback.",
        ],
      },
      {
        heading: "Live Rollout and Debugging Learnings",
        body:
          "Deployment and testing surfaced concrete reliability behavior that now informs optimization priorities.",
        bullets: [
          "Initial unauthenticated runs triggered upstream rate limits and exercised the circuit-breaker fallback path.",
          "Post-deploy verification confirmed the API key was missing, then confirmed fixed once environment value was populated.",
          "Warm-cache behavior was validated in production: first run performed cold embedding writes, repeat run showed high cache reuse and lower latency.",
          "Current next steps are query-quality tuning, adaptive candidate windowing, and UI-side retry guidance for transient upstream throttling.",
        ],
      },
    ],
    highlights: [
      "Implemented context-based ranking on top of keyword candidate retrieval.",
      "Shipped Bedrock embedding rerank and DynamoDB embedding cache in a single API endpoint.",
      "Added request-level controls: payload caps, IP rate limiting, and upstream circuit breaker handling.",
      "Integrated a live frontend demo into the project detail experience.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
  {
    slug: "amc-imax-scraper-n8n-automation",
    title: "AMC IMAX Scraper to n8n Email Automation",
    summary:
      "An automation pipeline that captures IMAX-only showtimes for one Los Angeles AMC theater and delivers scheduled Pacific-time email summaries via n8n and AWS SES.",
    cardSummary:
      "IMAX-only AMC showtime scraper with n8n scheduling, SES email delivery and EC2-hosted workflow reliability.",
    opportunity: {
      problem:
        "Checking AMC showtimes day by day made planning upcoming IMAX releases tedious and incomplete.",
      fix:
        "I deployed an IMAX-focused automation that scans forward looking windows, making it easier to plan earlier and catch scheduling gaps that are easy to miss manually.",
    },
    status: "live",
    tags: [
      "Python",
      "Playwright",
      "Pytest",
      "Web Scraping",
      "n8n",
      "AWS SES",
      "AWS EC2",
      "Automation",
    ],
    atGlance: {
      skills: [
        { label: "Playwright Scraping", lane: "automation" },
        { label: "Data Normalization", lane: "data" },
        { label: "IMAX Filter Logic", lane: "data" },
        { label: "n8n Orchestration", lane: "automation" },
        { label: "AWS SES", lane: "cloud" },
        { label: "AWS EC2", lane: "cloud" },
        { label: "Pytest", lane: "backend" },
      ],
      metrics: [
        { label: "Theater Scope", value: "Single Los Angeles AMC theater", tone: "info" },
        { label: "Scan Modes", value: "Single date and rolling 30-day window", tone: "neutral" },
        { label: "Delivery", value: "Scheduled n8n emails via AWS SES with failure alerts", tone: "success" },
      ],
    },
    template: "case-study",
    meta: {
      timeline: "2026",
      role: "Automation + Data Engineer",
      stack:
        "Python, Playwright, Pytest, JSON-LD parsing, DOM/network extraction, timezone conversion, n8n, AWS SES, AWS EC2",
    },
    sections: [
      {
        heading: "The problem",
        body:
          "The AMC mobile app and website only expose one day of showtimes at a time, which makes it hard to track IMAX availability across upcoming dates. This project was built to provide a broader IMAX view so I can plan around specific IMAX releases, which do not always align cleanly with standard theatrical listings.",
        bullets: [
          "In scope: one Los Angeles AMC theater, IMAX-only filtering, single-date and 30-day windows, Pacific-time output, n8n scheduling, SES delivery, and failure alerts.",
          "Primary objective: replace repetitive day-by-day manual checks with a reliable IMAX-specific schedule feed for both machine and human use.",
        ],
      },
      {
        heading: "Work Completed",
        body:
          "The scraper and automation path were hardened from extraction through delivery, with reliability and test coverage emphasized.",
        bullets: [
          "Built layered extraction fallback flow using JSON-LD, network-response parsing, and DOM strategies.",
          "Added date controls for one-date execution and rolling-window scans up to 30 days.",
          "Tightened IMAX attribution rules to remove false positives from non-IMAX showtimes.",
          "Implemented chronological normalization, deduplication, and human-readable Pacific-time console summaries.",
          "Validated 30-day scan mode and prepared n8n architecture for biweekly execution with results and admin alert branches.",
        ],
      },
      {
        heading: "Skills Used",
        body:
          "This project combines scraping reliability techniques with workflow automation and cloud email operations.",
        bullets: [
          "Dynamic web scraping using Playwright-based extraction and fallback strategy.",
          "Data parsing and normalization across JSON-LD, DOM, and network payload variants.",
          "Filtering logic engineering for explicit IMAX evidence and safe exclusion rules.",
          "Workflow orchestration in n8n with AWS SES email automation design.",
          "Deployment portability planning through private GitHub and EC2-hosted runtime.",
        ],
      },
      {
        heading: "n8n Automation Network on EC2",
        body:
          "The automation network is designed for EC2 hosting so schedules, credentials and alerting remain under controlled infrastructure.",
        visual: {
          kind: "image",
          src: "/projects/amc-n8n-workflow.png",
          alt:
            "n8n workflow with schedule trigger, scraper execution, success and failure email branches, plus signup webhook subscriber upsert flow.",
          caption:
            "Live n8n workflow: scheduled scraper execution with success/failure email branches and signup webhook subscriber upsert.",
        },
        bullets: [
          "Run n8n on EC2 as the orchestration layer for cadence, execution logging and workflow branching.",
          "Use scheduled trigger nodes for biweekly runs and optional ad-hoc backfill windows.",
          "Execute scraper jobs from n8n, parse JSON output and route success payloads to SES email delivery.",
          "Webhook-driven subscriber onboarding is built and in finalization for broader deployment, but public enrollment is held until SES delivery can move beyond verified-recipient-only mode.",
          "Maintain a separate admin-alert branch for failures, timeout conditions and empty-data anomalies.",
          "Keep secrets and environment configuration isolated on EC2 with predictable deployment and rollback paths.",
          "Support portability by storing code in private GitHub and promoting the same workflow design across environments.",
        ],
      },
      {
        heading: "Outcome and Highlights",
        body:
          "The final state is operations-ready and supports dependable recurring delivery without manual intervention.",
        bullets: [
          "Removed IMAX false positives by tightening format evidence rules.",
          "Output serves both machines (JSON for n8n) and humans (clean PST/PDT summary).",
          "Established a production path: scheduled runs, SES email delivery and failure escalation to admins.",
        ],
      },
    ],
    highlights: [
      "Delivered IMAX-only showtime extraction for a single Los Angeles AMC theater with layered fallback parsing.",
      "Eliminated non-IMAX contamination through stricter format evidence logic.",
      "Added single-date and rolling 30-day scan behavior with timezone-safe ordering and deduplication.",
      "Validated behavior through pytest coverage for filtering, windowing, sorting and summary output.",
      "Designed an EC2-hosted n8n automation network with biweekly scheduling, SES distribution and admin failure alerts.",
    ],
    cta: [
      { label: "Back to Projects", to: "/projects" },
      { label: "Contact Me", to: "/contact" },
    ],
  },
];

function normalizeProject(project) {
  const tags = Array.isArray(project.tags) ? project.tags : [];
  const atGlance = project.atGlance || {};
  const opportunity = normalizeOpportunity(project.opportunity);

  return {
    ...project,
    status: project.status || "planned",
    template: project.template || "case-study",
    opportunity,
    tags,
    atGlance: {
      skills: normalizeAtGlanceSkills(atGlance.skills, tags),
      metrics: normalizeAtGlanceMetrics(atGlance.metrics),
    },
    sections: Array.isArray(project.sections) ? project.sections : [],
    highlights: Array.isArray(project.highlights) ? project.highlights : [],
    cta: Array.isArray(project.cta) ? project.cta : [],
  };
}

export const projects = baseProjects.map(normalizeProject);

export const projectCardList = projects.map(
  ({ slug, title, summary, cardSummary, status, tags, template, atGlance, featured, flow }) => ({
    slug,
    featured: Boolean(featured),
    flow: flow || [],
    title,
    summary: cardSummary || summary,
    status,
    tags,
    template,
    atGlance,
  })
);

export function getProjectBySlug(slug) {
  if (!slug) {
    return undefined;
  }

  return projects.find((project) => project.slug === slug);
}
