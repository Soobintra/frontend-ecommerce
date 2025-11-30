import React, { useEffect, useState } from "react";
import { FiShoppingBag, FiTruck, FiHeart, FiTrendingUp } from "react-icons/fi";
import { Link } from "react-router-dom";
const slides = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1521335629791-ce4aec67dd53?auto=format&fit=crop&w=1200&q=80",
    title: "Style That Defines You 👕",
    subtitle: "Discover the latest trends at Khmer 23 Shop",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1520975867597-0af37a22e31d?auto=format&fit=crop&w=1200&q=80",
    title: "Made for Modern You",
    subtitle: "Every outfit tells a story — make yours bold.",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=1200&q=80",
    title: "Confidence in Every Stitch",
    subtitle: "Trendy • Affordable • Proudly Cambodian",
  },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    document.title = "Khmer 23 Shop — Trendy Fashion in Cambodia";
  }, []);

  // 🔁 Auto-slide every 4s
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* ---------- Hero Section (Slideshow) ---------- */}
      <section className="relative w-full h-[70vh] overflow-hidden">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-center text-white">
              <h1 className="text-4xl sm:text-5xl font-bold mb-3 drop-shadow-lg">
                {slide.title}
              </h1>
              <p className="text-lg sm:text-xl mb-6">{slide.subtitle}</p>
            </div>
          </div>
        ))}

        {/* Dots */}
        <div className="absolute bottom-6 w-full flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`w-3 h-3 rounded-full ${
                i === currentSlide ? "bg-pink-600" : "bg-white opacity-70"
              }`}
            />
          ))}
        </div>
      </section>

      {/* ---------- About Section ---------- */}
      <section className="py-16 px-6 text-center max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-pink-700 mb-4">
          Welcome to Khmer 23 Shop
        </h2>
        <p className="text-gray-600 text-lg leading-relaxed mb-6">
          At <span className="text-pink-600 font-semibold">Khmer 23 Shop</span>,
          we celebrate Cambodian creativity and culture through fashion. From
          casual streetwear to elegant outfits, our collection blends comfort,
          confidence, and style — all at prices you’ll love.
        </p>
      </section>

      {/* ---------- Why Choose Section ---------- */}
      <section className="py-16 bg-pink-50 text-center">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-pink-700 mb-10">
            Why Shop With Us?
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <FiShoppingBag className="text-pink-600 text-4xl mb-3" />,
                title: "Latest Trends",
                desc: "Fresh collections updated every week.",
              },
              {
                icon: <FiTruck className="text-pink-600 text-4xl mb-3" />,
                title: "Fast Delivery",
                desc: "Nationwide delivery — get your style fast!",
              },
              {
                icon: <FiHeart className="text-pink-600 text-4xl mb-3" />,
                title: "Loved by Customers",
                desc: "Thousands of happy fashion lovers in Cambodia.",
              },
              {
                icon: <FiTrendingUp className="text-pink-600 text-4xl mb-3" />,
                title: "Affordable Style",
                desc: "Look great without breaking your wallet.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6"
              >
                {item.icon}
                <h4 className="text-lg font-semibold text-gray-800 mb-1">
                  {item.title}
                </h4>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA Section ---------- */}
      <section className="bg-pink-600 text-white py-16 text-center">
        <h2 className="text-3xl font-bold mb-3">
          Ready to Redefine Your Look?
        </h2>
        <p className="text-pink-100 mb-6">
          Join the Khmer 23 family and stay updated on the latest styles,
          offers, and trends.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-white text-pink-600 font-semibold px-6 py-3 rounded-lg shadow hover:bg-pink-50 transition"
        >
          Shop Now
        </Link>
      </section>
    </div>
  );
}
