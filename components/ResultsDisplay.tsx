import React from 'react';
import { CalculationResult } from '../types';

interface ResultsDisplayProps {
  results: CalculationResult | null;
}

const ResultRow: React.FC<{ label: string; value: string | number; unit: string; highlight?: boolean }> = ({ label, value, unit, highlight = false }) => (
  <div className="flex justify-between items-baseline py-3 border-b border-gray-700 last:border-b-0">
    <span className="text-gray-400">{label}</span>
    <span className={`${highlight ? 'text-2xl text-cyan-400' : 'text-lg text-white'} font-bold`}>
      {typeof value === 'number' ? value.toFixed(3) : value}
      <span className={`ml-2 text-sm font-normal ${highlight ? 'text-cyan-500' : 'text-gray-400'}`}>{unit}</span>
    </span>
  </div>
);


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results }) => {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-6">
      <div className="flex justify-between items-center border-b-2 border-cyan-400/30 pb-3 mb-4">
        <h2 className="text-2xl font-bold text-cyan-400">
          Výsledky výpočtu
        </h2>
      </div>

      {results ? (
        <div>
          <div className="mb-4">
            <ResultRow label="Místo poruchy" value={results.faultLocationName} unit="" />
            <ResultRow label="Napěťová hladina" value={results.referenceVoltage} unit="kV" />
          </div>
          
          <div className="space-y-2">
            <ResultRow label="Zkratový výkon" value={results.shortCircuitPower} unit="MVA" highlight />
            <ResultRow label="Rázový zkratový proud" value={results.peakShortCircuitCurrent} unit="kA" highlight />
            <ResultRow label="Počáteční souměrný zkratový proud" value={results.symmetricalShortCircuitCurrent} unit="kA" highlight />
            <div className="pt-4 mt-4 border-t border-gray-700">
              <h3 className="text-md font-semibold text-gray-300 mb-2">Doplňující informace</h3>
              <ResultRow label="Celková impedance Zk" value={results.totalImpedanceMagnitude * 1000} unit="mΩ" />
              <ResultRow label="Celková rezistance Rk" value={results.totalImpedance.R * 1000} unit="mΩ" />
              <ResultRow label="Celková reaktance Xk" value={results.totalImpedance.X * 1000} unit="mΩ" />
              <ResultRow label="Poměr R/X" value={results.rxRatio} unit="" />
              <ResultRow label="Faktor rázového proudu κ" value={results.kappa} unit="" />
              <ResultRow label="Měrná propustná energie (I²t)" value={results.letThroughEnergy} unit="kA²s" />
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-400">
            Pro zobrazení výsledků vyberte místo poruchy v síti a stiskněte tlačítko "Vypočítat zkrat".
          </p>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;