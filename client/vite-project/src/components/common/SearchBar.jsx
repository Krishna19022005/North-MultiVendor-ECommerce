
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, LoaderCircle, ArrowUpRight } from "lucide-react";

import { getSearchSuggestions } from "../../features/products/searchApi";

function SearchBar({ onSearch }) {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setIsLoading(true);

      try {
        const data = await getSearchSuggestions(trimmedQuery);

        if (!cancelled) {
          setSuggestions(data.suggestions || []);
          setIsOpen(true);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const submitSearch = (value = query) => {
    const trimmed = value.trim();

    if (!trimmed) return;

    setQuery(trimmed);
    setIsOpen(false);

    if (onSearch) {
      onSearch(trimmed);
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitSearch();
        }}
        className="flex h-12 items-center border border-[#DED7CB] bg-white px-4 focus-within:border-[#66734A]"
      >
        <Search size={18} className="shrink-0 text-[#77776F]" />

        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search products..."
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#292B25] outline-none placeholder:text-[#99958D]"
        />

        {isLoading && (
          <LoaderCircle
            size={17}
            className="animate-spin text-[#66734A]"
          />
        )}

        {!isLoading && query && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="text-[#77776F] hover:text-[#292B25]"
          >
            <X size={17} />
          </button>
        )}

        <button
          type="submit"
          className="ml-3 hidden bg-[#66734A] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#56613E] sm:block"
        >
          Search
        </button>
      </form>

      {isOpen && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-[60] mt-1 border border-[#DED7CB] bg-white shadow-lg">
          {suggestions.length > 0 ? (
            <>
              <div className="border-b border-[#EEE9E0] px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#99958D]">
                  Suggested Products
                </p>
              </div>

              {suggestions.map((product) => (
                <button
                  key={product._id}
                  type="button"
                  onClick={() =>
                    navigate(`/products/${product._id}`)
                  }
                  className="flex w-full items-center gap-3 border-b border-[#EEE9E0] px-4 py-3 text-left transition hover:bg-[#F3EDE3]/60"
                >
                  <img
                    src={product.images?.[0]?.url || "/placeholder.png"}
                    alt={product.name}
                    className="h-12 w-12 shrink-0 object-cover bg-[#F3EDE3]"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#292B25]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[#99958D]"
                  />
                </button>
              ))}

              <button
                type="button"
                onClick={() => submitSearch()}
                className="w-full px-4 py-3 text-left text-xs font-semibold text-[#66734A] hover:bg-[#F3EDE3]"
              >
                View all results for "{query}"
              </button>
            </>
          ) : (
            <div className="px-4 py-5 text-center text-sm text-[#77776F]">
              {isLoading ? "Searching..." : "No suggestions found."}
              {!isLoading && (
                <button
                  type="button"
                  onClick={() => submitSearch()}
                  className="mt-2 block w-full text-xs font-semibold text-[#66734A]"
                >
                  Search anyway
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
