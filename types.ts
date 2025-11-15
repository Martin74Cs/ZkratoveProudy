export enum ElementType {
  SOURCE = 'SOURCE',
  TRANSFORMER = 'TRANSFORMER',
  LINE = 'LINE',
  MOTOR = 'MOTOR',
  GENERATOR = 'GENERATOR',
}

export interface ElementBase {
  id: string;
  type: ElementType;
  parentId: string | null;
}

export interface SourceElement extends ElementBase {
  type: ElementType.SOURCE;
  parentId: null; // Source is always the root
  shortCircuitPower: number; // S_k" [MVA]
  voltage: number; // U_n [kV]
  rxRatio: number; // R/X
}

export interface TransformerElement extends ElementBase {
  type: ElementType.TRANSFORMER;
  ratedPower: number; // S_r [kVA]
  primaryVoltage: number; // U_1n [kV]
  secondaryVoltage: number; // U_2n [kV]
  shortCircuitVoltage: number; // u_k [%]
  copperLosses: number; // P_k [kW]
}

export interface LineElement extends ElementBase {
  type: ElementType.LINE;
  length: number; // [km]
  resistancePerKm: number; // R' [Ohm/km]
  reactancePerKm: number; // X' [Ohm/km]
  parallelCables: number;
}

export interface MotorElement extends ElementBase {
    type: ElementType.MOTOR;
    ratedPower: number; // P_r [kW]
    ratedVoltage: number; // U_n [kV]
    startingCurrentFactor: number; // k = I_start / I_n
    powerFactor: number; // cos(phi)
    efficiency: number; // eta (0-1)
}

export interface GeneratorElement extends ElementBase {
    type: ElementType.GENERATOR;
    ratedPower: number; // S_r [MVA]
    ratedVoltage: number; // U_n [kV]
    subtransientReactance: number; // x_d" [%]
    rxRatio: number; // R/X
}


export type NetworkElement = SourceElement | TransformerElement | LineElement | MotorElement | GeneratorElement;

export interface Impedance {
  R: number; // [Ohm]
  X: number; // [Ohm]
}

export interface Admittance {
    G: number; // [S]
    B: number; // [S]
}

export interface CalculationResult {
  totalImpedance: Impedance;
  totalImpedanceMagnitude: number; // |Z_k| [Ohm]
  symmetricalShortCircuitCurrent: number; // I_k" [kA]
  peakShortCircuitCurrent: number; // i_p [kA]
  rxRatio: number; // R/X
  kappa: number;
  faultLocationName: string;
  referenceVoltage: number; // U_n [kV]
  letThroughEnergy: number; // I²t [kA²s]
  shortCircuitPower: number; // S_k" [MVA]
}