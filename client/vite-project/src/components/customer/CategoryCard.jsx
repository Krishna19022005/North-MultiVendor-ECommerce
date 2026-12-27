
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function CategoryCard({ category }) {
  return (
    <Link
      to={`/categories/${category.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E4D9C8]">
        {category.image ? (
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-5xl font-light text-[#66734A]">
              {category.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 flex w-full items-end justify-between p-5 text-white">
          <div>
            <h3 className="text-xl font-medium">
              {category.name}
            </h3>

            {category.parentCategory?.name && (
              <p className="mt-1 text-xs text-white/80">
                {category.parentCategory.name}
              </p>
            )}
          </div>

          <span className="grid size-9 place-items-center rounded-full border border-white/60 transition group-hover:bg-white group-hover:text-[#292B25]">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default CategoryCard;
