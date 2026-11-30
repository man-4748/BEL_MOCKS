import { TOPIC_NOTES } from '../data/topicNotes';
import { ExamResult, TopicId } from '../types';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getTargetTopicsForNotes(result: ExamResult): TopicId[] {
  if (result.weakTopics.length > 0) {
    return result.weakTopics.map((t) => t.topic);
  }
  const nonPerfect = result.topicStats.filter((t) => t.scorePct < 100).map((t) => t.topic);
  return nonPerfect.length > 0 ? nonPerfect.slice(0, 3) : result.topicStats.slice(0, 2).map((t) => t.topic);
}

export function buildWeakTopicsMarkdown(result: ExamResult, topics: TopicId[]): string {
  const lines: string[] = [];
  lines.push(`# BEL Probationary Engineer (Mechanical) — Weak Topics Revision Pack`);
  lines.push(`**Test:** ${result.testTitle}`);
  lines.push(`**Score:** ${result.netScore} / ${result.maxScore} (${result.percentage}%) | **Accuracy:** ${result.accuracyPct}% | **Paper Difficulty:** ${result.paperDifficulty10}/10`);
  lines.push(`**Generated:** ${new Date(result.submittedAt).toLocaleString()}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  for (const topic of topics) {
    const note = TOPIC_NOTES[topic];
    const stat = result.topicStats.find((t) => t.topic === topic);
    if (!note) continue;

    lines.push(`## ${topic}${stat ? ` (${stat.priority} Priority — ${stat.accuracyPct}% Accuracy, ${stat.score}/${stat.maxScore})` : ''}`);
    lines.push('');
    lines.push(`**Overview:** ${note.summary}`);
    lines.push('');
    lines.push('### Key Formulas & Equations');
    note.keyFormulas.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
    lines.push('### High-Yield Exam Traps');
    note.highYieldTraps.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
    lines.push('### Must-Revise Subtopics');
    note.mustReviseSubtopics.forEach((s) => lines.push(`- ${s}`));
    lines.push('');
    lines.push('### 5 Extra Practice Questions (BEL PYQs & Internet/YouTube Sessions)');
    lines.push('');

    note.extraQuestions.forEach((eq, idx) => {
      const letters = ['(a)', '(b)', '(c)', '(d)'];
      lines.push(`**Q${idx + 1}.** ${eq.q} *[Source: ${eq.source}]*`);
      eq.options.forEach((opt, oi) => {
        lines.push(`   ${letters[oi]} ${opt}`);
      });
      lines.push(`   **Answer:** ${letters[eq.ans]} ${eq.options[eq.ans]}`);
      lines.push(`   **Solution:** ${eq.explanation}`);
      lines.push('');
    });

    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

export function buildWeakTopicsPrintableHtml(result: ExamResult, topics: TopicId[]): string {
  const letters = ['(a)', '(b)', '(c)', '(d)'];

  const sectionsHtml = topics
    .map((topic) => {
      const note = TOPIC_NOTES[topic];
      const stat = result.topicStats.find((t) => t.topic === topic);
      if (!note) return '';

      return `
        <section class="topic-card">
          <div class="topic-header">
            <h2>${escapeHtml(topic)}</h2>
            ${
              stat
                ? `<span class="badge">${escapeHtml(stat.priority)} Priority • ${stat.accuracyPct}% Accuracy • ${stat.score}/${stat.maxScore}</span>`
                : ''
            }
          </div>
          <p class="summary">${escapeHtml(note.summary)}</p>

          <div class="grid-two">
            <div class="box">
              <h3>Key Formulas &amp; Governing Equations</h3>
              <ul>${note.keyFormulas.map((f) => `<li><code>${escapeHtml(f)}</code></li>`).join('')}</ul>
            </div>
            <div class="box trap-box">
              <h3>High-Yield Exam Traps</h3>
              <ul>${note.highYieldTraps.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
              <h4 style="margin-top:10px;font-size:12px;color:#334155;">Must-Revise Subtopics</h4>
              <p class="subtopics">${note.mustReviseSubtopics.map(escapeHtml).join(' • ')}</p>
            </div>
          </div>

          <h3 class="q-heading">5 Targeted PYQ &amp; Internet Practice Questions</h3>
          <div class="q-list">
            ${note.extraQuestions
              .map(
                (eq, i) => `
              <div class="q-item">
                <div class="q-title"><strong>Q${i + 1}.</strong> ${escapeHtml(eq.q)} <span class="src">[${escapeHtml(eq.source)}]</span></div>
                <div class="opts">
                  ${eq.options
                    .map(
                      (o, oi) =>
                        `<div class="opt ${oi === eq.ans ? 'correct-opt' : ''}">${letters[oi]} ${escapeHtml(o)}${
                          oi === eq.ans ? ' ✓' : ''
                        }</div>`
                    )
                    .join('')}
                </div>
                <div class="sol"><strong>Solution:</strong> ${escapeHtml(eq.explanation)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>BEL Mechanical Weak Topics Short Notes & 5-Q Pack</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 24px; line-height: 1.5; }
  .container { max-width: 920px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 12px; box-shadow: 0 2px 12px rgba(15,23,42,0.08); }
  .doc-header { border-bottom: 2px solid #1e3a8a; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .doc-header h1 { margin: 0; font-size: 22px; color: #1e3a8a; }
  .meta { font-size: 13px; color: #475569; margin-top: 6px; }
  .print-btn { background: #1e3a8a; color: #fff; border: none; padding: 10px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }
  .topic-card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 20px; margin-bottom: 24px; page-break-inside: avoid; }
  .topic-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
  .topic-header h2 { margin: 0; font-size: 18px; color: #0f172a; }
  .badge { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .summary { font-size: 13.5px; color: #334155; margin: 10px 0 14px; }
  .grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; font-size: 12.5px; }
  .trap-box { background: #fffbeb; border-color: #fde68a; }
  .box h3 { margin: 0 0 8px; font-size: 13px; color: #1e293b; }
  .box ul { margin: 0; padding-left: 18px; }
  .box li { margin-bottom: 4px; }
  .box code { font-family: ui-monospace, Consolas, monospace; font-size: 12px; color: #0f172a; }
  .subtopics { margin: 4px 0 0; font-size: 12px; color: #475569; }
  .q-heading { font-size: 14px; color: #1e3a8a; margin: 14px 0 10px; }
  .q-item { border-top: 1px dashed #cbd5e1; padding: 10px 0; font-size: 13px; }
  .q-title { margin-bottom: 6px; }
  .src { font-size: 11px; color: #64748b; }
  .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; margin-bottom: 6px; }
  .opt { padding: 3px 6px; border-radius: 4px; }
  .correct-opt { background: #dcfce7; color: #166534; font-weight: 600; }
  .sol { font-size: 12px; color: #334155; background: #f1f5f9; padding: 6px 10px; border-radius: 6px; }
  @media print {
    body { background: #fff; padding: 0; }
    .container { box-shadow: none; padding: 0; }
    .print-btn { display: none; }
    .topic-card { break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="container">
    <div class="doc-header">
      <div>
        <h1>BEL Mechanical — Weak Topics Short Notes &amp; 5-Question Pack</h1>
        <div class="meta">
          <strong>Test:</strong> ${escapeHtml(result.testTitle)}<br/>
          <strong>Score:</strong> ${result.netScore} / ${result.maxScore} (${result.percentage}%) &nbsp;|&nbsp;
          <strong>Accuracy:</strong> ${result.accuracyPct}% &nbsp;|&nbsp;
          <strong>Paper Difficulty:</strong> ${result.paperDifficulty10} / 10
        </div>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    </div>
    ${sectionsHtml}
  </div>
</body>
</html>`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
