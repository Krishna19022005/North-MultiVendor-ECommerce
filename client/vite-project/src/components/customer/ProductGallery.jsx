
import { useState } from "react";

function ProductGallery({ images = [], productName, discount }) {
  const [activeImage, setActiveImage] = useState(0);

  // Ensure the active image index is always valid.
  const safeImages = images.slice(0, 3);

  if (safeImages.length === 0) return null;

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_76px] gap-3">

      {/* Main Image */}
      <div className="relative min-h-0 overflow-hidden bg-[#E4D9C8]">
        <img
          key={`${safeImages[activeImage]}-${activeImage}`}
          src={safeImages[activeImage]}
          alt={productName}
          className="h-full w-full object-contain"
        />

        {discount && (
          <span className="absolute left-4 top-4 bg-[#66734A] px-4 py-2 text-xs font-medium text-white">
            {discount}% OFF
          </span>
        )}
      </div>

      {/* Vertical Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          {safeImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`View image ${index + 1}`}
              aria-pressed={activeImage === index}
              className={`aspect-square w-full shrink-0 overflow-hidden border-2 bg-white transition ${
                activeImage === index
                  ? "border-[#66734A]"
                  : "border-transparent hover:border-[#DED7CB]"
              }`}
            >
              <img
                src={image}
                alt={`${productName} view ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
