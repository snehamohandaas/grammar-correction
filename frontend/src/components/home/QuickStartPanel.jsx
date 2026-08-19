import { ListChecks, Rocket } from "lucide-react";

const STEPS = [
  { label: "Step 1:", text: "Enter your text and click check grammar." },
  { label: "Step 2:", text: "AI will generate errors and corrected text automatically." },
  { label: "Step 3:", text: "Use the corrected text." },
];

/** Static three-step usage instructions. */
function QuickStartPanel() {
  return (
    <div className="flex-grow p-2 mb-5">
      <h2 className="font-medium text-xl md:text-2xl text-gray-700 mb-1 flex items-center gap-1">
        <Rocket className="text-green-500 animate-bounce w-4 h-4 md:w-5 md:h-5" />
        Quick Start
        <ListChecks className="text-gray-400 w-4 h-4 md:w-5 md:h-5" />
      </h2>
      {STEPS.map((step) => (
        <p key={step.label} className="text-gray-500">
          <span className="font-medium text-gray-700">{step.label} </span>
          {step.text}
        </p>
      ))}
    </div>
  );
}

export default QuickStartPanel;
