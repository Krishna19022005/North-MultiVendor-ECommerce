
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import { removeFromWishlist } from "../../features/wishlist/wishlistSlice";

function WishlistPage() {
  const dispatch = useDispatch();

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  return (
    <main className="min-h-screen bg-[#F3EDE3] px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">

        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Your Favorites
          </p>

          <h1 className="mt-3 text-4xl font-semibold text-[#292B25]">
            My Wishlist
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            {wishlistItems.length} saved products
          </p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="py-20 text-center">
            <Heart size={42} className="mx-auto text-[#66734A]" />

            <h2 className="mt-5 text-xl font-semibold text-[#292B25]">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-sm text-[#77776F]">
              Save products you love and find them here.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex bg-[#66734A] px-7 py-3.5 text-sm font-medium text-white hover:bg-[#292B25]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlistItems.map((item) => (
              <article
                key={item.productId}
                className="bg-white"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="block aspect-[3/4] bg-[#E4D9C8]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="p-4">
                  <p className="text-xs text-[#77776F]">
                    {item.category}
                  </p>

                  <Link to={`/products/${item.productId}`}>
                    <h3 className="mt-2 font-medium text-[#292B25] hover:text-[#66734A]">
                      {item.name}
                    </h3>
                  </Link>

                  <p className="mt-2 text-sm font-semibold text-[#292B25]">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#DED7CB] pt-4">
                    <Link
                      to={`/products/${item.productId}`}
                      className="flex items-center gap-2 text-sm font-medium text-[#66734A]"
                    >
                      <ShoppingBag size={16} />
                      View Product
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        dispatch(removeFromWishlist(item.productId))
                      }
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="text-[#77776F] hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default WishlistPage;
