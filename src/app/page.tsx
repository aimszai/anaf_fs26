'use client';

import { useState } from 'react';
import ParametricCurves from '@/components/ParametricCurves';
import DifferentialEquations from '@/components/DifferentialEquations';
import LagrangeMultipliers from '@/components/LagrangeMultipliers';
import ComplexNumbers from '@/components/ComplexNumbers';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'curves' | 'ode' | 'lagrange' | 'complex'>('complex');

  return (
    <div className="page-container animate-fade-in">
      <h1 className="page-title">System für Computeralgebra und numerische Mathematik</h1>
      <p className="page-subtitle">Step-by-step solutions for advanced mathematics.</p>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveTab('curves')}
          style={{
            padding: '8px 16px',
            background: activeTab === 'curves' ? 'var(--accent-color)' : 'transparent',
            color: activeTab === 'curves' ? '#fff' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}
        >
          Parametric Curves
        </button>
        <button 
          onClick={() => setActiveTab('ode')}
          style={{
            padding: '8px 16px',
            background: activeTab === 'ode' ? 'var(--accent-color)' : 'transparent',
            color: activeTab === 'ode' ? '#fff' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}
        >
          Differential Equations
        </button>
        <button 
          onClick={() => setActiveTab('lagrange')}
          style={{
            padding: '8px 16px',
            background: activeTab === 'lagrange' ? 'var(--accent-color)' : 'transparent',
            color: activeTab === 'lagrange' ? '#fff' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}
        >
          Lagrange Multipliers
        </button>
        <button 
          onClick={() => setActiveTab('complex')}
          style={{
            padding: '8px 16px',
            background: activeTab === 'complex' ? 'var(--accent-color)' : 'transparent',
            color: activeTab === 'complex' ? '#fff' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}
        >
          Komplexe Zahlen
        </button>
      </div>

      {activeTab === 'curves' && (
        <ErrorBoundary>
          <ParametricCurves />
        </ErrorBoundary>
      )}
      {activeTab === 'ode' && <DifferentialEquations />}
      {activeTab === 'lagrange' && (
        <ErrorBoundary>
          <LagrangeMultipliers />
        </ErrorBoundary>
      )}
      {activeTab === 'complex' && (
        <ErrorBoundary>
          <ComplexNumbers />
        </ErrorBoundary>
      )}
    </div>
  );
}
