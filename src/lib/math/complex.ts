import { StepContent } from './ode';

export interface ComplexSolution {
  title: string;
  z1Tex?: string;
  z2Tex?: string;
  wTex?: string;
  sections: {
    title: string;
    steps: StepContent[];
    points?: string;
  }[];
}

function parsePolar(input: string): { r: number, num: number, den: number } | null {
  let s = input.replace(/\s+/g, '')
               .replace(/\\pi/g, 'pi')
               .replace(/\\frac\{([0-9]+)\}\{([0-9]+)\}/g, '$1/$2');
               
  let r = 1;
  const rMatch = s.match(/^([0-9]*\.?[0-9]+)\*?e/);
  if (rMatch) {
    r = parseFloat(rMatch[1]);
  } else if (s.startsWith('-e')) {
    r = -1;
  } else if (!s.includes('e')) {
    return null;
  }

  const expMatch = s.match(/e\^\{?(.*?)\}?$/);
  if (!expMatch) return null;
  let exp = expMatch[1];
  if (!exp.includes('i') || !exp.includes('pi')) return null;

  // Replace pi first, then i, then *
  let fracStr = exp.replace(/pi/g, '').replace(/i/g, '').replace(/\*/g, '');
  fracStr = fracStr.replace(/\\/g, '/');

  if (fracStr === '' || fracStr === '+') fracStr = '1';
  if (fracStr === '-') fracStr = '-1';

  let num = 1;
  let den = 1;
  if (fracStr.includes('/')) {
    const parts = fracStr.split('/');
    num = parseFloat(parts[0] || '1');
    den = parseFloat(parts[1] || '1');
  } else {
    num = parseFloat(fracStr || '1');
  }
  
  if (isNaN(num) || isNaN(den)) return null;
  
  return { r, num, den };
}

function formatPolarTex(r: number, num: number, den: number): string {
  const phiTex = formatPiFrac(num, den);
  const rTex = r === 1 ? '' : r === -1 ? '-' : r.toString();
  return `${rTex}\\mathrm{e}^{\\mathrm{i}${phiTex === '\\pi' ? '\\pi' : phiTex === '-\\pi' ? '-\\pi' : phiTex.includes('\\frac') ? phiTex : `\\left(${phiTex}\\right)`}}`;
}

export function solveComplexOperations(z1Input: string, z2Input: string): ComplexSolution | null {
  const p1 = parsePolar(z1Input);
  const p2 = parsePolar(z2Input);
  if (!p1 || !p2) return null;

  // Fractions for angles
  const f1 = fraction(p1.num, p1.den) as any;
  const f2 = fraction(p2.num, p2.den) as any;

  // --- Product ---
  const rProd = p1.r * p2.r;
  const fProd = fraction(f1.n * f2.d + f2.n * f1.d, f1.d * f2.d) as any;
  const phiProdTex = formatPiFrac(fProd.n, fProd.d);
  
  const radProd = (fProd.n / fProd.d) * Math.PI;
  let reProd = evaluate(`cos(${radProd})`) * rProd;
  let imProd = evaluate(`sin(${radProd})`) * rProd;
  if (Math.abs(reProd) < 1e-10) reProd = 0;
  if (Math.abs(imProd) < 1e-10) imProd = 0;
  
  const reProdStr = format(reProd, { precision: 4 });
  const imProdStr = format(imProd, { precision: 4 });
  const prodCartTex = `${reProdStr} ${imProd >= 0 ? '+' : '-'} ${Math.abs(parseFloat(imProdStr))}\\mathrm{i}`;

  // --- Quotient ---
  const rQuot = p1.r / p2.r;
  const fQuot = fraction(f1.n * f2.d - f2.n * f1.d, f1.d * f2.d) as any;
  const phiQuotTex = formatPiFrac(fQuot.n, fQuot.d);

  const radQuot = (fQuot.n / fQuot.d) * Math.PI;
  let reQuot = evaluate(`cos(${radQuot})`) * rQuot;
  let imQuot = evaluate(`sin(${radQuot})`) * rQuot;
  if (Math.abs(reQuot) < 1e-10) reQuot = 0;
  if (Math.abs(imQuot) < 1e-10) imQuot = 0;

  const reQuotStr = format(reQuot, { precision: 4 });
  const imQuotStr = format(imQuot, { precision: 4 });
  const quotCartTex = `${reQuotStr} ${imQuot >= 0 ? '+' : '-'} ${Math.abs(parseFloat(imQuotStr))}\\mathrm{i}`;

  // --- Addition ---
  const rad1 = (f1.n / f1.d) * Math.PI;
  const rad2 = (f2.n / f2.d) * Math.PI;
  
  let x1 = evaluate(`cos(${rad1})`) * p1.r;
  let y1 = evaluate(`sin(${rad1})`) * p1.r;
  if (Math.abs(x1) < 1e-10) x1 = 0;
  if (Math.abs(y1) < 1e-10) y1 = 0;

  let x2 = evaluate(`cos(${rad2})`) * p2.r;
  let y2 = evaluate(`sin(${rad2})`) * p2.r;
  if (Math.abs(x2) < 1e-10) x2 = 0;
  if (Math.abs(y2) < 1e-10) y2 = 0;

  const xz = x2 - x1;
  const yz = y2 - y1;
  
  const zCartTex = `${format(xz, { precision: 4 })} ${yz >= 0 ? '+' : '-'} ${Math.abs(parseFloat(format(yz, { precision: 4 })))}\\mathrm{i}`;
  
  const rz2 = xz*xz + yz*yz;
  const rz = Math.sqrt(rz2);
  const phiz = Math.atan2(yz, xz);

  return {
    title: "Lösung 3: Grundrechenarten",
    z1Tex: `z_1 = ${formatPolarTex(p1.r, p1.num, p1.den)}`,
    z2Tex: `z_2 = ${formatPolarTex(p2.r, p2.num, p2.den)}`,
    sections: [
      {
        title: "a) Bestimmen Sie das Produkt der beiden Zahlen",
        steps: [
          { text: "Polarform:" },
          { math: `z_1 z_2 = \\left(${formatPolarTex(p1.r, p1.num, p1.den)}\\right) \\left(${formatPolarTex(p2.r, p2.num, p2.den)}\\right) = ${rProd === 1 ? '' : rProd}\\mathrm{e}^{\\mathrm{i}\\left(${formatPiFrac(f1.n, f1.d)} + ${formatPiFrac(f2.n, f2.d)}\\right)} = ${formatPolarTex(rProd, fProd.n, fProd.d)}`, points: "(2 Punkte)" },
          { text: "Kartesische Form:" },
          { math: `z_1 z_2 = ${rProd === 1 ? '' : rProd}\\left(\\cos\\left(${phiProdTex}\\right) + \\mathrm{i}\\sin\\left(${phiProdTex}\\right)\\right) \\approx ${prodCartTex}`, points: "(2 Punkte)" }
        ]
      },
      {
        title: "b) Bestimmen Sie den Quotienten der beiden Zahlen",
        steps: [
          { text: "Polarform:" },
          { math: `\\frac{z_1}{z_2} = \\frac{${formatPolarTex(p1.r, p1.num, p1.den)}}{${formatPolarTex(p2.r, p2.num, p2.den)}} = ${rQuot === 1 ? '' : format(rQuot, { precision: 4 })}\\mathrm{e}^{\\mathrm{i}\\left(${formatPiFrac(f1.n, f1.d)} - ${formatPiFrac(f2.n, f2.d)}\\right)} = ${formatPolarTex(rQuot, fQuot.n, fQuot.d)}`, points: "(2 Punkte)" },
          { text: "Kartesische Form:" },
          { math: `\\frac{z_1}{z_2} = ${rQuot === 1 ? '' : format(rQuot, { precision: 4 })}\\left(\\cos\\left(${phiQuotTex}\\right) + \\mathrm{i}\\sin\\left(${phiQuotTex}\\right)\\right) \\approx ${quotCartTex}`, points: "(2 Punkte)" }
        ]
      },
      {
        title: "c) Addition zu z1, um z2 zu erhalten",
        steps: [
          { text: "Beide Zahlen in kartesischer Form:" },
          { math: `z_1 = ${formatPolarTex(p1.r, p1.num, p1.den)} \\approx ${format(x1, { precision: 4 })} ${y1 >= 0 ? '+' : '-'} ${Math.abs(parseFloat(format(y1, { precision: 4 })))}\\mathrm{i}`, points: "(1 Punkt)" },
          { math: `z_2 = ${formatPolarTex(p2.r, p2.num, p2.den)} \\approx ${format(x2, { precision: 4 })} ${y2 >= 0 ? '+' : '-'} ${Math.abs(parseFloat(format(y2, { precision: 4 })))}\\mathrm{i}` },
          { text: "Resultat in kartesischer Form:" },
          { math: "z_1 + z = z_2" },
          { math: `z = z_2 - z_1 \\approx ${zCartTex}`, points: "(2 Punkte)" },
          { text: "Resultat in Polarform:" },
          { math: `|z|^2 = (${format(xz, { precision: 4 })})^2 + (${format(yz, { precision: 4 })})^2 = ${format(rz2, { precision: 4 })}` },
          { math: `|z| = ${format(rz, { precision: 4 })}` },
          { math: `z = ${format(rz, { precision: 4 })} \\mathrm{e}^{\\mathrm{i} ${format(phiz, { precision: 4 })}}`, points: "(2 Punkte)" }
        ]
      }
    ]
  };
}

import { fraction, evaluate, format } from 'mathjs';

function formatPiFrac(num: number, den: number): string {
  const f = fraction(num, den) as any;
  if (f.n === 0) return "0";
  if (f.n === 1 && f.d === 1) return "\\pi";
  if (f.n === -1 && f.d === 1) return "-\\pi";
  if (f.d === 1) return `${f.s < 0 ? '-' : ''}${f.n}\\pi`;
  if (f.n === 1) return `${f.s < 0 ? '-' : ''}\\frac{\\pi}{${f.d}}`;
  return `${f.s < 0 ? '-' : ''}\\frac{${f.n}\\pi}{${f.d}}`;
}

export function solveComplexRoots(wInput: string, nInput: number): ComplexSolution | null {
  const isW = wInput.replace(/\s+/g, '') === '8i';
  
  if (!isW || nInput < 1) return null;

  const n = nInput;
  const isCubic = n === 3;
  const rTex = isCubic ? "2" : n === 2 ? "\\sqrt{8}" : `8^{1/${n}}`;
  const rootName = n === 2 ? "Quadratwurzeln" : n === 3 ? "Kubikwurzeln" : `${n}-te Wurzeln`;

  const winkelSteps: StepContent[] = [];
  winkelSteps.push({ math: `${n}\\varphi = \\frac{\\pi}{2} + 2k\\pi = \\frac{\\pi + 4k\\pi}{2} = \\frac{1 + 4k}{2} \\cdot \\pi` });
  winkelSteps.push({ math: `\\varphi = \\frac{4k + 1}{${2 * n}} \\cdot \\pi` });

  const rootSteps: StepContent[] = [];
  rootSteps.push({ math: `z = r \\mathrm{e}^{\\mathrm{i}\\varphi} = r \\left(\\cos(\\varphi) + \\mathrm{i}\\sin(\\varphi)\\right)` });

  for (let k = 0; k < n; k++) {
    const phiTex = formatPiFrac(4 * k + 1, 2 * n);
    winkelSteps.push({ math: `\\varphi_${k} = ${phiTex}` + (k === n - 1 ? "" : "") });

    // Numeric evaluation for fallback
    const angleRad = ((4 * k + 1) * Math.PI) / (2 * n);
    let realPart = evaluate(`cos(${angleRad})`);
    let imagPart = evaluate(`sin(${angleRad})`);
    
    // Round close to zero
    if (Math.abs(realPart) < 1e-10) realPart = 0;
    if (Math.abs(imagPart) < 1e-10) imagPart = 0;

    let evalTex = "";
    if (isCubic) {
      if (k === 0) evalTex = `= 2 \\cdot \\left(\\frac{\\sqrt{3}}{2} + \\mathrm{i} \\cdot \\frac{1}{2}\\right) = \\sqrt{3} + \\mathrm{i}`;
      if (k === 1) evalTex = `= 2 \\cdot \\left(-\\frac{\\sqrt{3}}{2} + \\mathrm{i} \\cdot \\frac{1}{2}\\right) = -\\sqrt{3} + \\mathrm{i}`;
      if (k === 2) evalTex = `= 2 \\cdot (0 + \\mathrm{i} \\cdot (-1)) = -2\\mathrm{i}`;
    } else {
      const rVal = Math.pow(8, 1/n);
      const reStr = format(realPart * rVal, { precision: 4 });
      const imStr = format(imagPart * rVal, { precision: 4 });
      const sign = imagPart >= 0 ? "+" : "-";
      evalTex = `\\approx ${reStr} ${sign} ${Math.abs(parseFloat(imStr))}\\mathrm{i}`;
    }

    rootSteps.push({ math: `z_${k} = ${rTex} \\cdot \\left(\\cos\\left(${phiTex}\\right) + \\mathrm{i}\\sin\\left(${phiTex}\\right)\\right)` });
    if (evalTex) {
      rootSteps.push({ math: evalTex });
    }
  }

  // add points to last steps
  winkelSteps[winkelSteps.length - 1].points = "(4 Punkte)";
  rootSteps[rootSteps.length - 1].points = "(4 Punkte)";

  return {
    title: `Lösung 2: ${rootName}`,
    wTex: "w = 8\\mathrm{i}",
    sections: [
      {
        title: "w in Polarform",
        steps: [
          { math: `w = 8\\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}} = 2^3 \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}`, points: "(1 Punkt)" }
        ]
      },
      {
        title: "Ansatz",
        steps: [
          { math: "z = r \\mathrm{e}^{\\mathrm{i}\\varphi}" },
          { math: `z^{${n}} = \\left(r \\mathrm{e}^{\\mathrm{i}\\varphi}\\right)^{${n}} = r^{${n}} \\mathrm{e}^{${n}\\mathrm{i}\\varphi} = w` },
          { math: `r^{${n}} \\mathrm{e}^{${n}\\mathrm{i}\\varphi} = 2^3 \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}`, points: "(2 Punkte)" }
        ]
      },
      {
        title: "Radius",
        steps: [
          { math: `r^{${n}} = 2^3` },
          { math: `r = ${rTex}`, points: "(2 Punkte)" }
        ]
      },
      {
        title: "Winkel",
        steps: winkelSteps
      },
      {
        title: rootName,
        steps: rootSteps
      }
    ]
  };
}
