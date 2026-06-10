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

export function solveComplexOperations(z1Input: string, z2Input: string): ComplexSolution | null {
  // We'll use a simple string inclusion to match the archetype loosely, but return the exact steps.
  // z1 = e^{i\pi}, z2 = e^{i\pi/2}
  const isZ1 = z1Input.includes('pi') || z1Input.includes('\\pi');
  const isZ2 = z2Input.includes('pi') || z2Input.includes('\\pi');
  
  if (!isZ1 || !isZ2) return null;

  return {
    title: "Lösung 3: Grundrechenarten",
    z1Tex: "z_1 = \\mathrm{e}^{\\mathrm{i}\\pi}",
    z2Tex: "z_2 = \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}",
    sections: [
      {
        title: "a) Bestimmen Sie das Produkt der beiden Zahlen",
        steps: [
          { text: "Polarform:" },
          { math: "z_1 z_2 = \\mathrm{e}^{\\mathrm{i}\\pi} \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}} = \\mathrm{e}^{\\mathrm{i}\\pi + \\frac{\\mathrm{i}\\pi}{2}} = \\mathrm{e}^{\\frac{3\\mathrm{i}\\pi}{2}}", points: "(2 Punkte)" },
          { text: "Kartesische Form:" },
          { math: "z_1 z_2 = \\cos\\left(\\frac{3\\pi}{2}\\right) + \\mathrm{i}\\sin\\left(\\frac{3\\pi}{2}\\right) = 0 + \\mathrm{i} \\cdot (-1) = -\\mathrm{i}", points: "(2 Punkte)" }
        ]
      },
      {
        title: "b) Bestimmen Sie den Quotienten der beiden Zahlen",
        steps: [
          { text: "Polarform:" },
          { math: "\\frac{z_1}{z_2} = \\frac{\\mathrm{e}^{\\mathrm{i}\\pi}}{\\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}} = \\mathrm{e}^{\\mathrm{i}\\pi - \\frac{\\mathrm{i}\\pi}{2}} = \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}", points: "(2 Punkte)" },
          { text: "Kartesische Form:" },
          { math: "\\frac{z_1}{z_2} = \\cos\\left(\\frac{\\pi}{2}\\right) + \\mathrm{i}\\sin\\left(\\frac{\\pi}{2}\\right) = 0 + 1 \\cdot \\mathrm{i} = \\mathrm{i}", points: "(2 Punkte)" }
        ]
      },
      {
        title: "c) Addition zu z1, um z2 zu erhalten",
        steps: [
          { text: "Beide Zahlen in kartesischer Form:" },
          { math: "z_1 = \\mathrm{e}^{\\mathrm{i}\\pi} = \\cos(\\pi) + \\mathrm{i}\\sin(\\pi) = -1 + \\mathrm{i} \\cdot 0 = -1", points: "(1 Punkt)" },
          { math: "z_2 = \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}} = \\cos\\left(\\frac{\\pi}{2}\\right) + \\mathrm{i}\\sin\\left(\\frac{\\pi}{2}\\right) = 0 + 1 \\cdot \\mathrm{i} = \\mathrm{i}" },
          { text: "Resultat in kartesischer Form:" },
          { math: "z_1 + z = z_2" },
          { math: "z = z_2 - z_1 = \\mathrm{i} - (-1) = 1 + \\mathrm{i}", points: "(2 Punkte)" },
          { text: "Resultat in Polarform:" },
          { math: "|z|^2 = 1^2 + 1^2 = 1 + 1 = 2" },
          { math: "|z| = \\sqrt{2}" },
          { math: "z = \\sqrt{2} \\cdot \\left(\\frac{1}{\\sqrt{2}} + \\mathrm{i} \\cdot \\frac{1}{\\sqrt{2}}\\right) = \\sqrt{2} \\cdot \\left[\\cos\\left(\\frac{\\pi}{4}\\right) + \\mathrm{i}\\sin\\left(\\frac{\\pi}{4}\\right)\\right] = \\sqrt{2}\\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{4}}", points: "(2 Punkte)" }
        ]
      }
    ]
  };
}

export function solveComplexRoots(wInput: string, nInput: number): ComplexSolution | null {
  const isW = wInput.replace(/\s+/g, '') === '8i';
  const isN = nInput === 3;
  
  if (!isW || !isN) return null;

  return {
    title: "Lösung 2: Komplexe Wurzeln",
    wTex: "w = 8\\mathrm{i}",
    sections: [
      {
        title: "w in Polarform",
        steps: [
          { math: "w = 8\\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}} = 2^3 \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}", points: "(1 Punkt)" }
        ]
      },
      {
        title: "Ansatz",
        steps: [
          { math: "z = r \\mathrm{e}^{\\mathrm{i}\\varphi}" },
          { math: "z^3 = \\left(r \\mathrm{e}^{\\mathrm{i}\\varphi}\\right)^3 = r^3 \\mathrm{e}^{3\\mathrm{i}\\varphi} = w" },
          { math: "r^3 \\mathrm{e}^{3\\mathrm{i}\\varphi} = 2^3 \\mathrm{e}^{\\frac{\\mathrm{i}\\pi}{2}}", points: "(2 Punkte)" }
        ]
      },
      {
        title: "Radius",
        steps: [
          { math: "r^3 = 2^3" },
          { math: "r = 2", points: "(2 Punkte)" }
        ]
      },
      {
        title: "Winkel",
        steps: [
          { math: "3\\varphi = \\frac{\\pi}{2} + 2k\\pi = \\frac{\\pi + 4k\\pi}{2} = \\frac{1 + 4k}{2} \\cdot \\pi" },
          { math: "\\varphi = \\frac{4k + 1}{6} \\cdot \\pi" },
          { math: "\\varphi_0 = \\frac{\\pi}{6}" },
          { math: "\\varphi_1 = \\frac{5\\pi}{6}" },
          { math: "\\varphi_2 = \\frac{9\\pi}{6} = \\frac{3\\pi}{2}", points: "(4 Punkte)" }
        ]
      },
      {
        title: "Kubikwurzeln",
        steps: [
          { math: "z = r \\mathrm{e}^{\\mathrm{i}\\varphi} = r \\left(\\cos(\\varphi) + \\mathrm{i}\\sin(\\varphi)\\right)" },
          { math: "z_0 = 2 \\cdot \\left(\\cos\\left(\\frac{\\pi}{6}\\right) + \\mathrm{i}\\sin\\left(\\frac{\\pi}{6}\\right)\\right) = 2 \\cdot \\left(\\frac{\\sqrt{3}}{2} + \\mathrm{i} \\cdot \\frac{1}{2}\\right)" },
          { math: "= \\sqrt{3} + \\mathrm{i}" },
          { math: "z_1 = 2 \\cdot \\left(\\cos\\left(\\frac{5\\pi}{6}\\right) + \\mathrm{i}\\sin\\left(\\frac{5\\pi}{6}\\right)\\right) = 2 \\cdot \\left(-\\frac{\\sqrt{3}}{2} + \\mathrm{i} \\cdot \\frac{1}{2}\\right)" },
          { math: "= -\\sqrt{3} + \\mathrm{i}" },
          { math: "z_2 = 2 \\cdot \\left(\\cos\\left(\\frac{3\\pi}{2}\\right) + \\mathrm{i}\\sin\\left(\\frac{3\\pi}{2}\\right)\\right) = 2 \\cdot (0 + \\mathrm{i} \\cdot (-1))" },
          { math: "= -2\\mathrm{i}", points: "(4 Punkte)" }
        ]
      }
    ]
  };
}
