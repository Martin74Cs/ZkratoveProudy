import React, { useEffect } from 'react';

// FIX: Add global declaration for MathJax to inform TypeScript about the object on the window.
declare global {
  interface Window {
    MathJax?: {
      typesetPromise: () => Promise<void>;
    };
  }
}

interface FormulasModalProps {
  onClose: () => void;
}

const FormulaItem: React.FC<{ title: string; formula: string; description: string }> = ({ title, formula, description }) => (
    <div className="py-4 border-b border-gray-700 last:border-b-0">
        <h4 className="font-semibold text-cyan-300">{title}</h4>
        <div className="my-3 p-3 bg-gray-900 rounded-md text-gray-200 flex items-center justify-center min-h-[60px] text-lg">
          {formula}
        </div>
        <p className="text-sm text-gray-400" dangerouslySetInnerHTML={{ __html: description }}></p>
    </div>
);


const FormulasModal: React.FC<FormulasModalProps> = ({ onClose }) => {
  useEffect(() => {
    if (window.MathJax) {
      window.MathJax.typesetPromise();
    }
  }, []);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b-2 border-cyan-400/30 pb-3 mb-4">
            <h2 className="text-2xl font-bold text-cyan-400">Přehled vzorců</h2>
            <button 
                onClick={onClose} 
                className="text-gray-400 hover:text-white transition-colors text-2xl"
            >&times;</button>
        </div>
        <div className="space-y-4">
            <FormulaItem 
                title="Impedance sítě (zdroj)"
                formula={`$$Z_q = \\frac{U_n^2}{S_k''}$$`}
                description="<b>U<sub>n</sub></b>: jmenovité napětí sítě [kV], <b>S<sub>k</sub>''</b>: zkratový výkon sítě [MVA]"
            />
            <FormulaItem 
                title="Impedance transformátoru (reaktance)"
                formula={`$$X_t \\approx \\frac{u_k}{100} \\cdot \\frac{U_{2n}^2}{S_r}$$`}
                description="<b>u<sub>k</sub></b>: napětí nakrátko [%], <b>U<sub>2n</sub></b>: sekundární napětí [kV], <b>S<sub>r</sub></b>: jmenovitý výkon [kVA]"
            />
             <FormulaItem 
                title="Impedance transformátoru (rezistance)"
                formula={`$$R_t = P_k \\cdot \\frac{U_{2n}^2}{S_r^2}$$`}
                description="<b>P<sub>k</sub></b>: ztráty nakrátko [kW], <b>U<sub>2n</sub></b>: sekundární napětí [kV], <b>S<sub>r</sub></b>: jmenovitý výkon [kVA]"
            />
            <FormulaItem 
                title="Impedance motoru"
                formula={`$$Z_m = \\frac{U_n}{\\sqrt{3} \\cdot k \\cdot I_n}$$`}
                description="<b>U<sub>n</sub></b>: jmenovité napětí [kV], <b>k</b>: násobek záběrného proudu, <b>I<sub>n</sub></b>: jmenovitý proud [A]"
            />
            <FormulaItem 
                title="Počáteční souměrný zkratový proud"
                formula={`$$I_k'' = \\frac{c \\cdot U_n}{\\sqrt{3} \\cdot Z_k}$$`}
                description="<b>c</b>: napěťový faktor, <b>U<sub>n</sub></b>: napětí v místě zkratu [kV], <b>Z<sub>k</sub></b>: celková impedance v místě zkratu [Ω]"
            />
            <FormulaItem 
                title="Faktor rázového proudu"
                formula={`$$\\kappa = 1.02 + 0.98 \\cdot e^{-3(R_k/X_k)}$$`}
                description="<b>R<sub>k</sub></b>, <b>X<sub>k</sub></b>: celková rezistance a reaktance v místě zkratu"
            />
             <FormulaItem 
                title="Rázový zkratový proud"
                formula={`$$i_p = \\kappa \\cdot \\sqrt{2} \\cdot I_k''$$`}
                description="<b>&kappa;</b>: faktor rázového proudu, <b>I<sub>k</sub>''</b>: počáteční souměrný zkratový proud [kA]"
            />
        </div>
      </div>
    </div>
  );
};

export default FormulasModal;