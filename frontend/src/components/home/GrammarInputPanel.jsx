import { CircleCheckBig, Loader } from "lucide-react";
import { MAX_INPUT_CHARS } from "../../constants";
import QuickStartPanel from "./QuickStartPanel";

/**
 * Text entry area, character counter and the submit button.
 *
 * @param {object} props
 * @param {string} props.value Current input text.
 * @param {(text: string) => void} props.onChange Called as the user types.
 * @param {() => void} props.onSubmit Called when the check button is pressed.
 * @param {boolean} props.loading Whether a request is in flight.
 */
function GrammarInputPanel({ value, onChange, onSubmit, loading }) {
  const atLimit = value.length >= MAX_INPUT_CHARS;

  return (
    <div className="bg-white rounded-lg min-h-44 w-full shadow border border-green-300/70 grid md:grid-cols-3 mb-5">
      <div className="min-h-40 h-full p-4 col-span-2 rounded-t-lg md:rounded-l-lg focus-within:border-2 focus-within:border-green-400">
        <label htmlFor="grammar-input" className="sr-only">
          Text to check
        </label>
        <textarea
          id="grammar-input"
          placeholder="Enter Your Text Here..."
          className="resize-none bg-transparent outline-none h-full w-full text-gray-700 custom-scroll overflow-y-auto"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={MAX_INPUT_CHARS}
        />
      </div>

      <div className="col-span-1 flex flex-col items-center bg-slate-50 rounded-b-lg md:rounded-r-lg border-l border-green-300">
        <QuickStartPanel />
        <div className="flex flex-wrap p-2 items-center gap-3 pb-4">
          <p className={atLimit ? "text-red-400" : "text-gray-500"}>
            {value.length}/{MAX_INPUT_CHARS} chars
          </p>
          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="px-3 md:px-6 py-2 shadow-md bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white shadow-gray-600/25 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span className="flex items-center gap-2">
              {loading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Checking..
                </>
              ) : (
                <>
                  <CircleCheckBig size={18} />
                  Check Grammar
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default GrammarInputPanel;
