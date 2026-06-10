'use client';

import { useState } from 'react';
import MathRenderer from '@/components/MathRenderer';
import ExpandableStep from '@/components/ExpandableStep';
import { parseCurve, computeDerivative, evaluateAt, magnitudeSquared, formatTex } from '@/lib/math/curves';
import { solveArcLength } from '@/lib/math/arclength';
import { parse } from 'mathjs';
import CurveVisualizer from '@/components/CurveVisualizer';

export default function ParametricCurves() {
  const [is3D, setIs3D] = useState(false);
  const [inputs, setInputs] = useState(['e^t * cos(t)', 'e^t * sin(t)', 't']);
  const [tValue, setTValue] = useState('pi/2');
  const [tMin, setTMin] = useState('0');
  const [tMax, setTMax] = useState('2*pi');

  let tValueTex = tValue;
  try {
    tValueTex = formatTex(parse(tValue));
  } catch(e) {}
  
  let tMinTex = tMin;
  let tMaxTex = tMax;
  let tMinNum = 0;
  let tMaxNum = 10;
  try {
    tMinTex = formatTex(parse(tMin));
    tMaxTex = formatTex(parse(tMax));
    
    // Evaluate for visualizer bounds
    const evalMin = tMin === '2*pi' || tMin === '2pi' ? 2*Math.PI : (tMin === 'pi' ? Math.PI : parseFloat(tMin));
    const evalMax = tMax === '2*pi' || tMax === '2pi' ? 2*Math.PI : (tMax === 'pi' ? Math.PI : parseFloat(tMax));
    if (!isNaN(evalMin)) tMinNum = evalMin;
    if (!isNaN(evalMax)) tMaxNum = evalMax;
  } catch(e) {}

  const activeInputs = is3D ? inputs : inputs.slice(0, 2);
  const curve = parseCurve(activeInputs);
  
  let velocity, acceleration, magVel, magAcc;
  let velAtT, accAtT, posAtT;
  let arcLengthSol = null;
  let analysisError = false;

  if (curve.valid && curve.nodes) {
    try {
      velocity = computeDerivative(curve.nodes, 't');
      acceleration = computeDerivative(velocity.nodes, 't');
      
      posAtT = evaluateAt(curve.nodes, tValue);
      velAtT = evaluateAt(velocity.nodes, tValue);
      accAtT = evaluateAt(acceleration.nodes, tValue);

      magVel = magnitudeSquared(velocity.nodes);
      magAcc = magnitudeSquared(acceleration.nodes);
      
      arcLengthSol = solveArcLength(curve.texs, activeInputs, tMinTex, tMaxTex, tMinNum, tMaxNum);
    } catch (e) {
      analysisError = true;
    }
  }

  const renderVector = (texs: string[]) => {
    return `\\begin{pmatrix} ${texs.join(' \\\\ ')} \\end{pmatrix}`;
  };

  const updateInput = (index: number, val: string) => {
    const newInputs = [...inputs];
    newInputs[index] = val;
    setInputs(newInputs);
  };

  return (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Curve Parameters</h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.9rem', color: !is3D ? 'var(--accent-color)' : 'var(--text-secondary)' }}>2D</span>
            <button 
              onClick={() => setIs3D(!is3D)}
              style={{
                background: is3D ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
                border: 'none',
                width: '40px',
                height: '20px',
                borderRadius: '10px',
                position: 'relative',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '2px',
                left: is3D ? '22px' : '2px',
                width: '16px',
                height: '16px',
                background: 'white',
                borderRadius: '50%',
                transition: 'all 0.3s'
              }} />
            </button>
            <span style={{ fontSize: '0.9rem', color: is3D ? 'var(--accent-color)' : 'var(--text-secondary)' }}>3D</span>
          </div>
        </div>

        <div className="flex-col gap-4">
          <div style={{ display: 'grid', gridTemplateColumns: is3D ? '1fr 1fr 1fr' : '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="input-label">x(t)</label>
              <input 
                type="text" 
                className="input-field" 
                value={inputs[0]} 
                onChange={e => updateInput(0, e.target.value)} 
                placeholder="e.g. e^t * cos(t)"
              />
            </div>
            <div>
              <label className="input-label">y(t)</label>
              <input 
                type="text" 
                className="input-field" 
                value={inputs[1]} 
                onChange={e => updateInput(1, e.target.value)} 
                placeholder="e.g. e^t * sin(t)"
              />
            </div>
            {is3D && (
              <div>
                <label className="input-label">z(t)</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={inputs[2]} 
                  onChange={e => updateInput(2, e.target.value)} 
                  placeholder="e.g. t"
                />
              </div>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label className="input-label">Evaluation Point (t)</label>
              <input 
                type="text" 
                className="input-field" 
                value={tValue} 
                onChange={e => setTValue(e.target.value)} 
                placeholder="e.g. pi/2 or 0"
              />
            </div>
            <div>
              <label className="input-label">Interval Start (t_min)</label>
              <input 
                type="text" 
                className="input-field" 
                value={tMin} 
                onChange={e => setTMin(e.target.value)} 
                placeholder="e.g. 0"
              />
            </div>
            <div>
              <label className="input-label">Interval End (t_max)</label>
              <input 
                type="text" 
                className="input-field" 
                value={tMax} 
                onChange={e => setTMax(e.target.value)} 
                placeholder="e.g. 2*pi"
              />
            </div>
          </div>
        </div>
      </div>

      {!curve.valid && (
        <div style={{ color: 'var(--error-color)', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          Invalid mathematical expression. Please check your inputs.
        </div>
      )}

      {curve.valid && analysisError && (
        <div style={{ color: 'var(--error-color)', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          The math engine encountered an error evaluating this expression (e.g. attempting to differentiate an unsupported function). Please adjust your inputs.
        </div>
      )}

      {curve.valid && !analysisError && velocity && acceleration && posAtT && velAtT && accAtT && (
        <div className="flex-col gap-6">
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <CurveVisualizer nodes={curve.nodes!} is3D={is3D} tMin={tMinNum} tMax={tMaxNum} />
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Analysis of Curve</h3>
            <div style={{ marginBottom: '24px', textAlign: 'center', fontSize: '1.2rem' }}>
              <MathRenderer block math={`c(t) = ${renderVector(curve.texs)}`} />
            </div>

            <ExpandableStep 
              title="a) Velocity Vector (First Derivative)" 
              points="(2 Punkte)"
              mainMath={<MathRenderer block math={`\\dot{c}(t) = ${renderVector(velocity.texs)}`} />}
            >
              <div className="accordion-content-inner">
                <p style={{ marginBottom: '8px' }}>To find the velocity vector, we take the derivative of each component with respect to $t$:</p>
                <MathRenderer block math={`\\dot{x}(t) = \\frac{d}{dt}[${curve.texs[0]}] = ${velocity.texs[0]}`} />
                <MathRenderer block math={`\\dot{y}(t) = \\frac{d}{dt}[${curve.texs[1]}] = ${velocity.texs[1]}`} />
                {is3D && <MathRenderer block math={`\\dot{z}(t) = \\frac{d}{dt}[${curve.texs[2]}] = ${velocity.texs[2]}`} />}
                <p style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  The symbolic differentiation automatically applies the product, quotient, and chain rules as needed.
                </p>
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title="b) Acceleration Vector (Second Derivative)" 
              points="(4 Punkte)"
              mainMath={<MathRenderer block math={`\\ddot{c}(t) = ${renderVector(acceleration.texs)}`} />}
            >
              <div className="accordion-content-inner">
                <p style={{ marginBottom: '8px' }}>The acceleration vector is the derivative of the velocity vector:</p>
                <MathRenderer block math={`\\ddot{x}(t) = \\frac{d}{dt}[${velocity.texs[0]}] = ${acceleration.texs[0]}`} />
                <MathRenderer block math={`\\ddot{y}(t) = \\frac{d}{dt}[${velocity.texs[1]}] = ${acceleration.texs[1]}`} />
                {is3D && <MathRenderer block math={`\\ddot{z}(t) = \\frac{d}{dt}[${velocity.texs[2]}] = ${acceleration.texs[2]}`} />}
                <p style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Notice how the expressions can be combined or simplified.
                </p>
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title={`c) Evaluation at t = ${tValueTex}`} 
              points="(6 Punkte)"
              mainMath={
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <MathRenderer block math={`c(${tValueTex}) = ${renderVector(posAtT.substitutedTexs)} = ${posAtT.factoredTex}`} />
                  <MathRenderer block math={`\\dot{c}(${tValueTex}) = ${renderVector(velAtT.substitutedTexs)} = ${velAtT.factoredTex}`} />
                  <MathRenderer block math={`\\ddot{c}(${tValueTex}) = ${renderVector(accAtT.substitutedTexs)} = ${accAtT.factoredTex}`} />
                </div>
              }
            >
              <div className="accordion-content-inner">
                <p style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Substitute <MathRenderer math={`t = ${tValueTex}`} /> into the equations:
                </p>
                <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  <li>{`For position, calculate $x(${tValueTex})$ and $y(${tValueTex})$.`}</li>
                  <li>{`For velocity, calculate $\\dot{x}(${tValueTex})$ and $\\dot{y}(${tValueTex})$.`}</li>
                  <li>{`For acceleration, calculate $\\ddot{x}(${tValueTex})$ and $\\ddot{y}(${tValueTex})$.`}</li>
                </ul>
                <p style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  The engine automatically simplifies trigonometric terms and factors out scalar constants.
                </p>
              </div>
            </ExpandableStep>

            <ExpandableStep 
              title={`d) Bogenlänge in Intervall [${tMinTex}, ${tMaxTex}]`} 
              points="(8-10 Punkte)"
              mainMath={
                arcLengthSol ? (
                  <MathRenderer block math={`L = ${arcLengthSol.resultTex} \\approx ${arcLengthSol.approx}`} />
                ) : (
                  <div style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                    Standard numeric approximation unavailable for generalized generic curve types.
                  </div>
                )
              }
            >
              <div className="accordion-content-inner">
                {arcLengthSol ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {arcLengthSol.steps.map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         {s.text && <p style={{ color: 'var(--text-secondary)' }}>{s.text}</p>}
                         {s.math && <MathRenderer block math={s.math} />}
                         {s.points && <span className="points-label">{s.points}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Exact symbolic integration requires specific curve structures. Please enter polynomial or exponential spiral archetypes for full step-by-step breakdown.
                  </p>
                )}
              </div>
            </ExpandableStep>

          </div>
        </div>
      )}
    </div>
  );
}
