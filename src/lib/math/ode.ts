export interface StepContent {
  text?: string;
  math?: string;
  points?: string;
}

export interface ODESolution {
  aSteps: StepContent[];
  bSteps: StepContent[];
  cSteps: StepContent[];
}

export function parseCoefficients(input: string) {
  let s = input.replace(/\s+/g, '').replace(/\(x\)/g, '').replace(/=0/g, '');
  
  const extractCoeff = (term: string) => {
    if (term === '' || term === '+') return 1;
    if (term === '-') return -1;
    return parseFloat(term);
  };

  const aMatch = s.match(/([+-]?[\d\.]*)y''/);
  const bMatch = s.match(/([+-]?[\d\.]*)y'(?!')/);
  const cMatch = s.match(/([+-]?[\d\.]*)y(?!')/);

  const a = aMatch ? extractCoeff(aMatch[1]) : 0;
  const b = bMatch ? extractCoeff(bMatch[1]) : 0;
  const c = cMatch ? extractCoeff(cMatch[1]) : 0;

  return { a, b, c, valid: a !== 0 };
}

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { let t = b; b = a % b; a = t; }
  return a;
}

export class ExactNum {
  A: number; B: number; R: number; C: number;
  constructor(A: number, B: number, R: number, C: number) {
    this.A = A; this.B = B; this.R = R; this.C = C;
    this.simplify();
  }
  static fromInt(n: number) { return new ExactNum(n, 0, 1, 1); }
  simplify() {
    if (this.R === 0 || this.R === 1) {
      this.A += this.B * Math.sqrt(this.R);
      this.B = 0; this.R = 1;
    } else {
      let r = this.R; let b = this.B;
      for (let i = 2; i * i <= r; i++) {
        while (r % (i * i) === 0) { b *= i; r /= (i * i); }
      }
      this.R = r; this.B = b;
      if (this.R === 1) { this.A += this.B; this.B = 0; }
    }
    if (this.B === 0) this.R = 1;
    let g = gcd(gcd(this.A, this.B), this.C);
    if (g !== 0) { this.A /= g; this.B /= g; this.C /= g; }
    if (this.C < 0) { this.A = -this.A; this.B = -this.B; this.C = -this.C; }
  }
  add(o: ExactNum): ExactNum {
    let R = this.R !== 1 ? this.R : o.R;
    return new ExactNum(this.A * o.C + o.A * this.C, this.B * o.C + o.B * this.C, R, this.C * o.C);
  }
  sub(o: ExactNum): ExactNum {
    return this.add(new ExactNum(-o.A, -o.B, o.R, o.C));
  }
  mul(o: ExactNum): ExactNum {
    let R = this.R !== 1 ? this.R : o.R;
    return new ExactNum(this.A*o.A + this.B*o.B*R, this.A*o.B + this.B*o.A, R, this.C*o.C);
  }
  div(o: ExactNum): ExactNum {
    let R = this.R !== 1 ? this.R : o.R;
    let TA = this.A * o.C; let TB = this.B * o.C;
    let BA = this.C * o.A; let BB = this.C * o.B;
    let denom = BA*BA - BB*BB*R;
    let numA = TA*BA - TB*BB*R;
    let numB = TB*BA - TA*BB;
    return new ExactNum(numA, numB, R, denom);
  }
  isZero() { return this.A === 0 && this.B === 0; }
  isOne() { return this.A === 1 && this.B === 0 && this.C === 1; }
  isNegativeOne() { return this.A === -1 && this.B === 0 && this.C === 1; }
  toNumber() { return (this.A + this.B * Math.sqrt(this.R)) / this.C; }
  
  toTex(isCoef: boolean = false): string {
    if (this.isZero()) return '0';
    let numStr = '';
    if (this.A !== 0 && this.B !== 0) {
       let absB = Math.abs(this.B);
       let bStr = absB === 1 ? `\\sqrt{${this.R}}` : `${absB}\\sqrt{${this.R}}`;
       numStr = `${this.A} ${this.B > 0 ? '+' : '-'} ${bStr}`;
    } else if (this.A !== 0) {
       numStr = `${this.A}`;
    } else {
       if (this.B === 1) numStr = `\\sqrt{${this.R}}`;
       else if (this.B === -1) numStr = `-\\sqrt{${this.R}}`;
       else numStr = `${this.B}\\sqrt{${this.R}}`;
    }
    
    if (this.C === 1) {
      if (isCoef && this.A !== 0 && this.B !== 0) return `(${numStr})`;
      return numStr;
    }
    
    if (this.B === 0) {
      if (this.A < 0) return `-\\frac{${-this.A}}{${this.C}}`;
      return `\\frac{${this.A}}{${this.C}}`;
    }

    if (this.A === 0 && this.B !== 0) {
       let g = gcd(this.B, this.C);
       let topB = this.B / g; let botC = this.C / g;
       let topStr = Math.abs(topB) === 1 ? `\\sqrt{${this.R}}` : `${Math.abs(topB)}\\sqrt{${this.R}}`;
       let frac = botC === 1 ? topStr : `\\frac{${topStr}}{${botC}}`;
       return topB < 0 ? `-${frac}` : frac;
    }
    return `\\frac{${numStr}}{${this.C}}`;
  }

  toTexTerm(variable: string, isFirst: boolean = false): string {
    if (this.isZero()) return '';
    const v = this.toNumber();
    const sign = v < 0 ? '-' : (isFirst ? '' : '+');
    const abs = this.mul(new ExactNum(v < 0 ? -1 : 1, 0, 1, 1));
    let tex = abs.toTex(true);
    if (tex === '1' && variable !== '') tex = '';
    let pad = isFirst && sign === '-' ? '-' : (sign ? `${sign} ` : '');
    return `${pad}${tex}${variable}`;
  }
}

export function solveODE(input: string, y0Str: string, v0Str: string): ODESolution | null {
  const { a, b, c, valid } = parseCoefficients(input);
  if (!valid) return null;
  const y0 = parseFloat(y0Str);
  const v0 = parseFloat(v0Str);
  if (isNaN(y0) || isNaN(v0)) return null;

  const p = new ExactNum(b, 0, 1, a);
  const q = new ExactNum(c, 0, 1, a);

  const aSteps: StepContent[] = [];
  const bSteps: StepContent[] = [];
  const cSteps: StepContent[] = [];

  aSteps.push({ text: 'Charakteristische Gleichung:', points: '(1 Punkt)' });
  let charEq = `z^2`;
  if (!p.isZero()) charEq += ` ${p.toTexTerm('z', false)}`;
  if (!q.isZero()) charEq += ` ${q.toTexTerm('', false)}`;
  charEq += ` = 0`;
  aSteps.push({ math: charEq });

  aSteps.push({ text: 'Lösung der charakteristischen Gleichung:', points: '(2 Punkte)' });
  const p2 = p.mul(new ExactNum(1, 0, 1, 2));
  const p2_sq = p2.mul(p2);
  const dInner = p2_sq.sub(q);

  const minusP2 = new ExactNum(-p2.A, -p2.B, p2.R, p2.C);
  
  const needsParens = p2.toNumber() < 0 || p2.C !== 1;
  const p2Fmt = needsParens ? `\\left(${p2.toTex()}\\right)` : p2.toTex();
  const qFmt = q.toNumber() < 0 ? `\\left(${q.toTex()}\\right)` : q.toTex();

  let rootsTex = `z_{1/2} = ${minusP2.toTex()} \\pm \\sqrt{${p2Fmt}^2 - ${qFmt}}`;
  rootsTex += ` = ${minusP2.toTex()} \\pm \\sqrt{${dInner.toTex()}}`;

  if (dInner.toNumber() > 0) {
    let D_num = dInner.A * dInner.C;
    let D_den = dInner.C;
    let sqrtD = new ExactNum(0, 1, D_num, D_den);

    rootsTex += ` = ${minusP2.toTex()} \\pm ${sqrtD.toTex()}`;
    aSteps.push({ math: rootsTex });

    let z1 = minusP2.add(sqrtD);
    let z2 = minusP2.sub(sqrtD);
    aSteps.push({ math: `z_1 = ${minusP2.toTex()} + ${sqrtD.toTex()} = ${z1.toTex()}` });
    aSteps.push({ math: `z_2 = ${minusP2.toTex()} - ${sqrtD.toTex()} = ${z2.toTex()}` });

    aSteps.push({ text: 'Allgemeine Lösung:', points: '(2 Punkte)' });
    let genSol = `y(x) = C_1 e^{${z1.toTex()}x} + C_2 e^{${z2.toTex()}x}`;
    aSteps.push({ math: genSol });

    bSteps.push({ text: 'Ableiten:', points: '(1 Punkt)' });
    let deriv = `y'(x) = ${z1.toTexTerm('C_1', true)} e^{${z1.toTex()}x} ${z2.toTexTerm('C_2', false)} e^{${z2.toTex()}x}`;
    bSteps.push({ math: deriv });

    cSteps.push({ text: 'Funktion:', points: '(2 Punkte)' });
    cSteps.push({ math: `${y0} = y(0) = C_1 e^{${z1.toTex()}\\cdot 0} + C_2 e^{${z2.toTex()}\\cdot 0} = C_1 + C_2` });

    cSteps.push({ text: 'Ableitung:', points: '(2 Punkte)' });
    cSteps.push({ math: `${v0} = y'(0) = ${z1.toTexTerm('C_1', true)} e^{${z1.toTex()}\\cdot 0} ${z2.toTexTerm('C_2', false)} e^{${z2.toTex()}\\cdot 0} = ${z1.toTexTerm('C_1', true)} ${z2.toTexTerm('C_2', false)}` });

    cSteps.push({ text: 'Gleichungssystem:' });
    cSteps.push({ math: `C_1 + C_2 = ${y0}` });

    let y0_ex = ExactNum.fromInt(y0);
    let v0_ex = ExactNum.fromInt(v0);

    let z2_minus_z1 = z2.sub(z1);
    let C2 = v0_ex.sub(z1.mul(y0_ex)).div(z2_minus_z1);
    let C1 = y0_ex.sub(C2);

    let z2_z1 = z2.div(z1);
    let v0_z1 = v0_ex.div(z1);
    if (!z1.isOne() && !z1.isNegativeOne() && !z1.isZero()) {
      cSteps.push({ math: `C_1 ${z2_z1.toTexTerm('C_2', false)} = ${v0_z1.toTex()}` });
    } else {
      cSteps.push({ math: `${z1.toTexTerm('C_1', true)} ${z2.toTexTerm('C_2', false)} = ${v0}` });
    }

    cSteps.push({ math: `C_2 = ${C2.toTex()}` });
    cSteps.push({ math: `C_1 = ${y0} - C_2 = ${y0} - (${C2.toTex()}) = ${C1.toTex()}` });

    cSteps.push({ text: 'Spezielle Lösung:', points: '(1 Punkt)' });
    let specTerms = [];
    if (!C1.isZero()) specTerms.push(C1.toTexTerm(`e^{${z1.toTex()}x}`, true));
    if (!C2.isZero()) specTerms.push(C2.toTexTerm(`e^{${z2.toTex()}x}`, specTerms.length === 0));
    cSteps.push({ math: `y(x) = ${specTerms.join(' ')}` });

  } else if (dInner.toNumber() < 0) {
    let D_num = -dInner.A * dInner.C;
    let D_den = dInner.C;
    let beta = new ExactNum(0, 1, D_num, D_den);
    let alpha = minusP2;

    rootsTex += ` = ${alpha.toTex()} \\pm ${beta.toTex()}\\mathrm{i}`;
    aSteps.push({ math: rootsTex });

    aSteps.push({ text: 'Allgemeine Lösung:', points: '(2 Punkte)' });
    let genSol = `y(x) = e^{${alpha.toTex()}x} [C_1 \\cos(${beta.toTex()}x) + C_2 \\sin(${beta.toTex()}x)]`;
    aSteps.push({ math: genSol });

    bSteps.push({ text: 'Ableiten:', points: '(1 Punkt)' });
    bSteps.push({ math: `y'(x) = ${alpha.toTex()} e^{${alpha.toTex()}x} [C_1 \\cos(${beta.toTex()}x) + C_2 \\sin(${beta.toTex()}x)]` });
    bSteps.push({ math: `\\quad + e^{${alpha.toTex()}x} [${ExactNum.fromInt(-1).mul(beta).toTexTerm('C_1', true)} \\sin(${beta.toTex()}x) ${beta.toTexTerm('C_2', false)} \\cos(${beta.toTex()}x)]` });

    bSteps.push({ text: 'Zusammenfassen:', points: '(2 Punkte)' });
    
    let s1 = ExactNum.fromInt(-1).mul(beta).div(alpha);
    let s2 = beta.div(alpha);

    const term1 = `${ExactNum.fromInt(1).toTexTerm('C_1', true)} ${s2.toTexTerm('C_2', false)}`;
    const term2 = `${s1.toTexTerm('C_1', true)} ${ExactNum.fromInt(1).toTexTerm('C_2', false)}`;

    bSteps.push({ math: `y'(x) = ${alpha.toTex()} e^{${alpha.toTex()}x} [C_1 \\cos(${beta.toTex()}x) + C_2 \\sin(${beta.toTex()}x)` });
    bSteps.push({ math: `\\quad ${s1.toTexTerm('C_1', false)} \\sin(${beta.toTex()}x) ${s2.toTexTerm('C_2', false)} \\cos(${beta.toTex()}x)]` });
    bSteps.push({ math: `\\quad = ${alpha.toTex()} e^{${alpha.toTex()}x} [(${term1}) \\cos(${beta.toTex()}x) + (${term2}) \\sin(${beta.toTex()}x)]` });

    cSteps.push({ text: 'Funktion:', points: '(2 Punkte)' });
    cSteps.push({ math: `${y0} = y(0) = e^0 [C_1 \\cos(0) + C_2 \\sin(0)] = C_1` });
    let C1 = ExactNum.fromInt(y0);
    cSteps.push({ math: `\\implies C_1 = ${C1.toTex()}` });

    cSteps.push({ text: 'Ableitung:', points: '(2 Punkte)' });
    const c2Line = `${v0} = y'(0) = ${alpha.toTex()} e^0 [(${term1}) \\cos(0) + (${term2}) \\sin(0)] = ${alpha.toTex()} (${term1})`;
    cSteps.push({ math: c2Line });
    
    let v0_ex = ExactNum.fromInt(v0);
    let v0_alpha = v0_ex.div(alpha);
    let C2 = v0_alpha.sub(C1).div(s2);
    
    cSteps.push({ math: `\\implies ${C1.toTex()} ${s2.toTexTerm('C_2', false)} = ${v0_alpha.toTex()} \\implies C_2 = ${C2.toTex()}` });

    cSteps.push({ text: 'Spezielle Lösung:', points: '(1 Punkt)' });
    let specInside = [];
    if (!C1.isZero()) specInside.push(C1.toTexTerm(`\\cos(${beta.toTex()}x)`, true));
    if (!C2.isZero()) specInside.push(C2.toTexTerm(`\\sin(${beta.toTex()}x)`, specInside.length === 0));
    cSteps.push({ math: `y(x) = e^{${alpha.toTex()}x} [${specInside.join(' ')}]` });

  } else {
    let z = minusP2;
    rootsTex += ` = ${z.toTex()}`;
    aSteps.push({ math: rootsTex });

    aSteps.push({ text: 'Allgemeine Lösung:', points: '(2 Punkte)' });
    let genSol = `y(x) = e^{${z.toTex()}x} (C_1 + C_2 x)`;
    aSteps.push({ math: genSol });

    bSteps.push({ text: 'Ableiten:', points: '(1 Punkt)' });
    bSteps.push({ math: `y'(x) = ${z.toTex()} e^{${z.toTex()}x} (C_1 + C_2 x) + e^{${z.toTex()}x} C_2` });
    bSteps.push({ text: 'Zusammenfassen:', points: '(2 Punkte)' });
    bSteps.push({ math: `y'(x) = e^{${z.toTex()}x} [${z.toTexTerm('C_1', true)} + C_2 ${z.toTexTerm('C_2', false)} x]` }); 

    cSteps.push({ text: 'Funktion:', points: '(2 Punkte)' });
    cSteps.push({ math: `${y0} = y(0) = e^{${z.toTex()}\\cdot 0} (C_1 + C_2 \\cdot 0) = C_1` });
    let C1 = ExactNum.fromInt(y0);
    cSteps.push({ math: `\\implies C_1 = ${C1.toTex()}` });

    cSteps.push({ text: 'Ableitung:', points: '(2 Punkte)' });
    cSteps.push({ math: `${v0} = y'(0) = e^{${z.toTex()}\\cdot 0} [${z.toTexTerm('C_1', true)} + C_2 + 0] = ${z.toTexTerm('C_1', true)} + C_2` });
    let C2 = ExactNum.fromInt(v0).sub(z.mul(C1));
    cSteps.push({ math: `\\implies C_2 = ${v0} - (${z.mul(C1).toTex()}) = ${C2.toTex()}` });

    cSteps.push({ text: 'Spezielle Lösung:', points: '(1 Punkt)' });
    let specInside = [];
    if (!C1.isZero()) specInside.push(C1.toTex());
    if (!C2.isZero()) specInside.push(C2.toTexTerm('x', specInside.length === 0));
    cSteps.push({ math: `y(x) = e^{${z.toTex()}x} (${specInside.join(' ')})` });
  }

  return { aSteps, bSteps, cSteps };
}
