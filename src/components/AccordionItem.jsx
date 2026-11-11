import React, { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";

// A single collapsible section. Plain click handler only: taps already fire
// click, and preventing touchend would swallow scroll gestures on the header.
export default function AccordionItem({ id, title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="accordion-item" id={id}>
      <button
        className="accordion-header"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        type="button"
      >
        <span className="accordion-title">{title}</span>
        <Motion.span
          className="accordion-icon"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          aria-hidden="true"
        >
          ▾
        </Motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <Motion.div
            className="accordion-content"
            id={`${id}-panel`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="accordion-inner">
              <div className="accordion-inner-body">{children}</div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
