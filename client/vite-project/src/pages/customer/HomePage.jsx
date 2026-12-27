import HeroSection from "../../components/customer/HeroSection";
import CategorySection from "../../components/customer/CategorySection";
import PromoSection from "../../components/customer/PromoSection";
import FeaturedProducts from "../../components/customer/FeaturedProducts";
import NewsLetterSection from "../../components/customer/NewsLetterSection"
import TestimonialsSection from "../../components/customer/TestimonialsSection";
import FinalCTASection from "../../components/customer/FinalCTASection";

function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <PromoSection />
      <FeaturedProducts />
      <NewsLetterSection />
      <TestimonialsSection />
      <FinalCTASection />
    </>
  );
}

export default HomePage;