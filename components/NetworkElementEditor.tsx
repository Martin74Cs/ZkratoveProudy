import React from 'react';
import { NetworkElement, ElementType, SourceElement, TransformerElement, LineElement, MotorElement, GeneratorElement } from '../types';
import { CABLE_PRESETS } from '../constants';

interface NetworkElementEditorProps {
  element: NetworkElement;
  onUpdate: (element: NetworkElement) => void;
  parentVoltage?: number;
}

const InputField: React.FC<{ label: string; unit: string; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, name: string; disabled?: boolean }> = ({ label, unit, value, onChange, name, disabled = false }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-center">
    <label htmlFor={name} className="text-sm font-medium text-gray-300">{label}</label>
    <div className="relative">
      <input
        id={name}
        name={name}
        type="number"
        step="any"
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full bg-gray-700/50 border border-gray-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all disabled:bg-gray-800/60 disabled:cursor-not-allowed"
      />
      <span className="absolute inset-y-0 right-3 flex items-center text-gray-400 text-sm">{unit}</span>
    </div>
  </div>
);

const SelectField: React.FC<{ label: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, name: string, options: {value: string, label: string}[] }> = ({ label, value, onChange, name, options }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-center">
        <label htmlFor={name} className="text-sm font-medium text-gray-300">{label}</label>
        <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            className="w-full bg-gray-700/50 border border-gray-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all"
        >
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);


const NetworkElementEditor: React.FC<NetworkElementEditorProps> = ({ element, onUpdate, parentVoltage }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onUpdate({ ...element, [name]: parseFloat(value) || 0 });
  };

  const handleCableSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selectedCable = CABLE_PRESETS.find(c => c.name === e.target.value);
      if (selectedCable && selectedCable.name !== 'Vlastní') {
          onUpdate({ 
              ...(element as LineElement),
              resistancePerKm: selectedCable.r,
              reactancePerKm: selectedCable.x,
          });
      }
  };


  const renderFields = () => {
    switch (element.type) {
      case ElementType.SOURCE:
        const source = element as SourceElement;
        return (
          <>
            <InputField label="Zkratový výkon soustavy" unit="MVA" value={source.shortCircuitPower} onChange={handleChange} name="shortCircuitPower" />
            <InputField label="Napětí soustavy" unit="kV" value={source.voltage} onChange={handleChange} name="voltage" />
            <InputField label="Poměr R/X" unit="" value={source.rxRatio} onChange={handleChange} name="rxRatio" />
          </>
        );
      case ElementType.TRANSFORMER:
        const transformer = element as TransformerElement;
        return (
          <>
            <InputField label="Jmenovitý výkon" unit="kVA" value={transformer.ratedPower} onChange={handleChange} name="ratedPower" />
            <InputField label="Primární napětí" unit="kV" value={transformer.primaryVoltage} onChange={handleChange} name="primaryVoltage" />
            <InputField label="Sekundární napětí" unit="kV" value={transformer.secondaryVoltage} onChange={handleChange} name="secondaryVoltage" />
            <InputField label="Napětí nakrátko" unit="%" value={transformer.shortCircuitVoltage} onChange={handleChange} name="shortCircuitVoltage" />
            <InputField label="Ztráty nakrátko" unit="kW" value={transformer.copperLosses} onChange={handleChange} name="copperLosses" />
          </>
        );
      case ElementType.LINE:
        const line = element as LineElement;
        const currentCablePreset = CABLE_PRESETS.find(c => c.r === line.resistancePerKm && c.x === line.reactancePerKm)?.name || 'Vlastní';
        return (
          <>
            <SelectField
                label="Typ kabelu"
                name="cableType"
                value={currentCablePreset}
                onChange={handleCableSelect}
                options={CABLE_PRESETS.map(c => ({value: c.name, label: c.name}))}
            />
            <InputField label="Délka" unit="km" value={line.length} onChange={handleChange} name="length" />
            <InputField label="Rezistance" unit="Ω/km" value={line.resistancePerKm} onChange={handleChange} name="resistancePerKm" />
            <InputField label="Reaktance" unit="Ω/km" value={line.reactancePerKm} onChange={handleChange} name="reactancePerKm" />
            <InputField label="Počet paralelních kabelů" unit="ks" value={line.parallelCables} onChange={handleChange} name="parallelCables" />
          </>
        );
      case ElementType.MOTOR:
        const motor = element as MotorElement;
        return (
            <>
                <InputField label="Jmenovitý výkon" unit="kW" value={motor.ratedPower} onChange={handleChange} name="ratedPower" />
                <InputField 
                  label="Jmenovité napětí"
                  unit="kV"
                  value={motor.ratedVoltage}
                  onChange={handleChange}
                  name="ratedVoltage"
                  disabled={true}
                />
                <InputField label="Násobek záběrného proudu" unit="k" value={motor.startingCurrentFactor} onChange={handleChange} name="startingCurrentFactor" />
                <InputField label="Účiník cos(φ)" unit="" value={motor.powerFactor} onChange={handleChange} name="powerFactor" />
                <InputField label="Účinnost η" unit="(0-1)" value={motor.efficiency} onChange={handleChange} name="efficiency" />
            </>
        );
      case ElementType.GENERATOR:
        const generator = element as GeneratorElement;
        return (
            <>
                <InputField label="Jmenovitý výkon" unit="MVA" value={generator.ratedPower} onChange={handleChange} name="ratedPower" />
                <InputField label="Jmenovité napětí" unit="kV" value={generator.ratedVoltage} onChange={handleChange} name="ratedVoltage" />
                <InputField label="Subtransientní reaktance x_d''" unit="%" value={generator.subtransientReactance} onChange={handleChange} name="subtransientReactance" />
                <InputField label="Poměr R/X" unit="" value={generator.rxRatio} onChange={handleChange} name="rxRatio" />
            </>
        );
      default:
        return null;
    }
  };

  return (
      <div className="space-y-3">
        {renderFields()}
      </div>
  );
};

export default NetworkElementEditor;