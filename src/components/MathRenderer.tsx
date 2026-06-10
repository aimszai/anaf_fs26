import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  math: string;
  block?: boolean;
}

export default function MathRenderer({ math, block = false }: MathRendererProps) {
  if (block) {
    return <BlockMath math={math} renderError={(error) => <span className="text-red-500">{error.message}</span>} />;
  }
  return <InlineMath math={math} renderError={(error) => <span className="text-red-500">{error.message}</span>} />;
}
