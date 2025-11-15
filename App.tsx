import React, { useState, useCallback } from 'react';
import { NetworkElement, ElementType, CalculationResult } from './types';
import { getNewElement } from './constants';
import { calculateShortCircuit } from './services/calculationService';
import { printReport } from './services/pdfExportService';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';
import { FormulaIcon, PrintIcon } from './components/icons';
import { v4 as uuidv4 } from 'uuid';
import NetworkNode from './components/NetworkNode';
import FormulasModal from './components/FormulasModal';

function App() {
  const rootId = uuidv4();
  const transformerId = uuidv4();
  const [elements, setElements] = useState<NetworkElement[]>([
    { ...getNewElement(ElementType.SOURCE, null), id: rootId },
    { ...getNewElement(ElementType.TRANSFORMER, rootId), id: transformerId },
  ]);
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isFormulasModalOpen, setIsFormulasModalOpen] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const addElement = useCallback((type: ElementType, parentId: string) => {
    setElements(prev => [...prev, getNewElement(type, parentId)]);
  }, []);

  const removeElement = useCallback((id: string) => {
    setElements(prev => {
      const idsToRemove = new Set<string>([id]);
      let changed = true;
      while (changed) {
        changed = false;
        const currentSize = idsToRemove.size;
        prev.forEach(el => {
          if (el.parentId && idsToRemove.has(el.parentId)) {
            idsToRemove.add(el.id);
          }
        });
        if (idsToRemove.size > currentSize) {
          changed = true;
        }
      }
      return prev.filter(el => !idsToRemove.has(el.id));
    });
    setResults(null);
  }, []);

  const updateElement = useCallback((updatedElement: NetworkElement) => {
    setElements(prev => prev.map(el => (el.id === updatedElement.id ? updatedElement : el)));
  }, []);

  const handleCalculate = useCallback((faultElementId: string) => {
    const calculationResult = calculateShortCircuit(elements, faultElementId);
    setResults(calculationResult);
  }, [elements]);
  
  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    try {
      printReport(elements);
    } catch (error: any) {
      console.error("Chyba při generování protokolu:", error);
      alert(error.message || "Nastala chyba při generování protokolu. Zkontrolujte prosím konzoli pro více detailů.");
    } finally {
      setIsPrinting(false);
    }
  }, [elements]);

  const rootElements = elements.filter(el => el.parentId === null);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header>
        <div className="flex justify-center items-center gap-4 mt-4">
          <button 
            onClick={() => setIsFormulasModalOpen(true)}
            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-cyan-300 font-semibold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            <FormulaIcon /> Zobrazit vzorce
          </button>
          <button 
            onClick={handlePrint}
            disabled={isPrinting}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-wait"
          >
            <PrintIcon /> {isPrinting ? 'Generuji...' : 'Vytisknout protokol'}
          </button>
        </div>
      </Header>

      <main className="flex-grow container mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Network Editor */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-6 flex flex-col gap-6">
          <h2 className="text-2xl font-bold text-cyan-400 border-b-2 border-cyan-400/30 pb-3">Struktura sítě</h2>
          <div className="space-y-4">
            {rootElements.map(el => (
              <NetworkNode
                key={el.id}
                element={el}
                allElements={elements}
                onUpdate={updateElement}
                onRemove={removeElement}
                onAddChild={addElement}
                onCalculate={handleCalculate}
                level={0}
              />
            ))}
          </div>
        </div>
        
        {/* Right Column: Results */}
        <div className="sticky top-6">
            <ResultsDisplay results={results} />
        </div>
      </main>
      
      {isFormulasModalOpen && <FormulasModal onClose={() => setIsFormulasModalOpen(false)} />}
    </div>
  );
}

export default App;