'use client';

import { useState } from 'react';
import MathRenderer from '@/components/MathRenderer';
import ExpandableStep from '@/components/ExpandableStep';
import { solveLagrange } from '@/lib/math/lagrange';

export default function LagrangeMultipliers() {
  const [mode, setMode] = useState<'ellipse' | 'distance' | 'general'>('ellipse');
  
  const [ellipseEq, setEllipseEq] = useState('1/2 x^2 + y^2 = 1');
  const [curveEq, setCurveEq] = useState('x^2/4');
  const [qPoint, setQPoint] = useState('2/5');
  const [genF, setGenF] = useState('4*x*y');
  const [genG, setGenG] = useState('x^2/2 + y^2 - 1');

  // Compute fInput and gInput based on mode
  let fInput = '';
  let gInput = '';

  if (mode === 'ellipse') {
    fInput = '4*x*y';
    if (ellipseEq.includes('=')) {
      const [left, right] = ellipseEq.split('=');
      gInput = `(${left}) - (${right})`;
    } else {
      gInput = ellipseEq;
    }
  } else if (mode === 'distance') {
    const qMatch = qPoint.match(/([-\d.]+)\s*[/|,]\s*([-\d.]+)/);
    let qX = 2; let qY = 5;
    if (qMatch) {
      qX = parseFloat(qMatch[1]);
      qY = parseFloat(qMatch[2]);
    }
    fInput = `(x - ${qX})^2 + (y - ${qY})^2`;
    gInput = `y - (${curveEq})`;
  } else {
    fInput = genF;
    gInput = genG;
  }

  const result = solveLagrange(fInput, gInput);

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
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Optimization Parameters</h2>

        <div className="flex-col gap-4">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <button 
              onClick={() => setMode('ellipse')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${mode === 'ellipse' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-400 hover:text-white'}`}
              style={{ background: mode === 'ellipse' ? 'var(--accent-color)' : 'transparent', color: mode === 'ellipse' ? '#fff' : 'var(--text-secondary)' }}
            >
              Rechteck in Ellipse
            </button>
            <button 
              onClick={() => setMode('distance')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${mode === 'distance' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-400 hover:text-white'}`}
              style={{ background: mode === 'distance' ? 'var(--accent-color)' : 'transparent', color: mode === 'distance' ? '#fff' : 'var(--text-secondary)' }}
            >
              Minimaler Abstand
            </button>
            <button 
              onClick={() => setMode('general')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${mode === 'general' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-400 hover:text-white'}`}
              style={{ background: mode === 'general' ? 'var(--accent-color)' : 'transparent', color: mode === 'general' ? '#fff' : 'var(--text-secondary)' }}
            >
              Allgemein (General)
            </button>
          </div>

          {mode === 'ellipse' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
              <div>
                <label className="input-label">Ellipsengleichung</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={ellipseEq} 
                  onChange={e => setEllipseEq(e.target.value)} 
                  placeholder="e.g. 1/2 x^2 + y^2 = 1"
                />
              </div>
            </div>
          )}

          {mode === 'distance' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="input-label">Kurvenfunktion y(x) =</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={curveEq} 
                  onChange={e => setCurveEq(e.target.value)} 
                  placeholder="e.g. x^2/4"
                />
              </div>
              <div>
                <label className="input-label">Punkt Q (x/y)</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={qPoint} 
                  onChange={e => setQPoint(e.target.value)} 
                  placeholder="e.g. 2/5"
                />
              </div>
            </div>
          )}

          {mode === 'general' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="input-label">Zielfunktion f(x, y)</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={genF} 
                  onChange={e => setGenF(e.target.value)} 
                  placeholder="e.g. 4*x*y"
                />
              </div>
              <div>
                <label className="input-label">Nebenbedingung g(x, y) = 0</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={genG} 
                  onChange={e => setGenG(e.target.value)} 
                  placeholder="e.g. x^2/2 + y^2 - 1"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {!result && (
        <div style={{ color: 'var(--error-color)', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          Exact symbolic solution requires specific archetypes. Please enter a known problem like the Ellipse Rectangle or Minimum Distance from a curve.
        </div>
      )}

      {result && (
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>{result.title}</h3>
            
            <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '1.1rem' }}>
               <MathRenderer block math={result.fTex} />
               <MathRenderer block math={result.gTex} />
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
