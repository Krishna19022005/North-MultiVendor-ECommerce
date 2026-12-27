
import { Star } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Aarav Sharma",
    location: "Delhi, India",
    review:
      "Really impressed with the product quality. The packaging was thoughtful and the overall experience was excellent.",
  },
  {
    id: 2,
    name: "Meera Kapoor",
    location: "Mumbai, India",
    review:
      "I love the collection here. The products feel carefully selected, and the shopping experience is simple and smooth.",
  },
  {
    id: 3,
    name: "Rohan Verma",
    location: "Bangalore, India",
    review:
      "Found exactly what I was looking for. Great product selection and a clean, easy-to-use website.",
  },
];

function TestimonialsSection() {
  return (
    <section className="bg-[#F3EDE3] px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Customer Stories
          </p>

          <h2 className="text-3xl font-semibold text-[#292B25] sm:text-4xl">
            What People Are Saying
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#77776F]">
            Every order is an opportunity to create a better shopping
            experience.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="border border-[#DED7CB] bg-white p-8 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-6 flex gap-1 text-[#66734A]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={16} fill="currentColor" />
                ))}
              </div>

              <p className="min-h-28 text-sm leading-7 text-[#55564F]">
                "{item.review}"
              </p>

              <div className="mt-7 border-t border-[#DED7CB] pt-5">
                <h3 className="text-sm font-semibold text-[#292B25]">
                  {item.name}
                </h3>

                <p className="mt-1 text-xs text-[#77776F]">
                  {item.location}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
