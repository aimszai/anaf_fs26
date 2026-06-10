'use client';

import { useState } from 'react';
import MathRenderer from '@/components/MathRenderer';
import ExpandableStep from '@/components/ExpandableStep';
import { solveODE } from '@/lib/math/ode';
import { solveODE1 } from '@/lib/math/ode1';

export default function DifferentialEquations() {
  const [equation, setEquation] = useState("y'(x) + 2xy(x) = 2x");
  const [y0, setY0] = useState("");
  const [v0, setV0] = useState("");

  const result1 = solveODE1(equation);
  const result2 = !result1 ? solveODE(equation, y0 || "1", v0 || "4") : null;

  const renderSteps = (steps: {text?: string, math?: string, points?: string}[]) => {
    return steps.map((step, i) => {
      let mathStr = step.math;
      if (mathStr && step.points && !step.text) {
        const pt = step.points.replace(/^\(|\)$/g, '');
        mathStr = `${mathStr} \\tag{${pt}}`;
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
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Equation Parameters</h2>

        <div className="flex-col gap-4">
          <div>
            <label className="input-label">Linear Differential Equation</label>
            <input 
              type="text" 
              className="input-field" 
              value={equation} 
              onChange={e => setEquation(e.target.value)} 
              placeholder="e.g. y'(x) + 2xy(x) = 2x or y''(x) + 4y'(x) + 8y(x) = 0"
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="input-label">Initial Value y(0)</label>
              <input 
                type="text" 
                className="input-field" 
                value={y0} 
                onChange={e => setY0(e.target.value)} 
                placeholder="e.g. 1"
                disabled={!!result1}
                style={{ opacity: result1 ? 0.5 : 1 }}
              />
            </div>
            <div>
              <label className="input-label">Initial Derivative y'(0)</label>
              <input 
                type="text" 
                className="input-field" 
                value={v0} 
                onChange={e => setV0(e.target.value)} 
                placeholder="e.g. 4"
                disabled={!!result1}
                style={{ opacity: result1 ? 0.5 : 1 }}
              />
            </div>
          </div>
        </div>
      </div>

      {!result1 && !result2 && (
        <div style={{ color: 'var(--error-color)', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          Invalid mathematical expression or format. Make sure it's a linear equation like <code>y'(x) + 2xy(x) = 2x</code> or <code>y''(x) + 4y'(x) + 8y(x) = 0</code>.
        </div>
      )}

      {result1 && (
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Analysis of 1st Order Differential Equation</h3>

            <ExpandableStep 
              title="a) Allgemeine Lösung der homogenen linearen Differentialgleichung" 
              points="(5 Punkte)"
              mainMath={<MathRenderer block math={result1.aSteps[result1.aSteps.length-1]?.math || ''} />}
            >
              <div className="accordion-content-inner">
                {renderSteps(result1.aSteps)}
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title="b) Lösung der inhomogenen Differentialgleichung (Variation der Konstanten)" 
              points="(5 Punkte)"
              mainMath={<MathRenderer block math={result1.bSteps[result1.bSteps.length-1]?.math || ''} />}
            >
              <div className="accordion-content-inner">
                {renderSteps(result1.bSteps)}
              </div>
            </ExpandableStep>
          </div>
        </div>
      )}

      {result2 && (
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Analysis of 2nd Order Differential Equation</h3>

            <ExpandableStep 
              title="a) Charakteristische Gleichung" 
              points="(4 Punkte)"
              mainMath={<MathRenderer block math={result2.aSteps[result2.aSteps.length-1]?.math || ''} />}
            >
              <div className="accordion-content-inner">
                {renderSteps(result2.aSteps)}
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title="b) Ableiten" 
              points="(4 Punkte)"
              mainMath={<MathRenderer block math={result2.bSteps[result2.bSteps.length-1]?.math || ''} />}
            >
              <div className="accordion-content-inner">
                {renderSteps(result2.bSteps)}
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title="c) Funktion & Ableitung (Spezielle Lösung)" 
              points="(5 Punkte)"
              mainMath={<MathRenderer block math={result2.cSteps[result2.cSteps.length-1]?.math || ''} />}
            >
              <div className="accordion-content-inner">
                {renderSteps(result2.cSteps)}
              </div>
            </ExpandableStep>

          </div>
        </div>
      )}
    </div>
  );
}
