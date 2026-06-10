'use client';

import { useState } from 'react';
import MathRenderer from '@/components/MathRenderer';
import ExpandableStep from '@/components/ExpandableStep';
import { solveComplexOperations, solveComplexRoots } from '@/lib/math/complex';

export default function ComplexNumbers() {
  const [mode, setMode] = useState<'operations' | 'roots'>('operations');
  
  const [z1, setZ1] = useState('e^{i\\pi}');
  const [z2, setZ2] = useState('e^{i\\pi/2}');
  
  const [w, setW] = useState('8i');
  const [n, setN] = useState('3');

  const result = mode === 'operations' 
    ? solveComplexOperations(z1, z2) 
    : solveComplexRoots(w, parseInt(n) || 3);

  const renderSteps = (steps: {text?: string, math?: string, points?: string}[]) => {
    return steps.map((step, i) => {
      let mathStr = step.math;
      if (mathStr && step.points && !step.text) {
        return (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
             <MathRenderer block math={mathStr} />
             <span style={{ color: 'var(--accent-color)', fontSize: '0.9rem', whiteSpace: 'nowrap', marginLeft: '16px' }}>{step.points}</span>
          </div>
        );
      }
      return (
        <div key={i} style={{ marginBottom: step.text ? '8px' : '16px' }}>
          {step.text && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>{step.text}</p>
              {step.points && <span style={{ color: 'var(--accent-color)', fontSize: '0.9rem' }}>{step.points}</span>}
            </div>
          )}
          {mathStr && <MathRenderer block math={mathStr} />}
        </div>
      );
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Parameter</h2>

        <div className="flex-col gap-4">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <button 
              onClick={() => setMode('operations')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${mode === 'operations' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-400 hover:text-white'}`}
              style={{ background: mode === 'operations' ? 'var(--accent-color)' : 'transparent', color: mode === 'operations' ? '#fff' : 'var(--text-secondary)' }}
            >
              Grundrechenarten
            </button>
            <button 
              onClick={() => setMode('roots')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${mode === 'roots' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-400 hover:text-white'}`}
              style={{ background: mode === 'roots' ? 'var(--accent-color)' : 'transparent', color: mode === 'roots' ? '#fff' : 'var(--text-secondary)' }}
            >
              Komplexe Wurzeln
            </button>
          </div>

          {mode === 'operations' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="input-label">z₁ =</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={z1} 
                  onChange={e => setZ1(e.target.value)} 
                  placeholder="e.g. e^{i\pi}"
                />
              </div>
              <div>
                <label className="input-label">z₂ =</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={z2} 
                  onChange={e => setZ2(e.target.value)} 
                  placeholder="e.g. e^{i\pi/2}"
                />
              </div>
            </div>
          )}

          {mode === 'roots' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="input-label">w =</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={w} 
                  onChange={e => setW(e.target.value)} 
                  placeholder="e.g. 8i"
                />
              </div>
              <div>
                <label className="input-label">n-te Wurzel (n)</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={n} 
                  onChange={e => setN(e.target.value)} 
                  placeholder="e.g. 3"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {!result && (
        <div style={{ color: 'var(--error-color)', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          Exact symbolic solution requires specific archetypes. Please enter a known problem like the ones from the exam.
        </div>
      )}

      {result && (
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>{result.title}</h3>
            
            <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '1.1rem' }}>
               {result.z1Tex && <MathRenderer block math={result.z1Tex} />}
               {result.z2Tex && <MathRenderer block math={result.z2Tex} />}
               {result.wTex && <MathRenderer block math={result.wTex} />}
            </div>

            {result.sections.map((section, idx) => (
              <ExpandableStep 
                key={idx}
                title={section.title}
                points={section.points}
                mainMath={section.steps[section.steps.length - 1]?.math ? <MathRenderer block math={section.steps[section.steps.length - 1].math!} /> : undefined}
              >
                <div className="accordion-content-inner">
                  {renderSteps(section.steps)}
                </div>
              </ExpandableStep>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
