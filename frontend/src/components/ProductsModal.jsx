import { ExternalLink } from "lucide-react";
import { CURRENT_PRODUCT, PRODUCTS } from "../constants/products";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";

/**
 * Modal listing the other products in the suite.
 *
 * @param {object} props
 * @param {boolean} props.open Whether the modal is visible.
 * @param {() => void} props.onClose Called to dismiss the modal.
 */
function ProductsModal({ open, onClose }) {
  useBodyScrollLock(open);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Our products"
      onClick={onClose}
    >
      <div
        className="bg-white mx-2 md:mx-auto my-8 p-5 rounded-md shadow-lg max-w-5xl relative"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-between items-start">
          <h2 className="text-xl font-bold text-gray-800">Our Products</h2>
          <button
            type="button"
            className="text-3xl leading-none cursor-pointer text-gray-400 hover:text-black"
            aria-label="Close"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <p className="text-gray-500 text-sm mt-1 mb-5">
          Explore the other AI applications built by Pfactorial Technologies.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {PRODUCTS.map((product) => {
            const isCurrent = product.name === CURRENT_PRODUCT;
            return (
              <a
                key={product.name}
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between gap-2 rounded-xl p-3 border transition-all duration-300 ${
                  isCurrent
                    ? "border-green-500 bg-green-100 shadow-md"
                    : "border-gray-100 bg-green-50 hover:bg-green-100"
                }`}
              >
                <span className="text-sm font-medium text-gray-800">{product.name}</span>
                <ExternalLink size={14} className="flex-shrink-0 text-gray-400" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ProductsModal;
