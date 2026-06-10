'use client';

import { useState, useEffect, useRef } from 'react';
import { MathNode } from 'mathjs';
import { evaluateAt } from '@/lib/math/curves';

interface CurveVisualizerProps {
  nodes: MathNode[];
  is3D: boolean;
  tMin: number;
  tMax: number;
  title?: string;
}

export default function CurveVisualizer({ nodes, is3D, tMin, tMax, title = 'Curve Trajectory' }: CurveVisualizerProps) {
  const plotDivRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (nodes.length < 2) return;
    
    // Evaluate curve numerically at 500 points for a smooth trajectory
    const N = 500;
    const x = [];
    const y = [];
    const z = [];
    
    // Create an execution scope with constants
    const scope = { t: 0, pi: Math.PI, e: Math.E };
    
    // Compile nodes once for fast evaluation
    const compiledNodes = nodes.map(n => n.compile());
    
    for (let i = 0; i <= N; i++) {
      const t = tMin + (tMax - tMin) * (i / N);
      scope.t = t;
      
      try {
        const cx = compiledNodes[0].evaluate(scope);
        const cy = compiledNodes[1].evaluate(scope);
        let cz = 0;
        
        if (is3D && compiledNodes[2]) {
          cz = compiledNodes[2].evaluate(scope);
        }
        
        if (typeof cx === 'number' && typeof cy === 'number' && !isNaN(cx) && !isNaN(cy)) {
          x.push(cx);
          y.push(cy);
          if (is3D && typeof cz === 'number' && !isNaN(cz)) {
            z.push(cz);
          }
        }
      } catch (e) {
        // silently ignore evaluation errors for specific t values
      }
    }
    
    if (x.length === 0) return;

    const trace: any = {
      x,
      y,
      type: is3D ? 'scatter3d' : 'scatter',
      mode: 'lines',
      line: {
        color: '#3b82f6',
        width: is3D ? 4 : 3,
      },
      name: 'Curve'
    };

    if (is3D && z.length > 0) {
      trace.z = z;
    }

    const layout: any = {
      title: { text: title },
      autosize: true,
      margin: { l: 40, r: 40, t: 40, b: 40 },
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent'
    };

    if (is3D) {
      layout.scene = {
        xaxis: { title: { text: 'X' } },
        yaxis: { title: { text: 'Y' } },
        zaxis: { title: { text: 'Z' } }
      };
    } else {
      layout.xaxis = { title: { text: 'X' } };
      layout.yaxis = { title: { text: 'Y' }, scaleanchor: "x", scaleratio: 1 };
    }

    const loadPlotlyAndRender = () => {
      const Plotly = (window as any).Plotly;
      if (Plotly && plotDivRef.current) {
        setLoading(false);
        Plotly.newPlot(plotDivRef.current, [trace], layout, { displayModeBar: false, responsive: true });
      }
    };

    if (!(window as any).Plotly) {
      if (!document.getElementById('plotly-script')) {
        const script = document.createElement('script');
        script.id = 'plotly-script';
        script.src = 'https://cdn.plot.ly/plotly-2.32.0.min.js';
        script.async = true;
        script.onload = loadPlotlyAndRender;
        document.body.appendChild(script);
      } else {
        const script = document.getElementById('plotly-script') as HTMLScriptElement;
        script.addEventListener('load', loadPlotlyAndRender);
      }
    } else {
      loadPlotlyAndRender();
    }

    return () => {
      const Plotly = (window as any).Plotly;
      if (plotDivRef.current && Plotly) {
        Plotly.purge(plotDivRef.current);
      }
    };
  }, [nodes, is3D, tMin, tMax, title]);

  return (
    <div style={{ width: '100%', height: '400px', borderRadius: '12px', overflow: 'hidden', background: '#fff', position: 'relative' }}>
      {loading && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-secondary)', zIndex: 10 }}>
          Loading visualizer...
        </div>
      )}
      <div ref={plotDivRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
