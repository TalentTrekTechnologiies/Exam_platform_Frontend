/**
 * The steps of setting up an exam, in the order they are done.
 *
 * One list for the sidebar's numbering and for the Previous / Next bar on
 * each step's page, so the two can never disagree about what comes next.
 * Each page used to send the admin somewhere of its own choosing -- Import
 * to Add Candidates, skipping Sections and the Schedule; Create Exam to
 * Questions -- and nothing past Add Candidates said what came after.
 */
export const SETUP_STEPS = [
  { path: "/admin/questions/import", label: "Import Paper",    hint: "Upload the question file" },
  { path: "/admin/questions",        label: "Questions",       hint: "Check answers and marks" },
  { path: "/admin/sections",         label: "Sections",        hint: "Questions per paper, section time" },
  { path: "/admin/slots",            label: "Schedule",        hint: "Start time and late-entry buffer" },
  { path: "/admin/students/add",     label: "Add Candidates",  hint: "Who sits it, and in which sitting" },
  { path: "/admin/settings",         label: "Exam Settings",   hint: "Duration, camera, intro video" },
  { path: "/admin/publish",          label: "Publish & Share", hint: "Open it to candidates" },
];

/** The step a path belongs to, as an index into SETUP_STEPS, or -1. */
export const stepIndexOf = (pathname) =>
  SETUP_STEPS.findIndex((s) => s.path === pathname.replace(/\/+$/, ""));
