import { ElementType, SourceElement, TransformerElement, LineElement, MotorElement, GeneratorElement } from './types';
import { v4 as uuidv4 } from 'uuid';

export const ELEMENT_LABELS: Record<ElementType, string> = {
  [ElementType.SOURCE]: 'Napájecí soustava',
  [ElementType.TRANSFORMER]: 'Transformátor',
  [ElementType.LINE]: 'Vedení (kabel)',
  [ElementType.MOTOR]: 'Motor',
  [ElementType.GENERATOR]: 'Generátor',
};

export const CABLE_PRESETS = [
    { name: 'Vlastní', r: 0, x: 0 },
    // CYKY values from https://nkt.widen.net/content/cc9ra3ugi4/pdf/Datasheet_1_CYKY_CS_12183.pdf
    { name: 'CYKY 4x50', r: 0.387, x: 0.080 },
    { name: 'CYKY 4x70', r: 0.268, x: 0.078 },
    { name: 'CYKY 4x95', r: 0.193, x: 0.076 },
    { name: 'CYKY 4x120', r: 0.153, x: 0.075 },
    { name: 'CYKY 4x150', r: 0.124, x: 0.075 },
    { name: 'CYKY 4x185', r: 0.0991, x: 0.074 },
    { name: 'CYKY 4x240', r: 0.0754, x: 0.073 },
    // AYKY values from https://nkt.widen.net/content/4v74hn89ux/pdf/Datasheet_1_AYKY_CS_10182.pdf
    { name: 'AYKY 4x50', r: 0.641, x: 0.080 },
    { name: 'AYKY 4x70', r: 0.443, x: 0.078 },
    { name: 'AYKY 4x95', r: 0.320, x: 0.076 },
    { name: 'AYKY 4x120', r: 0.253, x: 0.075 },
    { name: 'AYKY 4x150', r: 0.206, x: 0.075 },
    { name: 'AYKY 4x185', r: 0.164, x: 0.074 },
    { name: 'AYKY 4x240', r: 0.125, x: 0.073 },
];

export const DEFAULT_SOURCE: Omit<SourceElement, 'id' | 'parentId'> = {
  type: ElementType.SOURCE,
  shortCircuitPower: 500, // MVA
  voltage: 22, // kV
  rxRatio: 0.1,
};

export const DEFAULT_TRANSFORMER: Omit<TransformerElement, 'id' | 'parentId'> = {
  type: ElementType.TRANSFORMER,
  ratedPower: 1000, // kVA
  primaryVoltage: 22, // kV
  secondaryVoltage: 0.4, // kV
  shortCircuitVoltage: 4, // %
  copperLosses: 6.2, // kW
};

export const DEFAULT_LINE: Omit<LineElement, 'id' | 'parentId'> = {
  type: ElementType.LINE,
  length: 0.1, // km
  resistancePerKm: 0.124, // Ohm/km (e.g., CYKY 4x150)
  reactancePerKm: 0.075, // Ohm/km (e.g., CYKY 4x150)
  parallelCables: 1,
};

export const DEFAULT_MOTOR: Omit<MotorElement, 'id' | 'parentId'> = {
    type: ElementType.MOTOR,
    ratedPower: 90, // kW
    ratedVoltage: 0.4, // kV
    startingCurrentFactor: 7,
    powerFactor: 0.85,
    efficiency: 0.92,
};

export const DEFAULT_GENERATOR: Omit<GeneratorElement, 'id' | 'parentId'> = {
    type: ElementType.GENERATOR,
    ratedPower: 2, // MVA
    ratedVoltage: 0.4, // kV
    subtransientReactance: 12, // %
    rxRatio: 0.15, // typical
};


export const VOLTAGE_FACTOR = 1.05; // c for low voltage < 1kV
export const SHORT_CIRCUIT_DURATION_S = 1.0; // [s] T_k for thermal calculation

export const getNewElement = (type: ElementType, parentId: string | null) => {
  const id = uuidv4();
  switch (type) {
    case ElementType.SOURCE:
      return { ...DEFAULT_SOURCE, id, parentId: null };
    case ElementType.TRANSFORMER:
      return { ...DEFAULT_TRANSFORMER, id, parentId };
    case ElementType.LINE:
      return { ...DEFAULT_LINE, id, parentId };
    case ElementType.MOTOR:
      return { ...DEFAULT_MOTOR, id, parentId };
    case ElementType.GENERATOR:
      return { ...DEFAULT_GENERATOR, id, parentId };
    default:
      throw new Error('Unknown element type');
  }
};