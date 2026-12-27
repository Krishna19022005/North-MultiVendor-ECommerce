
import { Link } from "react-router-dom";

import electronics from "../../assets/banners/electronics.png";
import fashion from "../../assets/banners/fashion.png";
import homeLiving from "../../assets/banners/grocery.png";
import beauty from "../../assets/banners/personal-care.png";
import sports from "../../assets/banners/sports-outdors.png";
import bags from "../../assets/banners/bag-accessories.png";
import toys from "../../assets/banners/toy-games.png";
import automotive from "../../assets/banners/automotive.png";
import books from "../../assets/banners/books-stationary.png";
import grocery from "../../assets/banners/grocery.png";
import pets from "../../assets/banners/pet-supplies.png";
import wellness from "../../assets/banners/health-wellness.png";

const categories = [
  { name: "Electronics", slug: "electronics", image: electronics },
  { name: "Fashion", slug: "fashion", image: fashion },
  { name: "Home & Living", slug: "home-living", image: homeLiving },
  { name: "Beauty & Personal Care", slug: "beauty", image: beauty },
  { name: "Sports & Outdoors", slug: "sports-outdoors", image: sports },
  { name: "Bags & Accessories", slug: "bags-accessories", image: bags },
  { name: "Toys & Games", slug: "toys-games", image: toys },
  { name: "Automotive", slug: "automotive", image: automotive },
  { name: "Books & Stationery", slug: "books-stationery", image: books },
  { name: "Grocery & Essentials", slug: "grocery", image: grocery },
  { name: "Pet Supplies", slug: "pet-supplies", image: pets },
  { name: "Health & Wellness", slug: "health-wellness", image: wellness },
];

function CategorySection() {
  return (
    <section className="bg-[#F3EDE3] px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto w-full max-w-[1440px]">

        {/* SECTION HEADER */}
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              Explore Our Range
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#292B25] sm:text-4xl">
              Shop by Category
            </h2>
          </div>

          <Link
            to="/categories"
            className="mb-1 text-sm font-medium text-[#66734A] transition hover:underline"
          >
            View All Categories →
          </Link>
        </div>

        {/* CATEGORY GRID */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/categories/${category.slug}`}
              className="group relative h-[280px] overflow-hidden bg-[#E4D9C8]"
            >
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="text-lg font-semibold text-white">
                  {category.name}
                </h3>

                <p className="mt-2 text-xs text-white/80">
                  Explore Collection →
                </p>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CategorySection;