import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
// Importing requested images
import loginImage from '@/assets/signin.jpg';
import womenApplyingPerfume from '@/assets/signup.jpg';
const About = () => {

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div >
      <main className="flex-grow w-full max-w-[1400px] mx-auto px-8 lg:px-16 pt-4 pb-12 md:pt-6 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Text Details */}
          <div className="flex flex-col">
            <h1 className="text-[42px] md:text-[50px] font-bold text-black leading-tight mb-4 tracking-tight">
              About Fragranzia
            </h1>
            
            {/* Breadcrumb */}
            <div className="text-[14px] text-gray-500 font-medium mb-10">
              <Link to="/" className="hover:text-gray-800 transition-colors">Home</Link> &gt;{' '}
              <span className="text-gray-800">About</span>
            </div>

            <div className="flex flex-col gap-6 text-[17px] leading-[1.7] text-gray-800 font-medium tracking-wide">
              <p>
                At Fragranzia, we believe that a perfume is more than just a scent—it's a story, 
                an art, and a science combined to create memories that linger. Our journey 
                began with a vision to craft exquisite fragrances that capture the essence of 
                individuality and elevate every moment into something timeless.
              </p>

              <p>
                Guided by passion and precision, we source the finest ingredients from 
                around the world to create perfumes that resonate with authenticity and 
                luxury. Each bottle is a masterpiece, meticulously crafted to deliver an 
                unparalleled sensory experience.
              </p>

              <p>
                Our commitment goes beyond creating fragrances. We aim to inspire 
                confidence, evoke emotions, and celebrate uniqueness through every drop 
                we produce. Fragranzia isn't just a brand—it's a celebration of you, your style, 
                and your moments.
              </p>

              <p>
                With a legacy built on quality, artistry, and innovation, we invite you to explore 
                our collection and find a scent that speaks your story.
              </p>
            </div>
          </div>

          {/* Right Column: Cascading Images */}
          <div className="flex flex-col w-full h-full justify-center items-center lg:items-center pb-8">
            <div className="flex flex-col w-full max-w-[400px]">
              {/* Top Image: Login Man Perfume */}
              <div className="w-full h-[280px] md:h-[320px]">
                <img 
                  src={loginImage} 
                  alt="Man spraying perfume" 
                  className="w-full h-full object-cover rounded-tl-[120px] rounded-br-[120px]"
                />
              </div>
              
              {/* Bottom Image: Woman Applying Perfume */}
              <div className="w-full h-[280px] md:h-[320px] mt-2">
                <img 
                  src={womenApplyingPerfume} 
                  alt="Woman applying perfume" 
                  className="w-full h-full object-cover rounded-bl-[120px] rounded-tr-[120px]"
                />
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default About;