import { NetworkElement, ElementType, Impedance, CalculationResult, SourceElement, TransformerElement, LineElement, MotorElement, GeneratorElement, Admittance } from '../types';
import { VOLTAGE_FACTOR, ELEMENT_LABELS, SHORT_CIRCUIT_DURATION_S } from '../constants';

// --- Impedance Calculation for individual elements ---
const calculateSourceImpedance = (element: SourceElement): Impedance => {
  const { shortCircuitPower, voltage, rxRatio } = element;
  if (shortCircuitPower <= 0) return { R: 0, X: 0 };
  const Z_q = (voltage * 1000) ** 2 / (shortCircuitPower * 1_000_000);
  const X_q = Z_q / Math.sqrt(1 + rxRatio ** 2);
  const R_q = X_q * rxRatio;
  return { R: R_q, X: X_q };
};

const calculateTransformerImpedance = (element: TransformerElement): Impedance => {
  const { ratedPower, secondaryVoltage, shortCircuitVoltage, copperLosses } = element;
  if (ratedPower <= 0) return { R: 0, X: 0 };
  const Un_V = secondaryVoltage * 1000;
  const Sr_VA = ratedPower * 1000;
  const Pk_W = copperLosses * 1000;
  const R_t = Pk_W * (Un_V ** 2) / (Sr_VA ** 2);
  const Z_t = (shortCircuitVoltage / 100) * (Un_V ** 2) / Sr_VA;
  const X_t = Math.sqrt(Math.max(0, Z_t ** 2 - R_t ** 2));
  return { R: R_t, X: X_t };
};

const calculateLineImpedance = (element: LineElement): Impedance => {
  const { length, resistancePerKm, reactancePerKm, parallelCables } = element;
  if (parallelCables <= 0) return { R: Infinity, X: Infinity };
  return {
    R: (length * resistancePerKm) / parallelCables,
    X: (length * reactancePerKm) / parallelCables,
  };
};

const calculateMotorImpedance = (element: MotorElement): Impedance => {
    const { ratedPower, ratedVoltage, startingCurrentFactor, powerFactor, efficiency } = element;
    if (ratedPower <= 0 || startingCurrentFactor <= 0) return { R: 0, X:0 };

    const Pr_W = ratedPower * 1000;
    const Un_V = ratedVoltage * 1000;

    const In_A = Pr_W / (Math.sqrt(3) * Un_V * powerFactor * efficiency);
    const Istart_A = In_A * startingCurrentFactor;

    if (Istart_A <= 0) return { R: 0, X: 0};

    const Z_m = Un_V / (Math.sqrt(3) * Istart_A);
    const rxRatio = 0.42; // Typical R/X ratio for LV motors
    const X_m = Z_m / Math.sqrt(1 + rxRatio ** 2);
    const R_m = X_m * rxRatio;

    return { R: R_m, X: X_m };
}

const calculateGeneratorImpedance = (element: GeneratorElement): Impedance => {
    const { ratedPower, ratedVoltage, subtransientReactance, rxRatio } = element;
    if (ratedPower <= 0) return { R: 0, X: 0 };
    const Un_V = ratedVoltage * 1000;
    const Sr_VA = ratedPower * 1_000_000;
    const Z_g = (subtransientReactance / 100) * (Un_V**2) / Sr_VA;
    const X_g = Z_g / Math.sqrt(1 + rxRatio**2);
    const R_g = X_g * rxRatio;
    return { R: R_g, X: X_g };
};


// --- Admittance/Impedance Helpers ---
const impedanceToAdmittance = (z: Impedance): Admittance => {
    const den = z.R ** 2 + z.X ** 2;
    if (den === 0) return { G: 0, B: 0 };
    return { G: z.R / den, B: -z.X / den };
};

const admittanceToImpedance = (y: Admittance): Impedance => {
    const den = y.G ** 2 + y.B ** 2;
    if (den === 0) return { R: Infinity, X: Infinity };
    return { R: y.G / den, X: -y.B / den };
};

// --- Main Calculation Logic ---
export const calculateShortCircuit = (elements: NetworkElement[], faultElementId: string): CalculationResult | null => {
  const faultElement = elements.find(el => el.id === faultElementId);
  if (!faultElement) return null;

  const elementsById = new Map(elements.map(el => [el.id, el]));
  
  const getElementVoltage = (el: NetworkElement): number => {
      switch(el.type){
          case ElementType.SOURCE: return el.voltage;
          case ElementType.TRANSFORMER: return el.secondaryVoltage;
          case ElementType.LINE:
            const parent = elementsById.get(el.parentId!);
            return parent ? getElementVoltage(parent) : 0;
          case ElementType.MOTOR: return el.ratedVoltage;
          case ElementType.GENERATOR: return el.ratedVoltage;
          default: return 0;
      }
  }
  
  const referenceVoltageKV = getElementVoltage(faultElement);
  if (referenceVoltageKV <= 0) return null;

  const getPathToRoot = (startId: string): NetworkElement[] => {
    const path: NetworkElement[] = [];
    let current = elementsById.get(startId);
    while (current) {
      path.unshift(current);
      current = current.parentId ? elementsById.get(current.parentId) : undefined;
    }
    return path;
  };
  
  const calculatePathImpedance = (path: NetworkElement[]): Impedance => {
    let totalImpedance: Impedance = { R: 0, X: 0 };
    
    for (const el of path) {
        let elImpedance: Impedance = {R: 0, X: 0};
        let elVoltage: number = 0;

        switch(el.type) {
            case ElementType.SOURCE:
                elImpedance = calculateSourceImpedance(el);
                elVoltage = el.voltage;
                break;
            case ElementType.TRANSFORMER:
                elImpedance = calculateTransformerImpedance(el);
                // The impedance is calculated referred to the secondary side.
                elVoltage = el.secondaryVoltage;
                break;
            case ElementType.LINE:
                elImpedance = calculateLineImpedance(el);
                const parent = elements.find(p => p.id === el.parentId);
                elVoltage = parent ? getElementVoltage(parent) : referenceVoltageKV;
                break;
        }

        if (elVoltage !== referenceVoltageKV && elVoltage > 0) {
            const ratioSq = (referenceVoltageKV / elVoltage) ** 2;
            elImpedance = { R: elImpedance.R * ratioSq, X: elImpedance.X * ratioSq };
        }
        totalImpedance = { R: totalImpedance.R + elImpedance.R, X: totalImpedance.X + elImpedance.X };
    }
    return totalImpedance;
  }

  let totalAdmittance: Admittance = { G: 0, B: 0 };
  const gridPathToFault = getPathToRoot(faultElementId);

  // 1. Grid contribution
  const sourceElement = gridPathToFault[0];
  if(sourceElement && sourceElement.type === ElementType.SOURCE){
      const sourceImpedance = calculateSourceImpedance(sourceElement);
      const ratioSq = (referenceVoltageKV / sourceElement.voltage) ** 2;
      const referredSourceImpedance = { R: sourceImpedance.R * ratioSq, X: sourceImpedance.X * ratioSq };
      
      // FIX: Include the fault element itself in the path impedance calculation.
      const pathImpedanceFromSource = calculatePathImpedance(gridPathToFault.slice(1));
      const totalGridImpedance = {R: referredSourceImpedance.R + pathImpedanceFromSource.R, X: referredSourceImpedance.X + pathImpedanceFromSource.X};
      totalAdmittance = impedanceToAdmittance(totalGridImpedance);
  }
  
  // 2. Motors & Generators contribution
  const contributingElements = elements.filter(
    el => el.type === ElementType.MOTOR || el.type === ElementType.GENERATOR
  );

  for (const contributor of contributingElements) {
      let contributorImpedance: Impedance;
      if (contributor.type === ElementType.MOTOR) {
          contributorImpedance = calculateMotorImpedance(contributor as MotorElement);
      } else {
          contributorImpedance = calculateGeneratorImpedance(contributor as GeneratorElement);
      }

      const contributorPath = getPathToRoot(contributor.id);
      
      let commonAncestorIndex = -1;
      for (let i = 0; i < Math.min(contributorPath.length, gridPathToFault.length); i++) {
        if (contributorPath[i].id === gridPathToFault[i].id) {
          commonAncestorIndex = i;
        } else {
          break;
        }
      }
      if(commonAncestorIndex === -1) continue;

      const pathFromAncestorToContributor = contributorPath.slice(commonAncestorIndex + 1);
      const pathFromAncestorToFault = gridPathToFault.slice(commonAncestorIndex + 1);
      
      const impedanceToContributor = calculatePathImpedance(pathFromAncestorToContributor.slice(0, -1));
      // FIX: Include all elements up to the fault location from the common ancestor.
      const impedanceToFault = calculatePathImpedance(pathFromAncestorToFault);

      const totalBranchImpedance = {
          R: contributorImpedance.R + impedanceToContributor.R + impedanceToFault.R,
          X: contributorImpedance.X + impedanceToContributor.X + impedanceToFault.X
      };

      const contributorAdmittance = impedanceToAdmittance(totalBranchImpedance);
      totalAdmittance = { G: totalAdmittance.G + contributorAdmittance.G, B: totalAdmittance.B + contributorAdmittance.B };
  }

  const totalImpedance = admittanceToImpedance(totalAdmittance);
  const { R, X } = totalImpedance;
  if (X <= 0 || !isFinite(R)) return null;

  const totalImpedanceMagnitude = Math.sqrt(R ** 2 + X ** 2);
  const rxRatio = R / X;
  const symmetricalShortCircuitCurrent = (VOLTAGE_FACTOR * referenceVoltageKV) / (Math.sqrt(3) * totalImpedanceMagnitude);
  const kappa = 1.02 + 0.98 * Math.exp(-3 * rxRatio);
  const peakShortCircuitCurrent = kappa * Math.sqrt(2) * symmetricalShortCircuitCurrent;
  const faultLocationName = ELEMENT_LABELS[faultElement.type];
  const letThroughEnergy = symmetricalShortCircuitCurrent ** 2 * SHORT_CIRCUIT_DURATION_S;
  const shortCircuitPower = Math.sqrt(3) * referenceVoltageKV * symmetricalShortCircuitCurrent;

  return { 
      totalImpedance, 
      totalImpedanceMagnitude, 
      symmetricalShortCircuitCurrent, 
      peakShortCircuitCurrent, 
      rxRatio, 
      kappa, 
      faultLocationName,
      referenceVoltage: referenceVoltageKV,
      letThroughEnergy,
      shortCircuitPower,
    };
};