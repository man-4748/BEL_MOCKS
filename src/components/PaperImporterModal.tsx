import React, { useState } from 'react';
import { Upload, X, CheckCircle2, FileCode2 } from 'lucide-react';
import { MockTest, Question, SectionId, TopicId } from '../types';

interface Props {
  onClose: () => void;
  onImportTest: (test: MockTest) => void;
}

const SAMPLE_JSON = `{
  "title": "BEL Custom Mock Paper",
  "durationMinutes": 120,
  "difficultyScore10": 6.5,
  "questions": [
    {
      "section": "mechanical",
      "questionNumber": 1,
      "text": "What is the Poisson's ratio for an incompressible isotropic elastic material?",
      "options": ["0.0", "0.25", "0.33", "0.5"],
      "correctIndex": 3,
      "topic": "Strength of Materials",
      "subtopic": "Elastic Constants",
      "difficulty": "Easy",
      "explanation": "Bulk modulus K = E / [3(1 - 2v)]. For K -> infinity (incompressible), v = 0.5."
    }
  ]
}`;

export const PaperImporterModal: React.FC<Props> = ({ onClose, onImportTest }) => {
  const [rawJson, setRawJson] = useState(SAMPLE_JSON);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleImport = () => {
    setError(null);
    setSuccess(null);
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed.title || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('JSON must contain "title" and a non-empty "questions" array.');
      }

      const questions: Question[] = parsed.questions.map((q: Record<string, unknown>, idx: number) => {
        const sec = (q.section as SectionId) || 'mechanical';
        const opts = q.options as [string, string, string, string];
        if (!Array.isArray(opts) || opts.length !== 4) {
          throw new Error(`Question ${idx + 1} must have exactly 4 options.`);
        }
        return {
          id: `custom-${Date.now()}-${idx}`,
          section: sec,
          questionNumber: Number(q.questionNumber) || idx + 1,
          text: String(q.text || ''),
          options: opts,
          correctIndex: (Number(q.correctIndex) || 0) as 0 | 1 | 2 | 3,
          topic: (q.topic as TopicId) || 'Manufacturing & Metrology',
          subtopic: String(q.subtopic || 'General'),
          difficulty: (q.difficulty as 'Easy' | 'Moderate' | 'Hard') || 'Moderate',
          explanation: String(q.explanation || 'Answer verified from uploaded key.'),
          sourceTag: 'User Uploaded Paper',
        };
      });

      const sectionsMap: { id: SectionId; name: string; shortName: string }[] = [
        { id: 'aptitude', name: 'General Aptitude', shortName: 'Gen. Aptitude' },
        { id: 'reasoning', name: 'Reasoning', shortName: 'Reasoning' },
        { id: 'mechanical', name: 'Mechanical Engineering', shortName: 'Mechanical Engg' },
      ];

      const activeSections = sectionsMap
        .map((s) => ({
          ...s,
          questionCount: questions.filter((q) => q.section === s.id).length,
        }))
        .filter((s) => s.questionCount > 0);

      const newTest: MockTest = {
        id: `custom-paper-${Date.now()}`,
        title: String(parsed.title),
        subtitle: `Custom Paper • ${questions.length} Questions`,
        category: 'Custom Upload',
        examYear: String(parsed.examYear || 'Custom'),
        yearGroup: 'Practice Sets',
        durationMinutes: Number(parsed.durationMinutes) || 120,
        positiveMarks: Number(parsed.positiveMarks) || 1,
        negativeMarks: Number(parsed.negativeMarks) ?? 0.25,
        difficultyScore10: Number(parsed.difficultyScore10) || 6.0,
        difficultyLabel: 'Custom Paper',
        sourceInfo: 'Imported directly via Paper Importer',
        sections: activeSections,
        questions,
      };

      onImportTest(newTest);
      setSuccess(`Successfully pushed "${newTest.title}" (${questions.length} Qs) to the website!`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON format.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-5 w-5 text-blue-700" />
            <h3 className="text-lg font-bold text-slate-900">
              Push New Mock Paper / PYQ Straight to Website
            </h3>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="tcs-scroll flex-1 overflow-y-auto p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Any future PDFs + answer keys you feed in chat will be pushed straight into{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
              src/data/tests/
            </code>
            . You can also import a JSON paper file right here (saved in your browser):
          </p>

          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
              <Upload className="h-4 w-4" />
              Load .JSON File
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <textarea
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            rows={13}
            className="w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs text-emerald-300 focus:border-blue-500 focus:outline-none"
          />

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {success}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4 bg-slate-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            onClick={handleImport}
            className="rounded-lg bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            Push Paper to Website
          </button>
        </div>
      </div>
    </div>
  );
};
