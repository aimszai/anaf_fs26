'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './ExpandableStep.module.css';

interface ExpandableStepProps {
  title: string;
  points?: string;
  mainMath: React.ReactNode;
  children: React.ReactNode;
}

export default function ExpandableStep({ title, points, mainMath, children }: ExpandableStepProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.container}>
      <div 
        className={styles.header} 
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
      >
        <div className={styles.titleSection}>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <span className={styles.title}>{title}</span>
            {points && <span className={styles.points}>{points}</span>}
          </div>
          <div>{mainMath}</div>
        </div>
        <ChevronDown className={`${styles.icon} ${isOpen ? styles.iconOpen : ''}`} size={20} />
      </div>
      <div className={`${styles.contentWrapper} ${isOpen ? styles.contentWrapperOpen : ''}`}>
        <div className={styles.content}>
          <div className={styles.contentInner}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
