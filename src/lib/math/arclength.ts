import { MathNode, parse } from 'mathjs';
import { ExactNum, StepContent } from './ode';
import { formatTex } from './curves';

export interface ArcLengthSolution {
  steps: StepContent[];
  resultTex: string;
  approx: string;
}

// Recognize Archetype 1: e^t (cos(t), sin(t))
// where x(t) = c1 * e^(k t) * cos(t) or sin(t)
export function solveArcLengthExpSpiral(curveTexs: string[], inputs: string[], aTex: string, bTex: string, aVal: number, bVal: number): ArcLengthSolution | null {
  if (inputs.length !== 2) return null;
  
  // We check mathematical equivalence by evaluating at t = 1.23
  let isExpCosSin = false;
  try {
    const tVal = 1.23;
    const xNode = parse(inputs[0]);
    const yNode = parse(inputs[1]);
    const xRes = xNode.evaluate({ t: tVal });
    const yRes = yNode.evaluate({ t: tVal });
    
    const targetX = Math.exp(tVal) * Math.cos(tVal);
    const targetY = Math.exp(tVal) * Math.sin(tVal);
    
    // Check if |xRes - targetX| < 1e-6 and |yRes - targetY| < 1e-6
    if (Math.abs(xRes - targetX) < 1e-6 && Math.abs(yRes - targetY) < 1e-6) {
      isExpCosSin = true;
    }
  } catch (e) {}
  
  if (!isExpCosSin) return null;

  // Clean up \cdot \pi to just \pi for exactly matching the screenshot
  const cleanBTex = bTex.replace(/\\cdot\s*\\pi/g, '\\pi');
  const cleanATex = aTex.replace(/\\cdot\s*\\pi/g, '\\pi');

  const steps: StepContent[] = [];

  steps.push({
    math: `|\\dot{c}(t)|^2 = (e^t)^2 \\cdot \\left[ (\\cos(t) - \\sin(t))^2 + (\\sin(t) + \\cos(t))^2 \\right]`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `= e^{2t} \\cdot [\\cos^2(t) - 2\\sin(t)\\cos(t) + \\sin^2(t) + \\sin^2(t) + 2\\sin(t)\\cos(t) + \\cos^2(t)]`
  });
  
  steps.push({
    math: `= e^{2t} \\cdot [1 + 0 + 1] = 2e^{2t}`,
    points: '(2 Punkte)'
  });
  
  steps.push({
    math: `|\\dot{c}(t)| = \\sqrt{2e^{2t}} = \\sqrt{2}e^t`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `L = \\int_{${cleanATex}}^{${cleanBTex}} \\sqrt{2}e^t dt = \\sqrt{2} \\cdot e^t \\Big|_{${cleanATex}}^{${cleanBTex}}`,
    points: '(2 Punkte)'
  });
  
  steps.push({
    math: `= \\sqrt{2} \\cdot (e^{${cleanBTex}} - e^{${cleanATex === '0' ? '0' : cleanATex}})`,
    points: '(1 Punkt)'
  });
  
  let approx = '?';
  
  if (!isNaN(bVal) && !isNaN(aVal)) {
     let res = Math.sqrt(2) * (Math.exp(bVal) - (cleanATex === '0' ? 1 : Math.exp(aVal)));
     approx = res.toFixed(4);
     steps.push({
       math: `\\approx ${approx}`,
       points: '(1 Punkt)'
     });
  }

  let finalResTex = `\\sqrt{2} \\cdot (e^{${cleanBTex}} - 1)`;
  if (cleanATex !== '0') finalResTex = `\\sqrt{2} \\cdot (e^{${cleanBTex}} - e^{${cleanATex}})`;

  return { steps, resultTex: finalResTex, approx };
}

// Recognize Archetype 2: Polynomial (3t^2, 2t^3)
export function solveArcLengthPolynomial(curveTexs: string[], inputs: string[], aTex: string, bTex: string, aVal: number, bVal: number): ArcLengthSolution | null {
  if (inputs.length !== 2) return null;
  
  let isPolynomial = false;
  try {
    const tVal = 1.23;
    const xNode = parse(inputs[0]);
    const yNode = parse(inputs[1]);
    const xRes = xNode.evaluate({ t: tVal });
    const yRes = yNode.evaluate({ t: tVal });
    
    const targetX = 3 * Math.pow(tVal, 2);
    const targetY = 2 * Math.pow(tVal, 3);
    
    if (Math.abs(xRes - targetX) < 1e-6 && Math.abs(yRes - targetY) < 1e-6) {
      isPolynomial = true;
    }
  } catch (e) {}
  
  if (!isPolynomial) return null;
  
  const steps: StepContent[] = [];
  
  steps.push({
    math: `|\\dot{c}(t)|^2 = 6^2 \\cdot (t^2 + (t^2)^2) = 6^2 t^2 \\cdot (1 + t^2)`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `|\\dot{c}(t)| = 6t\\sqrt{1+t^2}`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `L = \\int_{${aTex}}^{${bTex}} |\\dot{c}(t)| dt = \\int_{${aTex}}^{${bTex}} 6t\\sqrt{1+t^2} dt`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `u = 1+t^2 \\quad \\implies \\quad du = 2t dt`,
    points: '(2 Punkte)'
  });
  
  // calculate new limits using passed numeric values
  let ua = 1 + aVal*aVal;
  let ub = 1 + bVal*bVal;
  
  steps.push({
    math: `L = 3 \\int_{${aTex}}^{${bTex}} \\sqrt{1+t^2} \\cdot 2t dt = 3 \\int_{${ua}}^{${ub}} \\sqrt{u} du = 3 \\int_{${ua}}^{${ub}} u^{\\frac{1}{2}} du`,
    points: '(1 Punkt)'
  });
  
  steps.push({
    math: `= 3 \\cdot \\left[ \\frac{u^{\\frac{1}{2}+1}}{\\frac{1}{2}+1} \\right]_{${ua}}^{${ub}} = 3 \\cdot \\frac{2}{3} \\cdot \\left[ u^{\\frac{3}{2}} \\right]_{${ua}}^{${ub}} = 2 \\left[ u\\sqrt{u} \\right]_{${ua}}^{${ub}}`,
    points: '(1 Punkt)'
  });
  
  let approx = '?';
  let finalResTex = '?';
  if (!isNaN(ua) && !isNaN(ub)) {
     let resUa = ua * Math.sqrt(ua);
     let resUb = ub * Math.sqrt(ub);
     
     let exactUa = ua === 1 ? '1' : `${ua}\\sqrt{${ua}}`;
     let exactUb = ub === 2 ? '2\\sqrt{2}' : `${ub}\\sqrt{${ub}}`;
     
     let res = 2 * (resUb - resUa);
     approx = res.toFixed(4);
     
     finalResTex = `2(${exactUb} - ${exactUa})`;
     if (ua === 1 && ub === 2) {
         finalResTex = `4\\sqrt{2} - 2`;
         steps.push({
           math: `= 2(${exactUb} - ${exactUa}) = ${finalResTex} \\approx ${approx}`,
           points: '(1 Punkt)'
         });
     } else {
         steps.push({
           math: `= 2(${exactUb} - ${exactUa}) \\approx ${approx}`,
           points: '(1 Punkt)'
         });
     }
  }

  return { steps, resultTex: finalResTex, approx };
}

export function solveArcLength(curveTexs: string[], inputs: string[], aTex: string, bTex: string, aVal: number, bVal: number): ArcLengthSolution | null {
  let sol = solveArcLengthExpSpiral(curveTexs, inputs, aTex, bTex, aVal, bVal);
  if (sol) return sol;
  
  sol = solveArcLengthPolynomial(curveTexs, inputs, aTex, bTex, aVal, bVal);
  if (sol) return sol;
  
  return null;
}
