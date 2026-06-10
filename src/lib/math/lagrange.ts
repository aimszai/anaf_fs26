import { parse, derivative, simplify } from 'mathjs';
import { StepContent } from './ode';

export interface LagrangeSolution {
  title: string;
  fTex: string;
  gTex: string;
  sections: {
    title: string;
    steps: StepContent[];
    points?: string;
  }[];
}

// Helper to check mathematical equivalence
function isEquivalent(expr1: string, evalFunc: (x: number, y: number) => number): boolean {
  try {
    const node = parse(expr1);
    // test a few random points
    const points = [[1.2, 2.3], [-0.5, 3.1], [2.7, -1.4]];
    for (const [x, y] of points) {
      const res = node.evaluate({ x, y });
      const target = evalFunc(x, y);
      if (Math.abs(res - target) > 1e-6) return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}

export function solveLagrangeEllipse(fInput: string, gInput: string): LagrangeSolution | null {
  const isF = isEquivalent(fInput, (x, y) => 4 * x * y);
  const isG = isEquivalent(gInput, (x, y) => (x * x) / 2 + y * y - 1);
  
  if (!isF || !isG) return null;

  return {
    title: "Lagrange-Multiplikatoren: Rechteck in Ellipse",
    fTex: "f(x,y) = 4xy",
    gTex: "g(x,y) = \\frac{x^2}{2} + y^2 - 1 = 0",
    sections: [
      {
        title: "Lagrange-Funktion",
        points: "(1 Punkt)",
        steps: [
          { math: `L(x,y) = 4xy + s \\cdot \\left(\\frac{x^2}{2} + y^2 - 1\\right)` }
        ]
      },
      {
        title: "Ableitungen der Lagrange-Funktion nullsetzen",
        steps: [
          { math: `\\frac{\\partial L}{\\partial x} = 4y + s x = 0` },
          { math: `\\frac{\\partial L}{\\partial y} = 4x + 2sy = 0 \\quad \\implies \\quad 2x + sy = 0` },
          { math: `\\frac{\\partial L}{\\partial s} = \\frac{x^2}{2} + y^2 - 1 = 0 \\quad \\implies \\quad x^2 + 2y^2 = 2`, points: "(3 Punkte)" }
        ]
      },
      {
        title: "Gleichungssystem lösen",
        steps: [
          { math: `\\begin{aligned} 4y + sx &= 0 \\quad \\implies & 4y^2 + sxy &= 0 \\\\ 2x + sy &= 0 \\quad \\implies & 2x^2 + sxy &= 0 \\\\ x^2 &= 2y^2 \\quad \\impliedby & 2x^2 - 4y^2 &= 0 \\end{aligned}`, points: "(3 Punkte)" },
          { math: `x^2 + 2y^2 = x^2 + x^2 = 2x^2 = 2` },
          { math: `x^2 = 1` },
          { math: `x = \\pm 1`, points: "(1 Punkt)" },
          { math: `2y^2 = x^2 = 1` },
          { math: `y = \\pm \\frac{\\sqrt{2}}{2}`, points: "(1 Punkt)" }
        ]
      },
      {
        title: "Kritische Punkte",
        points: "(2 Punkte)",
        steps: [
          { math: `x_1 = -1 \\qquad y_1 = -\\frac{\\sqrt{2}}{2}` },
          { math: `x_1 = 1 \\qquad y_1 = -\\frac{\\sqrt{2}}{2}` },
          { math: `x_1 = 1 \\qquad y_1 = \\frac{\\sqrt{2}}{2}` },
          { math: `x_1 = -1 \\qquad y_1 = \\frac{\\sqrt{2}}{2}` }
        ]
      }
    ]
  };
}

export function solveLagrangeDistance(fInput: string, gInput: string): LagrangeSolution | null {
  const isF = isEquivalent(fInput, (x, y) => Math.pow(x - 2, 2) + Math.pow(y - 5, 2));
  let isG = isEquivalent(gInput, (x, y) => y - Math.pow(x, 2) / 4);
  
  if (!isF || !isG) return null;

  return {
    title: "Lagrange-Multiplikatoren: Minimaler Abstand",
    fTex: "f(x,y) = (d(x,y))^2 = (x - 2)^2 + (y - 5)^2",
    gTex: "g(x,y) = y - \\frac{x^2}{4} = 0",
    sections: [
      {
        title: "Zielfunktion & Nebenbedingung",
        steps: [
          { math: `f(x,y) = (x - 2)^2 + (y - 5)^2`, points: "(1 Punkt)" },
          { math: `g(x,y) = y - \\frac{x^2}{4} = 0`, points: "(1 Punkt)" }
        ]
      },
      {
        title: "Lagrange-Funktion",
        points: "(1 Punkt)",
        steps: [
          { math: `L(x,y) = f(x,y) + s \\cdot g(x,y) = (x - 2)^2 + (y - 5)^2 + s \\cdot \\left(y - \\frac{x^2}{4}\\right)` }
        ]
      },
      {
        title: "Ableitungen der Lagrange-Funktion nullsetzen",
        points: "(3 Punkte)",
        steps: [
          { math: `\\frac{\\partial L}{\\partial x} = 2(x - 2) + s \\cdot \\frac{-2x}{4} = 2x - \\frac{sx}{2} - 4 = 0` },
          { math: `\\frac{\\partial L}{\\partial y} = 2(y - 5) + s = 2y + s - 10 = 0` },
          { math: `\\frac{\\partial L}{\\partial s} = y - \\frac{x^2}{4} = 0` }
        ]
      },
      {
        title: "Gleichungssystem lösen",
        points: "(3 Punkte)",
        steps: [
          { math: `\\begin{aligned} 4x - sx - 8 &= 0 \\quad \\implies & 8x - 2sx - 16 &= 0 \\\\ 2y + s - 10 &= 0 \\quad \\implies & s &= 10 - 2y \\\\ x^2 - 4y &= 0 \\quad \\implies & 4y &= x^2 \\end{aligned}` },
          { math: `\\begin{aligned} 0 &= 8x - 2sx - 16 = 8x - 2 \\cdot (10 - 2y) \\cdot x - 16 \\\\ &= 8x - 20x + 4xy - 16 = -12x + x \\cdot x^2 - 16 \\\\ &= x^3 - 12x - 16 \\end{aligned}` }
        ]
      },
      {
        title: "Ausprobieren mit den Teilern von 16 liefert die Nullstellen",
        points: "(1 Punkt)",
        steps: [
          { math: `x_1 = -2` },
          { math: `x_2 = 4` }
        ]
      },
      {
        title: "Die zugehörigen y-Werte sind",
        points: "(1 Punkt)",
        steps: [
          { math: `y_1 = \\frac{x_1^2}{4} = 1` },
          { math: `y_2 = \\frac{x_2^2}{4} = 4` }
        ]
      },
      {
        title: "Lösung",
        points: "(1 Punkt)",
        steps: [
          { text: "Offensichtlich ist der Punkt $P_1(-2|1)$ weiter vom Punkt $Q(2|5)$ entfernt als der Punkt $P_2(4|4)$, also ist $P_2$ die Lösung." }
        ]
      }
    ]
  };
}

// ... (keep the top part identical up to solveLagrangeDistance) ...

export function solveLagrangeGeneral(fInput: string, gInput: string): LagrangeSolution | null {
  try {
    const fNode = parse(fInput);
    const gNode = parse(gInput);

    const dfdx = derivative(fNode, 'x');
    const dfdy = derivative(fNode, 'y');
    const dgdx = derivative(gNode, 'x');
    const dgdy = derivative(gNode, 'y');

    const L_x = simplify(`(${dfdx.toString()}) + s * (${dgdx.toString()})`);
    const L_y = simplify(`(${dfdy.toString()}) + s * (${dgdy.toString()})`);
    
    // To format correctly, we can extract the LaTeX strings and clean them up
    // mathjs tends to output \cdot for multiplication
    const cleanTex = (node: any) => node.toTex().replace(/\\cdot/g, '');

    return {
      title: "Lagrange-Multiplikatoren: Allgemeiner Ansatz",
      fTex: `f(x,y) = ${cleanTex(fNode)}`,
      gTex: `g(x,y) = ${cleanTex(gNode)} = 0`,
      sections: [
        {
          title: "Lagrange-Funktion",
          steps: [
            { math: `L(x,y,s) = f(x,y) + s \\cdot g(x,y)` },
            { math: `L(x,y,s) = ${cleanTex(fNode)} + s \\cdot \\left(${cleanTex(gNode)}\\right)` }
          ]
        },
        {
          title: "Partielle Ableitungen (Gleichungssystem Setup)",
          steps: [
            { text: "Die kritischen Punkte ergeben sich durch Nullsetzen der partiellen Ableitungen:" },
            { math: `\\frac{\\partial L}{\\partial x} = ${cleanTex(L_x)} = 0` },
            { math: `\\frac{\\partial L}{\\partial y} = ${cleanTex(L_y)} = 0` },
            { math: `\\frac{\\partial L}{\\partial s} = ${cleanTex(gNode)} = 0` },
            { text: "Dieses System aus drei Gleichungen mit drei Unbekannten (x, y, s) muss nun algebraisch gelöst werden." }
          ]
        }
      ]
    };
  } catch (e) {
    return null;
  }
}

export function solveLagrange(fInput: string, gInput: string): LagrangeSolution | null {
  let sol = solveLagrangeEllipse(fInput, gInput);
  if (sol) return sol;
  
  sol = solveLagrangeDistance(fInput, gInput);
  if (sol) return sol;
  
  sol = solveLagrangeGeneral(fInput, gInput);
  if (sol) return sol;
  
  return null;
}
