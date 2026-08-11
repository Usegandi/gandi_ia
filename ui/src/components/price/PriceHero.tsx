import React from "react"

const GalleryBanner: React.FC = () => {
  return (
    <section
      className="w-full lg:w-[1560px] mx-auto px-4 lg:px-8 py-8 lg:py-16 flex justify-center items-center"
      style={{ fontFamily: "'Albert Sans', sans-serif" }}
    >
      {/* Desktop */}
      <img
        src="/assets/price/price-hero.png"
        alt="Freelancers trabajando"
        className="hidden lg:block w-full h-auto object-contain mt-28"
      />

      {/* Mobile */}
      <img
        src="/assets/price/price-hero-mobile.png"
        alt="Freelancers trabajando"
        className="block lg:hidden w-full h-[400px] object-contain mt-16"
      />
    </section>
  )
}

export default GalleryBanner
