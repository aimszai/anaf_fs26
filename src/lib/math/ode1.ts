import { ExactNum, StepContent } from './ode';

export interface ODE1Solution {
  aSteps: StepContent[];
  bSteps: StepContent[];
}

export function parseODE1(input: string) {
  let s = input.replace(/\s+/g, '').replace(/\\cdot/g, '').replace(/\*/g, '').replace(/\(x\)/g, '');
  if (s.includes("y''")) return { valid: false, p: null, q: null };

  const match = s.match(/^y'\+?(.*?)y=(.*)$/);
  if (!match) return { valid: false, p: null, q: null };
  
  const parseMonomial = (term: string) => {
    term = term.replace(/^\+/, '');
    if (term === '') return { num: 1, den: 1, n: 0 };
    if (term === '-') return { num: -1, den: 1, n: 0 };
    if (term === 'x') return { num: 1, den: 1, n: 1 };
    if (term === '-x') return { num: -1, den: 1, n: 1 };
    
    let m = term.match(/^\(?([+-]?[\d\.]*)\/([\d\.]*)x\)?$/);
    if (m) {
       let numStr = m[1];
       let denStr = m[2];
       let num = 1;
       if (numStr === '-') num = -1;
       else if (numStr !== '' && numStr !== '+') num = parseFloat(numStr);
       let den = 1;
       if (denStr !== '') den = parseFloat(denStr);
       return { num, den, n: -1 };
    }

    m = term.match(/^([+-]?[\d\.]*)(x(?:\^([-+]?\d+))?)?$/);
    if (m) {
      let cStr = m[1];
      let hasX = m[2];
      let nStr = m[3];
      
      let num = 1;
      if (cStr === '-') num = -1;
      else if (cStr !== '' && cStr !== '+') num = parseFloat(cStr);
      
      let n = 0;
      if (hasX) {
         if (nStr) n = parseInt(nStr, 10);
         else n = 1;
      }
      return { num, den: 1, n };
    }

    return null;
  };

  const p = parseMonomial(match[1]);
  const q = parseMonomial(match[2]);
  
  if (!p || !q) return { valid: false, p: null, q: null };
  
  return { valid: true, p, q };
}

export function solveODE1(input: string): ODE1Solution | null {
  const { valid, p, q } = parseODE1(input);
  if (!valid || !p || !q) return null;
  
  const pc = p.num / p.den;
  const qc = q.num / q.den;

  if (qc !== 0 && p.n !== q.n && p.n !== -1) {
     return null; 
  }

  const aSteps: StepContent[] = [];
  const bSteps: StepContent[] = [];

  let P_tex = "";
  let minus_P_tex = "";
  let exp_P_tex = "";
  let exp_minus_P_tex = "";
  let p_tex = "";
  
  const pc_exact = new ExactNum(p.num, 0, 1, p.den);
  const minus_pc_exact = new ExactNum(-p.num, 0, 1, p.den);
  
  if (p.n === -1) {
     P_tex = pc_exact.toTexTerm('\\ln |x|', true);
     minus_P_tex = minus_pc_exact.toTexTerm('\\ln |x|', true);
     exp_P_tex = pc === 1 ? 'x' : pc === -1 ? '\\frac{1}{x}' : pc > 0 ? `x^{${pc_exact.toTex()}}` : `\\frac{1}{x^{${minus_pc_exact.toTex()}}}`;
     exp_minus_P_tex = pc === 1 ? '\\frac{1}{x}' : pc === -1 ? 'x' : pc > 0 ? `\\frac{1}{x^{${pc_exact.toTex()}}}` : `x^{${minus_pc_exact.toTex()}}`;
     p_tex = pc === 1 ? '\\frac{1}{x}' : pc === -1 ? '-\\frac{1}{x}' : pc > 0 ? `${pc_exact.toTex()}\\frac{1}{x}` : `-${minus_pc_exact.toTex()}\\frac{1}{x}`;
  } else {
     const P_coef = pc_exact.div(ExactNum.fromInt(p.n + 1));
     const P_power = p.n + 1;
     P_tex = P_power === 1 ? P_coef.toTexTerm('x', true) : P_coef.toTexTerm(`x^{${P_power}}`, true);
     minus_P_tex = new ExactNum(-P_coef.A, -P_coef.B, P_coef.R, P_coef.C).toTexTerm(P_power === 1 ? 'x' : `x^{${P_power}}`, true);
     exp_P_tex = `e^{${P_tex}}`;
     exp_minus_P_tex = `e^{${minus_P_tex}}`;
     p_tex = p.n === 1 ? pc_exact.toTexTerm('x', true) : pc_exact.toTex();
  }
  
  const qc_exact = new ExactNum(q.num, 0, 1, q.den);
  const q_tex = q.n === 1 ? qc_exact.toTexTerm('x', true) : q.n === 0 ? qc_exact.toTex() : qc_exact.toTexTerm(`x^{${q.n}}`, true);

  // Part A
  let p_y0 = p.n === -1 ? (pc === 1 ? '\\frac{y_0}{x}' : pc === -1 ? '-\\frac{y_0}{x}' : `${pc_exact.toTex()}\\frac{y_0}{x}`) : `${p_tex} y_0`;
  aSteps.push({ math: `y_0' = \\frac{\\mathrm{d}y_0}{\\mathrm{d}x} = ${p_y0.startsWith('-') ? p_y0.substring(1) : '-' + p_y0}`, points: '(1 Punkt)' });
  
  let p_dx = p.n === -1 ? (pc === 1 ? '\\frac{1}{x}' : pc === -1 ? '-\\frac{1}{x}' : `${pc_exact.toTex()}\\frac{1}{x}`) : p_tex;
  let p_dx_neg = p_dx.startsWith('-') ? p_dx.substring(1) : '-' + p_dx;
  aSteps.push({ math: `\\frac{\\mathrm{d}y_0}{y_0} = ${p_dx_neg} \\mathrm{d}x` });
  
  aSteps.push({ math: `\\int \\frac{1}{y_0} \\mathrm{d}y_0 = \\int ${p_dx_neg} \\mathrm{d}x`, points: '(1 Punkt)' });

  aSteps.push({ math: `\\ln |y_0| = ${minus_P_tex} + C`, points: '(1 Punkt)' });
  
  aSteps.push({ math: `e^{\\ln |y_0|} = e^{${minus_P_tex} + C_1} = e^{${minus_P_tex}} \\cdot e^{C_1}`, points: '(1 Punkt)' });
  
  if (p.n === -1) {
    if (pc > 0) {
      let denom = pc === 1 ? 'x' : `x^{${pc_exact.toTex()}}`;
      aSteps.push({ math: `y_0 = \\pm e^{C_1} \\cdot e^{${minus_P_tex}} = C e^{${minus_P_tex}} = \\frac{C}{${denom}}`, points: '(1 Punkt)' });
    } else {
      aSteps.push({ math: `y_0 = \\pm e^{C_1} \\cdot e^{${minus_P_tex}} = C e^{${minus_P_tex}} = C ${exp_minus_P_tex}`, points: '(1 Punkt)' });
    }
  } else {
    aSteps.push({ math: `y_0 = \\pm e^{C_1} \\cdot e^{${minus_P_tex}} = C e^{${minus_P_tex}}`, points: '(1 Punkt)' });
  }

  // Part B
  let y_k_tex = "";
  if (p.n === -1 && pc > 0) {
     y_k_tex = `\\frac{k(x)}{${pc === 1 ? 'x' : `x^{${pc_exact.toTex()}}`}}`;
  } else {
     y_k_tex = `k(x) \\cdot ${exp_minus_P_tex}`;
  }
  bSteps.push({ math: `y = ${y_k_tex}`, points: '(1 Punkt)' });
  
  let k_deriv_clean = "";
  let p_k_term = "";
  let k_deriv_term_full = "";
  let y_prime_tex = "";
  
  if (p.n === -1) {
    if (pc === 1) {
      y_prime_tex = `\\frac{k' \\cdot x - k \\cdot 1}{x^2} = \\frac{k'}{x} - \\frac{k}{x^2}`;
      k_deriv_clean = `\\frac{k'}{x} - \\frac{k}{x^2}`;
      p_k_term = `\\frac{1}{x} \\cdot \\frac{k}{x}`;
    } else if (pc > 0) {
      let x_pow = `x^{${pc_exact.toTex()}}`;
      let pc_minus_1 = new ExactNum(p.num - p.den, 0, 1, p.den);
      let x_pow_deriv = `${pc_exact.toTex()}x^{${pc_minus_1.toTex()}}`;
      if (pc === 2) x_pow_deriv = `2x`;
      let pc_times_2 = new ExactNum(p.num * 2, 0, 1, p.den);
      let x_pow_sq = `x^{${pc_times_2.toTex()}}`;
      let pc_plus_1 = new ExactNum(p.num + p.den, 0, 1, p.den);
      
      y_prime_tex = `\\frac{k' \\cdot ${x_pow} - k \\cdot ${x_pow_deriv}}{${x_pow_sq}} = \\frac{k'}{${x_pow}} - \\frac{${pc_exact.toTex()}k}{x^{${pc_plus_1.toTex()}}}`;
      k_deriv_clean = `\\frac{k'}{${x_pow}} - \\frac{${pc_exact.toTex()}k}{x^{${pc_plus_1.toTex()}}}`;
      p_k_term = `${pc_exact.toTex()}\\frac{1}{x} \\cdot \\frac{k}{${x_pow}}`;
    } else {
      let coef = minus_pc_exact;
      let power = -pc - 1;
      let powTex = power === 1 ? 'x' : power === 0 ? '' : `x^{${power}}`;
      k_deriv_clean = coef.toTexTerm(`k ${powTex}`, true);
      y_prime_tex = `k' ${exp_minus_P_tex} ${k_deriv_clean.startsWith('-') ? '' : '+'}${k_deriv_clean}`;
      p_k_term = pc_exact.toTexTerm(`k ${powTex}`, true);
    }
  } else {
    k_deriv_clean = `${minus_pc_exact.toTexTerm('k', true)} ${p.n === 1 ? 'x ' : ''}e^{${minus_P_tex}}`;
    k_deriv_term_full = `k e^{${minus_P_tex}} \\cdot (${minus_pc_exact.toTexTerm(p.n === 1 ? 'x' : '', true)})`;
    y_prime_tex = `k' ${exp_minus_P_tex} + ${k_deriv_term_full} = k' ${exp_minus_P_tex} ${k_deriv_clean.startsWith('-') ? '' : '+'}${k_deriv_clean}`;
    p_k_term = `${pc_exact.toTexTerm('x k', true)} ${exp_minus_P_tex}`;
    if (p.n === 0) p_k_term = `${pc_exact.toTexTerm('k', true)} ${exp_minus_P_tex}`;
  }
  
  bSteps.push({ math: `y' = ${y_prime_tex}`, points: '(1 Punkt)' });
  
  if (p.n === -1 && pc > 0) {
     let denom = pc === 1 ? 'x' : `x^{${pc_exact.toTex()}}`;
     let k_prime_term = `\\frac{k'}{${denom}}`;
     bSteps.push({ math: `y' ${p_tex.startsWith('-') ? '' : '+ '}${p_tex} \\cdot y = ${k_deriv_clean} + ${p_k_term} = ${k_prime_term} = ${q_tex}`, points: '(1 Punkt)' });
  } else {
     bSteps.push({ math: `y' ${p_tex.startsWith('-') ? '' : '+ '}${p_tex} y = k' ${exp_minus_P_tex} ${k_deriv_clean.startsWith('-') ? '' : '+ '}${k_deriv_clean} + ${p_k_term} = k' ${exp_minus_P_tex} = ${q_tex}` });
  }
  
  if (qc !== 0) {
    if (p.n === -1) {
       let k_prime_full = "";
       let power = q.n + pc;
       let integrand = "";
       if (pc > 0) {
         let mult = `${exp_P_tex} \\cdot ${q_tex}`;
         let powerExact = new ExactNum(q.n * p.den + p.num, 0, 1, p.den);
         let resTex = qc_exact.toTexTerm(power === 1 ? 'x' : power === 0 ? '' : `x^{${powerExact.toTex()}}`, true);
         if (power !== 0 && power !== 1 && resTex === `x^{${powerExact.toTex()}}`) resTex = `x^{${powerExact.toTex()}}`;
         integrand = resTex;
         k_prime_full = `${mult} = ${resTex}`;
       } else {
         let powerExact = new ExactNum(q.n * p.den + p.num, 0, 1, p.den);
         integrand = qc_exact.toTexTerm(power === 1 ? 'x' : power === 0 ? '' : `x^{${powerExact.toTex()}}`, true);
         k_prime_full = `${q_tex} ${exp_P_tex}`;
       }
       bSteps.push({ math: `k' = ${k_prime_full}`, points: '(1 Punkt)' });
       
       let final_k = "";
       let inner_y = "";
       if (power === -1) {
         final_k = `${qc_exact.toTexTerm('\\ln |x|', true)} + C`;
         inner_y = final_k;
       } else {
         let powerExactPlusOne = new ExactNum(q.n * p.den + p.num + p.den, 0, 1, p.den);
         let res_c = qc_exact.div(powerExactPlusOne);
         let res_pow = power + 1;
         final_k = `${res_c.toTexTerm(res_pow === 1 ? 'x' : res_pow === 0 ? '' : `x^{${powerExactPlusOne.toTex()}}`, true)} + C`;
         inner_y = final_k;
       }
       bSteps.push({ math: `k = ${final_k}`, points: '(1 Punkt)' });
       
       if (pc > 0) {
          let denom = pc === 1 ? 'x' : `x^{${pc_exact.toTex()}}`;
          let expanded_y = "";
          if (power === -1) {
             expanded_y = `${qc_exact.toTexTerm(`\\frac{\\ln |x|}{${denom}}`, true)} + \\frac{C}{${denom}}`;
          } else {
             let powerExactPlusOne = new ExactNum(q.n * p.den + p.num + p.den, 0, 1, p.den);
             let res_c = qc_exact.div(powerExactPlusOne);
             let y_pow = q.n + 1;
             
             let term1 = res_c.toTexTerm(y_pow === 1 ? 'x' : y_pow === 0 ? '' : y_pow === -1 ? '\\frac{1}{x}' : y_pow < -1 ? `\\frac{1}{x^{${-y_pow}}}` : `x^{${y_pow}}`, true);
             if (y_pow === 0 && res_c.isOne()) term1 = "1";
             expanded_y = `${term1} + \\frac{C}{${denom}}`;
          }
          bSteps.push({ math: `y = \\frac{k}{${denom}} = \\frac{${inner_y}}{${denom}} = ${expanded_y}`, points: '(1 Punkt)' });
       } else {
          let final_y = `\\left(${inner_y}\\right) ${exp_minus_P_tex}`;
          bSteps.push({ math: `y = k ${exp_minus_P_tex} = ${final_y}`, points: '(1 Punkt)' });
       }

    } else {
      bSteps.push({ math: `k' = ${q_tex} ${exp_P_tex}`, points: '(1 Punkt)' });
      bSteps.push({ math: `k = \\int ${q_tex} ${exp_P_tex} \\mathrm{d}x` });
      bSteps.push({ math: `u = ${P_tex} \\quad \\implies \\quad \\mathrm{d}u = ${p_tex} \\mathrm{d}x` });
      
      const B_over_A = qc_exact.div(pc_exact);
      let int_u = `\\int e^u \\mathrm{d}u`;
      if (!B_over_A.isOne()) {
        int_u = `${B_over_A.toTex(true)} \\int e^u \\mathrm{d}u`;
      }
      
      let result_u = `e^u + C`;
      if (!B_over_A.isOne()) {
        result_u = `${B_over_A.toTexTerm('e^u', true)} + C`;
      }
      
      let result_x = `e^{${P_tex}} + C`;
      if (!B_over_A.isOne()) {
        result_x = `${B_over_A.toTexTerm(`e^{${P_tex}}`, true)} + C`;
      }

      bSteps.push({ math: `k = ${int_u} = ${result_u} = ${result_x}`, points: '(1 Punkt)' });
      
      let inner_y = `e^{${P_tex}} + C`;
      if (!B_over_A.isOne()) {
        inner_y = `${B_over_A.toTexTerm(`e^{${P_tex}}`, true)} + C`;
      }
      
      let final_y = `1 + C e^{${minus_P_tex}}`;
      if (!B_over_A.isOne()) {
        final_y = `${B_over_A.toTex()} + C e^{${minus_P_tex}}`;
      }
      
      bSteps.push({ math: `y = k e^{${minus_P_tex}} = \\left(${inner_y}\\right) e^{${minus_P_tex}} = ${final_y}`, points: '(1 Punkt)' });
    }
  } else {
    bSteps.push({ math: `k' = 0`, points: '(1 Punkt)' });
    bSteps.push({ math: `k = C`, points: '(1 Punkt)' });
    
    if (p.n === -1 && pc > 0) {
       let denom = pc === 1 ? 'x' : `x^{${pc_exact.toTex()}}`;
       bSteps.push({ math: `y = \\frac{C}{${denom}}`, points: '(1 Punkt)' });
    } else {
       bSteps.push({ math: `y = C ${exp_minus_P_tex}`, points: '(1 Punkt)' });
    }
  }

  return { aSteps, bSteps };
}
