import { describeErrorType } from "../../constants/errorTypes";

/**
 * Table of ERRANT edits between the original and corrected text.
 *
 * @param {object} props
 * @param {Array<object>} props.errors ERRANT edit records.
 */
function ErrorTable({ errors }) {
  return (
    <div className="h-full rounded-lg flex flex-col bg-white p-3">
      <h2 className="text-lg font-medium text-gray-700">Errors</h2>
      <div className="bg-red-100/70 rounded-md min-h-20 h-full p-2 overflow-x-auto">
        {errors.length === 0 ? (
          <p className="text-red-700/60">errors will display here...</p>
        ) : (
          <table className="w-full border-collapse rounded-lg overflow-hidden shadow">
            <thead>
              <tr className="bg-red-50 text-red-800 text-sm uppercase tracking-wide">
                <th className="border border-gray-200 px-3 py-2 font-semibold">Original</th>
                <th className="border border-gray-200 px-3 py-2 font-semibold">Corrected</th>
                <th className="border border-gray-200 px-3 py-2 font-semibold">Error Type</th>
              </tr>
            </thead>
            <tbody>
              {errors.map((err, index) => (
                <tr
                  key={`${err.e_type}-${err.o_start}-${err.c_start}-${index}`}
                  className="text-gray-700 text-sm hover:bg-red-50 transition-colors"
                >
                  <td className="border border-gray-200 px-3 py-2 text-center font-mono">
                    {err.o_str}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center font-mono text-green-600 font-medium">
                    {err.c_str}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center text-xs text-gray-600">
                    {describeErrorType(err.e_type)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ErrorTable;
