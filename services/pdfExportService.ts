import { NetworkElement, ElementType, SourceElement, TransformerElement, LineElement, MotorElement, GeneratorElement, CalculationResult } from '../types';
import { ELEMENT_LABELS } from '../constants';
import { calculateShortCircuit } from './calculationService';

const getStyles = (): string => `
<style>
    body {
        font-family: Arial, sans-serif;
        line-height: 1.6;
        color: #333;
        margin: 0;
        padding: 0;
        background-color: #fff;
    }
    .container {
        width: 90%;
        margin: 20px auto;
        max-width: 800px;
    }
    h1, h2, h3 {
        color: #0056b3;
        border-bottom: 2px solid #eee;
        padding-bottom: 5px;
        margin-top: 30px;
    }
    h1 {
        text-align: center;
        font-size: 24px;
        border-bottom: 3px solid #0056b3;
    }
    h2 { font-size: 20px; }
    h3 { font-size: 16px; border-bottom-width: 1px; }
    table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
        margin-bottom: 25px;
    }
    th, td {
        border: 1px solid #ddd;
        padding: 8px 12px;
        text-align: left;
    }
    th {
        background-color: #f2f2f2;
        font-weight: bold;
    }
    tr:nth-child(even) {
        background-color: #f9f9f9;
    }
    .page-break {
        page-break-before: always;
    }
    .subheader {
        text-align: center;
        color: #777;
        margin-bottom: 30px;
    }
    @media print {
        body {
            margin: 0;
            padding: 0;
        }
        .container {
            width: 100%;
            margin: 10px 0;
            max-width: none;
        }
    }
</style>
`;

const getElementParametersHtml = (element: NetworkElement): string => {
    let rows = '';
    const addRow = (label: string, value: any, unit: string) => {
        rows += `<tr><td>${label}</td><td>${value}</td><td>${unit}</td></tr>`;
    };

    switch (element.type) {
        case ElementType.SOURCE:
            const source = element as SourceElement;
            addRow('Zkratový výkon soustavy', source.shortCircuitPower, 'MVA');
            addRow('Napětí soustavy', source.voltage, 'kV');
            addRow('Poměr R/X', source.rxRatio, '');
            break;
        case ElementType.TRANSFORMER:
            const transformer = element as TransformerElement;
            addRow('Jmenovitý výkon', transformer.ratedPower, 'kVA');
            addRow('Primární napětí', transformer.primaryVoltage, 'kV');
            addRow('Sekundární napětí', transformer.secondaryVoltage, 'kV');
            addRow('Napětí nakrátko', transformer.shortCircuitVoltage, '%');
            addRow('Ztráty nakrátko', transformer.copperLosses, 'kW');
            break;
        case ElementType.LINE:
            const line = element as LineElement;
            addRow('Délka', line.length, 'km');
            addRow('Rezistance', line.resistancePerKm, 'Ω/km');
            addRow('Reaktance', line.reactancePerKm, 'Ω/km');
            addRow('Počet paralelních kabelů', line.parallelCables, 'ks');
            break;
        case ElementType.MOTOR:
            const motor = element as MotorElement;
            addRow('Jmenovitý výkon', motor.ratedPower, 'kW');
            addRow('Jmenovité napětí', motor.ratedVoltage, 'kV');
            addRow('Násobek záběrného proudu', motor.startingCurrentFactor, 'k');
            addRow('Účiník cos(φ)', motor.powerFactor, '');
            addRow('Účinnost η', motor.efficiency, '');
            break;
        case ElementType.GENERATOR:
            const generator = element as GeneratorElement;
            addRow('Jmenovitý výkon', generator.ratedPower, 'MVA');
            addRow('Jmenovité napětí', generator.ratedVoltage, 'kV');
            addRow('Subtransientní reaktance x_d\'\'', generator.subtransientReactance, '%');
            addRow('Poměr R/X', generator.rxRatio, '');
            break;
    }

    return `
        <h3>${ELEMENT_LABELS[element.type]}</h3>
        <table>
            <thead><tr><th>Parametr</th><th>Hodnota</th><th>Jednotka</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;
};

const getResultHtml = (result: CalculationResult): string => {
    let rows = '';
    const addRow = (label: string, value: number, unit: string) => {
        rows += `<tr><td>${label}</td><td>${value.toFixed(3)}</td><td>${unit}</td></tr>`;
    };

    addRow('Zkratový výkon', result.shortCircuitPower, 'MVA');
    addRow('Rázový zkratový proud', result.peakShortCircuitCurrent, 'kA');
    addRow('Počáteční souměrný zkratový proud', result.symmetricalShortCircuitCurrent, 'kA');
    addRow('Napěťová hladina', result.referenceVoltage, 'kV');
    addRow('Celková impedance Zk', result.totalImpedanceMagnitude * 1000, 'mΩ');
    addRow('Celková rezistance Rk', result.totalImpedance.R * 1000, 'mΩ');
    addRow('Celková reaktance Xk', result.totalImpedance.X * 1000, 'mΩ');
    addRow('Poměr R/X', result.rxRatio, '');
    addRow('Faktor rázového proudu κ', result.kappa, '');
    addRow('Měrná propustná energie (I²t)', result.letThroughEnergy, 'kA²s');

    return `
        <h3>Místo poruchy: ${result.faultLocationName} (na výstupu)</h3>
        <table>
            <thead><tr><th>Veličina</th><th>Hodnota</th><th>Jednotka</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;
};

const generateHtml = (elements: NetworkElement[]): string => {
    let networkHtml = '<h2>1. Struktura sítě a parametry prvků</h2>';
    const elementsById = new Map(elements.map(el => [el.id, el]));
    const rootElements = elements.filter(el => el.parentId === null);

    const traverseAndBuild = (elementId: string) => {
        const element = elementsById.get(elementId);
        if (!element) return;
        
        networkHtml += getElementParametersHtml(element);
        
        const children = elements.filter(el => el.parentId === elementId);
        children.forEach(child => traverseAndBuild(child.id));
    };

    rootElements.forEach(root => traverseAndBuild(root.id));

    let resultsHtml = '<h2 class="page-break">2. Výsledky výpočtu zkratu</h2>';
    const faultPoints = elements.filter(el => el.type !== ElementType.SOURCE);

    for (const el of faultPoints) {
        const result = calculateShortCircuit(elements, el.id);
        if (result) {
            resultsHtml += getResultHtml(result);
        }
    }
    
    return `
        <!DOCTYPE html>
        <html lang="cs">
        <head>
            <meta charset="UTF-8">
            <title>Protokol o výpočtu zkratových poměrů</title>
            ${getStyles()}
        </head>
        <body>
            <div class="container">
                <h1>Protokol o výpočtu zkratových poměrů</h1>
                <p class="subheader">Datum generování: ${new Date().toLocaleDateString('cs-CZ')}</p>
                ${networkHtml}
                ${resultsHtml}
            </div>
        </body>
        </html>
    `;
};

export const printReport = (elements: NetworkElement[]): void => {
    const reportHtml = generateHtml(elements);
    const printWindow = window.open('', '_blank', 'height=800,width=800');

    if (printWindow) {
        printWindow.document.write(reportHtml);
        printWindow.document.close();
        setTimeout(() => {
            printWindow.focus(); // Focus on the new window is important for some browsers
            printWindow.print();
        }, 500);
    } else {
        throw new Error("Povolte prosím vyskakovací okna pro zobrazení protokolu k tisku.");
    }
};