import { parse, derivative, simplify, MathNode } from 'mathjs';

const exactRules = [
  ...simplify.rules,
  { l: 'sin(pi/2)', r: '1' },
  { l: 'cos(pi/2)', r: '0' },
  { l: 'sin(pi)', r: '0' },
  { l: 'cos(pi)', r: '-1' },
  { l: 'sin(0)', r: '0' },
  { l: 'cos(0)', r: '1' },
  { l: 'sin(3*pi/2)', r: '-1' },
  { l: 'cos(3*pi/2)', r: '0' },
  { l: 'sin(2*pi)', r: '0' },
  { l: 'cos(2*pi)', r: '1' },
  { l: 'exp(0)', r: '1' },
  { l: 'exp(n1 * 0)', r: '1' },
  { l: 'sin(n1 * pi)', r: '0' }
];

export type ParseCurveResult = {
  valid: true;
  nodes: MathNode[];
  texs: string[];
} | {
  valid: false;
  nodes?: undefined;
  texs?: undefined;
};

export interface CurveDerivative {
  nodes: MathNode[];
  texs: string[];
}

export function formatTex(node: MathNode | string): string {
  let tex = typeof node === 'string' ? node : node.toTex();
  tex = tex.replace(/\\exp\\left\((.*?)\\right\)/g, 'e^{$1}');
  tex = tex.replace(/\\exp\((.*?)\)/g, 'e^{$1}');
  tex = tex.replace(/~/g, ' ');
  tex = tex.replace(/\bpi\b/g, '\\pi');
  return tex;
}

export function parseCurve(inputs: string[]): ParseCurveResult {
  try {
    const nodes = inputs.map(i => parse(i));
    return {
      valid: true,
      nodes,
      texs: nodes.map(n => formatTex(n))
    };
  } catch (e) {
    return { valid: false };
  }
}

export function computeDerivative(nodes: MathNode[], respectTo: string = 't'): CurveDerivative {
  const diffs = nodes.map(n => simplify(derivative(n, respectTo)));
  return {
    nodes: diffs,
    texs: diffs.map(n => formatTex(n))
  };
}

function extractFactors(n: any): any[] {
  if (n.isOperatorNode && n.op === '*') {
    return [...extractFactors(n.args[0]), ...extractFactors(n.args[1])];
  } else if (n.isOperatorNode && n.op === '-' && n.fn === 'unaryMinus') {
    return [parse('-1'), ...extractFactors(n.args[0])];
  } else if (n.isParenthesisNode) {
    return extractFactors(n.content);
  } else {
    return [n];
  }
}

export function extractCommonScalarAndFormatVector(nodes: MathNode[]): string {
  const factorLists = nodes.map(n => {
    if (n.toString() === '0') return null;
    return extractFactors(n);
  });
  
  const nonZeroFactorLists = factorLists.filter(f => f !== null) as any[][];
  if (nonZeroFactorLists.length === 0) {
    return `\\begin{pmatrix} ${nodes.map(() => '0').join(' \\\\ ')} \\end{pmatrix}`;
  }

  let commonFactorsStr: string[] = nonZeroFactorLists[0].map(f => f.toString());
  
  for (let i = 1; i < nonZeroFactorLists.length; i++) {
    const currentStrs = nonZeroFactorLists[i].map(f => f.toString());
    commonFactorsStr = commonFactorsStr.filter(f => {
      const idx = currentStrs.indexOf(f);
      if (idx !== -1) {
        currentStrs.splice(idx, 1);
        return true;
      }
      return false;
    });
  }

  commonFactorsStr = commonFactorsStr.filter(f => f !== '-1' && f !== '1');

  if (commonFactorsStr.length > 0) {
    const scalarNode = parse(commonFactorsStr.join(' * '));
    let scalarTex = formatTex(scalarNode);
    // If scalar is 1, don't show it outside
    if (scalarTex === '1') {
       scalarTex = '';
    } else if (scalarTex === '-1') {
       scalarTex = '-';
    }
    
    const insideTexs = nodes.map((n, idx) => {
      if (factorLists[idx] === null) return '0';
      
      let currentStrs = factorLists[idx]!.map(f => f.toString());
      for (const cf of commonFactorsStr) {
        const i = currentStrs.indexOf(cf);
        if (i !== -1) currentStrs.splice(i, 1);
      }
      
      if (currentStrs.length === 0) return '1';
      if (currentStrs.length === 1 && currentStrs[0] === '-1') return '-1';
      
      const insideNode = parse(currentStrs.join(' * '));
      return formatTex(insideNode);
    });

    return `${scalarTex} \\begin{pmatrix} ${insideTexs.join(' \\\\ ')} \\end{pmatrix}`;
  }

  return `\\begin{pmatrix} ${nodes.map(n => formatTex(n)).join(' \\\\ ')} \\end{pmatrix}`;
}

export function evaluateAt(nodes: MathNode[], tValue: string, respectTo: string = 't'): { nodes: MathNode[], texs: string[], factoredTex: string, substitutedTexs: string[] } {
  try {
    const tNumNode = parse(tValue);
    
    const substitutedNodes = nodes.map(node => {
      return node.transform(function (n) {
        const nodeAny = n as any;
        if (nodeAny.isSymbolNode && nodeAny.name === respectTo) {
          return tNumNode;
        }
        return n;
      });
    });

    const evaluatedNodes = substitutedNodes.map(node => simplify(node, exactRules));

    const substitutedTexs = substitutedNodes.map(n => formatTex(n));
    const texs = evaluatedNodes.map(n => formatTex(n));
    const factoredTex = extractCommonScalarAndFormatVector(evaluatedNodes);

    return { nodes: evaluatedNodes, texs, factoredTex, substitutedTexs };
  } catch (e) {
    return { nodes: [], texs: nodes.map(() => '?'), factoredTex: '?', substitutedTexs: nodes.map(() => '?') };
  }
}

export function magnitudeSquared(nodes: MathNode[]): string {
  try {
    const sumExpr = nodes.map(n => `(${n.toString()})^2`).join(' + ');
    const expr = simplify(parse(sumExpr), exactRules);
    return formatTex(expr);
  } catch (e) {
    return '?';
  }
}
