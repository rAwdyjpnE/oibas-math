import React from 'react';
import type { LabId } from '../../types/course';
import { BasisVectorLab } from './BasisVectorLab';
import { VennDiagramLab } from './VennDiagramLab';
import { AnalyticGeomLab } from './AnalyticGeomLab';
import { CalculusGraphLab } from './CalculusGraphLab';

interface MathLabHostProps {
  labId: LabId;
}

export const MathLabHost: React.FC<MathLabHostProps> = ({ labId }) => {
  const renderLab = () => {
    switch (labId) {
      case 'basis-vector':
        return <BasisVectorLab />;
      case 'venn-sets':
        return <VennDiagramLab />;
      case 'analytic-geom':
        return <AnalyticGeomLab />;
      case 'calculus-graph':
        return <CalculusGraphLab />;
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#171A23] sm:p-5">
      {renderLab()}
    </div>
  );
};
