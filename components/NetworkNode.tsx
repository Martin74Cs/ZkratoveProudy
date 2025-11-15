import React, { useMemo, useEffect } from 'react';
import { NetworkElement, ElementType, SourceElement, TransformerElement } from '../types';
import { ELEMENT_LABELS } from '../constants';
import NetworkElementEditor from './NetworkElementEditor';
import { TrashIcon, PlusIcon, CalculatorIcon, MotorIcon, GeneratorIcon } from './icons';

interface NetworkNodeProps {
  element: NetworkElement;
  allElements: NetworkElement[];
  onUpdate: (element: NetworkElement) => void;
  onRemove: (id: string) => void;
  onAddChild: (type: ElementType, parentId: string) => void;
  onCalculate: (faultElementId: string) => void;
  level: number;
}

const BORDER_COLORS = [
  'border-cyan-600/70',
  'border-indigo-600/70',
  'border-purple-600/70',
  'border-pink-600/70',
  'border-yellow-600/70',
];

const getElementVoltage = (el: NetworkElement, allElements: NetworkElement[]): number => {
    switch(el.type){
        case ElementType.SOURCE: return (el as SourceElement).voltage;
        case ElementType.TRANSFORMER: return (el as TransformerElement).secondaryVoltage;
        case ElementType.LINE:
        case ElementType.MOTOR:
        case ElementType.GENERATOR:
            const parent = allElements.find(p => p.id === el.parentId);
            return parent ? getElementVoltage(parent, allElements) : 0;
        default: return 0;
    }
}


const NetworkNode: React.FC<NetworkNodeProps> = ({ element, allElements, onUpdate, onRemove, onAddChild, onCalculate, level }) => {
  const children = allElements.filter(el => el.parentId === element.id);

  const canHaveChildren = element.type === ElementType.TRANSFORMER || element.type === ElementType.LINE || element.type === ElementType.SOURCE;
  const borderColor = BORDER_COLORS[level % BORDER_COLORS.length];

  const parentVoltage = useMemo(() => {
    if (!element.parentId) return undefined;
    const parent = allElements.find(e => e.id === element.parentId);
    return parent ? getElementVoltage(parent, allElements) : undefined;
  }, [element.parentId, allElements]);

  useEffect(() => {
    if (element.type === ElementType.MOTOR && parentVoltage && element.ratedVoltage !== parentVoltage) {
      onUpdate({ ...element, ratedVoltage: parentVoltage });
    }
  }, [element, parentVoltage, onUpdate]);


  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 transition-all duration-300 hover:border-cyan-500/50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-cyan-300">{ELEMENT_LABELS[element.type]}</h3>
        {element.type !== ElementType.SOURCE && (
          <button
            onClick={() => onRemove(element.id)}
            className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-500/10"
            title="Odstranit prvek a jeho větev"
          >
            <TrashIcon />
          </button>
        )}
      </div>

      <NetworkElementEditor 
        element={element}
        onUpdate={onUpdate}
        parentVoltage={parentVoltage}
      />

      <div className="flex flex-wrap gap-2 pt-4 mt-4 border-t border-gray-700/50">
        {canHaveChildren && (
          <>
            <button onClick={() => onAddChild(ElementType.TRANSFORMER, element.id)} title="Přidat transformátor" className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-200 transform hover:scale-105">
              <PlusIcon /> T
            </button>
            <button onClick={() => onAddChild(ElementType.LINE, element.id)} title="Přidat vedení" className="flex items-center gap-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-200 transform hover:scale-105">
              <PlusIcon /> V
            </button>
            <button onClick={() => onAddChild(ElementType.MOTOR, element.id)} title="Přidat motor" className="flex items-center gap-2 text-sm bg-teal-600 hover:bg-teal-500 text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-200 transform hover:scale-105">
              <MotorIcon /> M
            </button>
             <button onClick={() => onAddChild(ElementType.GENERATOR, element.id)} title="Přidat generátor" className="flex items-center gap-2 text-sm bg-yellow-600 hover:bg-yellow-500 text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-200 transform hover:scale-105">
              <GeneratorIcon /> G
            </button>
          </>
        )}
        {element.type !== ElementType.SOURCE && (
            <button 
                onClick={() => onCalculate(element.id)}
                className="flex items-center gap-2 text-sm bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-1.5 px-3 rounded-md transition-all duration-200 transform hover:scale-105 ml-auto"
                title="Vypočítat zkrat v tomto místě"
            >
                <CalculatorIcon /> Vypočítat zde
            </button>
        )}
      </div>

      {children.length > 0 && (
        <div className={`mt-4 pl-4 border-l-4 ${borderColor} space-y-4`}>
          {children.map(child => (
            <NetworkNode
              key={child.id}
              element={child}
              allElements={allElements}
              onUpdate={onUpdate}
              onRemove={onRemove}
              onAddChild={onAddChild}
              onCalculate={onCalculate}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NetworkNode;