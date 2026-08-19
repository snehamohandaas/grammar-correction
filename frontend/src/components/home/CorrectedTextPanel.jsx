import { Copy } from "lucide-react";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";

/**
 * Corrected output with a copy-to-clipboard control.
 *
 * @param {object} props
 * @param {string} props.text The corrected text, or an empty string.
 */
function CorrectedTextPanel({ text }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div className="h-full rounded-lg flex flex-col bg-white p-3">
      <div className="flex justify-between">
        <h2 className="text-lg font-medium text-gray-700">Corrected Text</h2>
        <div className="flex gap-1.5 items-center">
          {copied && (
            <p className="text-sm text-green-600 transition-all duration-500">Copied!</p>
          )}
          <button
            type="button"
            className="pr-2 disabled:opacity-40"
            title="Copy corrected text"
            aria-label="Copy corrected text"
            disabled={!text}
            onClick={() => copy(text)}
          >
            <Copy size={18} className="text-gray-500 hover:text-blue-500" />
          </button>
        </div>
      </div>
      <div className="bg-green-100/70 rounded-md min-h-20 h-full p-2">
        {text ? (
          <p className="text-gray-700">{text}</p>
        ) : (
          <p className="text-green-700/60">Result will display here...</p>
        )}
      </div>
    </div>
  );
}

export default CorrectedTextPanel;
