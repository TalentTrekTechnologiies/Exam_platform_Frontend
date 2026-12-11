/**
 * What one candidate's paper holds, section by section.
 *
 * A section can hold far more questions than it sets: 480 imported, 40 per
 * paper. Every screen that says how big the paper is has to say 40, so they
 * all count it here. `bank` is what the section holds, for screens that also
 * want to show what the 40 are drawn from.
 */
export function paperShape(questions, sections) {
  const rows = new Map(sections.map((s) => [s.id, { id: s.id, bank: 0, bankMarks: 0 }]));
  for (const q of questions) {
    const id = q.sectionId ?? null;
    if (!rows.has(id)) rows.set(id, { id, bank: 0, bankMarks: 0 });
    const row = rows.get(id);
    row.bank += 1;
    row.bankMarks += Number(q.marks ?? 1) || 0;
  }

  const draws = new Map(sections.map((s) => [s.id, Number(s.questionsToDraw) || 0]));
  const out = [...rows.values()].map((row) => {
    const draw = draws.get(row.id) || 0;
    const count = draw > 0 ? Math.min(draw, row.bank) : row.bank;
    // Exact when the section's questions carry equal marks; the average paper
    // when they do not, which publishing warns about.
    const marks = row.bank ? Math.round((row.bankMarks / row.bank) * count * 100) / 100 : 0;
    return { ...row, count, marks, drawn: count < row.bank };
  });

  const sum = (key) => out.reduce((n, r) => n + r[key], 0);
  return { rows: out, totalQuestions: sum("count"), totalMarks: sum("marks"), totalBank: sum("bank") };
}
