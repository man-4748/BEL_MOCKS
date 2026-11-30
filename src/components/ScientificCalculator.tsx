import React, { useState } from 'react';
import { X, Delete } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const ScientificCalculator: React.FC<Props> = ({ onClose }) => {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [degMode, setDegMode] = useState(true);

  const append = (val: string) => {
    setExpr((prev) => prev + val);
  };

  const clearAll = () => {
    setExpr('');
    setResult('0');
  };

  const backspace = () => {
    setExpr((prev) => prev.slice(0, -1));
  };

  const evaluate = () => {
    if (!expr.trim()) return;
    try {
      const toRad = (x: number) => (degMode ? (x * Math.PI) / 180 : x);
      const sin = (x: number) => Math.sin(toRad(x));
      const cos = (x: number) => Math.cos(toRad(x));
      const tan = (x: number) => Math.tan(toRad(x));
      const asin = (x: number) => (degMode ? (Math.asin(x) * 180) / Math.PI : Math.asin(x));
      const acos = (x: number) => (degMode ? (Math.acos(x) * 180) / Math.PI : Math.acos(x));
      const atan = (x: number) => (degMode ? (Math.atan(x) * 180) / Math.PI : Math.atan(x));
      const log = (x: number) => Math.log10(x);
      const ln = (x: number) => Math.log(x);
      const sqrt = (x: number) => Math.sqrt(x);
      const exp = (x: number) => Math.exp(x);
      const abs = (x: number) => Math.abs(x);

      const sanitized = expr
        .replace(/π/g, 'Math.PI')
        .replace(/\be\b/g, 'Math.E')
        .replace(/\^/g, '**')
        .replace(/×/g, '*')
        .replace(/÷/g, '/');

      // Safe evaluation via scoped Function with only math helpers
      const fn = new Function(
        'sin',
        'cos',
        'tan',
        'asin',
        'acos',
        'atan',
        'log',
        'ln',
        'sqrt',
        'exp',
        'abs',
        `return (${sanitized});`
      );
      const val = fn(sin, cos, tan, asin, acos, atan, log, ln, sqrt, exp, abs);
      if (typeof val === 'number' && Number.isFinite(val)) {
        const formatted = Number(val.toPrecision(10)).toString();
        setResult(formatted);
      } else {
        setResult('Error');
      }
    } catch {
      setResult('Syntax Error');
    }
  };

  const buttons = [
    ['(', ')', 'sin(', 'cos(', 'tan('],
    ['√(', 'log(', 'ln(', '^', 'π'],
    ['7', '8', '9', '÷', 'C'],
    ['4', '5', '6', '×', '⌫'],
    ['1', '2', '3', '-', 'exp('],
    ['0', '.', 'e', '+', '='],
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 rounded-xl border border-slate-300 bg-slate-900 text-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-700 px-3 py-2 bg-slate-800 rounded-t-xl">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-wide uppercase text-sky-300">
            TCS Scientific Calc
          </span>
          <button
            onClick={() => setDegMode((d) => !d)}
            className="rounded bg-slate-700 px-2 py-0.5 text-[11px] font-bold text-amber-300 hover:bg-slate-600"
          >
            {degMode ? 'DEG' : 'RAD'}
          </button>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3 bg-slate-950 border-b border-slate-800">
        <div className="min-h-[20px] text-right font-mono text-xs text-slate-400 break-all">
          {expr || ' '}
        </div>
        <div className="mt-1 text-right font-mono text-xl font-bold text-emerald-400 truncate">
          {result}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5 p-2.5">
        {buttons.flat().map((btn) => {
          const isEq = btn === '=';
          const isClear = btn === 'C';
          const isBack = btn === '⌫';
          return (
            <button
              key={btn}
              onClick={() => {
                if (isEq) evaluate();
                else if (isClear) clearAll();
                else if (isBack) backspace();
                else if (btn === '√(') append('sqrt(');
                else append(btn);
              }}
              className={`rounded-md py-2 text-xs font-semibold transition ${
                isEq
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : isClear
                    ? 'bg-rose-600/80 hover:bg-rose-500 text-white'
                    : isBack
                      ? 'bg-amber-600/80 hover:bg-amber-500 text-white flex items-center justify-center'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
              }`}
            >
              {isBack ? <Delete className="h-3.5 w-3.5" /> : btn}
            </button>
          );
        })}
      </div>
    </div>
  );
};
