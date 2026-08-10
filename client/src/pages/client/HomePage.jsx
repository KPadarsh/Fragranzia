import React, { useState, useEffect, useRef } from "react";
import Carousel1 from "@/assets/hero1.png";
import Carousel2 from "@/assets/hero2.png";
import offerimg1 from "@/assets/offers1.jpg";
import offerimg2 from "@/assets/offers2.png";
import offerimg3 from "@/assets/offers3.png";
import { Truck, ShieldCheck, HeadphonesIcon } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import categoryimg1 from "@/assets/category1.jpg";
import categoryimg2 from "@/assets/category2.jpg";
import categoryimg3 from "@/assets/category3.jpg";

import catimg1 from "@/assets/cat1.jpg";
import catimg2 from "@/assets/cat2.png";
import catimg3 from "@/assets/cat3.png";
import catimg4 from "@/assets/cat4.png";
import catimg5 from "@/assets/cat5.png";
import bannerImg from "@/assets/banner.jpg"
import ScrollingCollections from "../../components/client/ScrollingCollections";
import HeroBanner from "../../components/client/HeroBanner";

const HomePage = () => {
  const featuredRef = useRef(null);
  const offersRef = useRef(null);

  const slides = [
    {
      img: Carousel1,
      title: "Discover perfumes that celebrate individuality",
      desc: "Every moment with an unforgettable essence.",
    },
    {
      img: Carousel2,
      title: "Discover perfumes that celebrate individuality",
      desc: "Every moment with an unforgettable essence.",
    },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <HeroBanner />

      {/* ── Carousel ── */}
      <div className="w-full px-3 sm:px-5 md:px-20 mt-5">
        <div className="w-full h-[200px] xs:h-[240px] sm:h-[300px] md:h-[380px] lg:h-[460px] overflow-hidden rounded-2xl">
          <div
            className="flex h-full transition-transform duration-1000 ease-in-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slid, i) => (
              <div key={i} className="relative w-full h-full flex-shrink-0">
                <img
                  src={slid.img}
                  className="w-full h-full object-cover object-center"
                  alt={slid.title}
                />

                <div className="absolute inset-0 flex flex-col justify-center items-start px-5 sm:px-10 md:px-16 text-white">
                  <h2 className="text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold leading-snug max-w-[200px] xs:max-w-[240px] sm:max-w-sm md:max-w-md lg:max-w-lg">
                    {slid.title}
                  </h2>
                  <p className="mt-1 sm:mt-2 text-xs sm:text-sm md:text-base opacity-90">
                    {slid.desc}
                  </p>
                  <Link to="/products" className="mt-3 sm:mt-4 bg-white text-gray-900 text-xs sm:text-sm font-medium px-4 sm:px-6 py-1.5 sm:py-2 rounded-full hover:bg-gray-100 transition-colors inline-block text-center">
                    Shop Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-2 mt-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === index ? "bg-gray-700" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-5 px-3 sm:px-5 pb-10">
        <div className="bg-gray-100 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm sm:text-base md:text-lg leading-tight">
              Unlock Exclusive Offers
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
              Discover special deals tailored just for you!
            </p>
          </div>
          <img
            src={offerimg1}
            className="w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 object-contain flex-shrink-0"
            alt="Exclusive Offers"
          />
        </div>

        <div className="bg-gray-100 rounded-xl p-4 sm:p-5 flex flex-col items-center text-center">
          <h3 className="font-bold text-sm sm:text-base md:text-lg leading-tight">
            Gift a Scents to your loved one.
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
            Make your love more beautiful
          </p>
          <img
            src={offerimg2}
            className="w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 object-contain mt-3"
            alt="Gift a Scent"
          />
        </div>

        <div className="bg-[#EAE5E8] rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-1">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm sm:text-base md:text-lg leading-tight">
              Luxury Scents <br className="hidden sm:block" /> Starting at
              ₹4,000
            </h3>
            <Link to="/products" className="mt-2 sm:mt-3 bg-[#00354B] hover:bg-blue-800 text-white px-4 py-3 rounded-full text-xs sm:text-sm transition-colors inline-block text-center">
              Shop Now
            </Link>
          </div>
          <img
            src={offerimg3}
            className="w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 object-contain flex-shrink-0"
            alt="Luxury Scents"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-5 mt-6 mb-6">
        <div className="border border-gray-200 rounded-xl px-4 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
          {[
            {
              icon: <Truck size={36} strokeWidth={1.5} />,
              title: "Fast & Reliable Delivery",
              desc: "Get your orders delivered on time, every time.",
            },
            {
              icon: <ShieldCheck size={36} strokeWidth={1.5} />,
              title: "Secure Payments",
              desc: "Shop with confidence using our encrypted payment gateways.",
            },
            {
              icon: <HeadphonesIcon size={36} strokeWidth={1.5} />,
              title: "24/7 Customer Support",
              desc: "We're here to assist you anytime, anywhere.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="flex items-start gap-4 pt-5 sm:pt-0 first:pt-0 sm:px-6 first:pl-0 last:pr-0"
            >
              <div className="text-gray-800 flex-shrink-0 mt-1">
                {feature.icon}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm sm:text-base">
                  {feature.title}
                </h4>
                <p className="text-gray-500 text-xs sm:text-sm mt-1 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-5 mx-4 sm:mx-10 md:mx-20">
        <h2 className="text-xl sm:text-2xl md:font-[600] font-bold text-gray-900">
          Featured <span className="text-black">Collections</span>
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => featuredRef.current?.scroll("left")}
            className="w-8 h-8 sm:w-9 sm:h-9 shadow-md rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => featuredRef.current?.scroll("right")}
            className="w-8 h-8 sm:w-9 shadow-md sm:h-9 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <ScrollingCollections ref={featuredRef} />
      <div className="flex items-center justify-center pb-10">
        <h2 className="text-lg xs:text-xl sm:text-2xl md:text-3xl text-center leading-relaxed px-4">
          "It's an art. A craft. A science. At Fragranzia, we're in <br className="hidden sm:inline" /> the business
          of creating memories that last forever <br className="hidden sm:inline" />through our fragrances."
        </h2>
      </div>

<div className="max-w-screen-xl mx-auto px-3 sm:px-5 mt-8 mb-8">
  <div className="flex gap-3 h-[300px] sm:h-[380px] md:h-[450px]">
    
    {[
      { label: "New Arrivals", img: categoryimg1 },
      { label: "Limited Edition", img: categoryimg2 },
      { label: "Best Sellers", img: categoryimg3 },
    ].map((item, i) => (
      <div
        key={i}
        className="relative overflow-hidden rounded-md cursor-pointer
                   flex-1 transition-all duration-1000 ease-in-out
                   hover:flex-[2.5]"
      >
        <img
          src={item.img}
          alt={item.label}
          className="w-full h-full object-cover object-left-top transition-transform duration-1000 hover:scale-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/100 via-transparent to-transparent" />

        <div className="absolute bottom-5 left-5">
          <span className="text-white font-bold text-base sm:text-lg md:text-xl tracking-wide
                           [writing-mode:vertical-rl] rotate-180">
            {item.label}
          </span>
        </div>
      </div>
    ))}

  </div>
</div>

      <div className="flex items-center justify-between mb-5 mt-10 mx-4 sm:mx-10 md:mx-20">
        <h2 className="text-xl sm:text-2xl md:font-[600] font-bold text-gray-900">
          Explore <span className="text-black">Categories</span>
        </h2>
        <div><Link to="/products" className="border-b-2 border-gray-600">See all</Link></div>
      </div>

  <div className="flex flex-wrap justify-center gap-4 sm:gap-6 pb-8 sm:mx-20">
  {[
    { label: "Eau De Parfum", img: catimg1 },
    { label: "Concentrated", img: catimg2 },
    { label: "Deodorants", img: catimg3 },
    { label: "Body Mist", img: catimg4 },
    { label: "Combo", img: catimg5 },
  ].map((cat, i) => (
    <Link 
      key={i} 
      to={`/products?search=${encodeURIComponent(cat.label)}`}
      className="flex flex-col items-center gap-2 cursor-pointer group"
    >

      {/* Circle */}
      <div className="w-24 sm:w-36 md:w-40 lg:w-48 aspect-square rounded-full border border-gray-200
                      flex items-center justify-center bg-white
                      shadow-md group-hover:shadow-lg transition-all duration-300">
        <img
          src={cat.img}
          alt={cat.label}
          className="w-2/3 h-2/3 object-contain group-hover:scale-110 transition-transform duration-300"
        />
      </div>

      {/* Label */}
      <span className="text-[11px] sm:text-sm text-gray-700 font-medium text-center transition-colors duration-300">
        {cat.label}
      </span>

    </Link>
  ))}
</div>

    <div className="flex items-center justify-between mt-8 mb-5 mx-4 sm:mx-10 md:mx-20">
        <h2 className="text-xl sm:text-2xl md:font-[600] font-bold text-gray-900">
           Offers<span className="text-black">Zone</span>
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => offersRef.current?.scroll("left")}
            className="w-8 h-8 sm:w-9 sm:h-9 shadow-md rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => offersRef.current?.scroll("right")}
            className="w-8 h-8 sm:w-9 shadow-md sm:h-9 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <ScrollingCollections ref={offersRef} />

<div className="max-w-screen-xl mx-auto px-3 sm:px-5 mt-8 mb-8">
  <div className="flex justify-between relative w-full h-[160px] sm:h-[220px] md:h-[280px] rounded-2xl overflow-hidden">
    
    <img
      src={bannerImg}
      alt="Elegance in Every Bottle"
      className="w-full h-full object-cover overflow-hidden object-center absolute "
    />

    <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 md:px-16">
      <h2 className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900">
        Elegance in Every Bottle
      </h2>
      <p className="text-xs sm:text-sm md:text-base text-gray-700 mt-1 sm:mt-2">
        Discover timeless fragrances crafted for every moment
      </p>
      <Link to="/products" className="mt-3 sm:mt-4 bg-[#00354B] hover:bg-[#00344be5] text-white 
                         text-xs sm:text-sm px-5 py-2 rounded-lg w-fit transition-colors inline-block text-center">
        Shop Now
      </Link>
    </div>

  </div>
</div>

    </div>
  );
};

export default HomePage;
