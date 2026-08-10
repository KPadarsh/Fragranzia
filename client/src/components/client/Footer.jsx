import React from "react";
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaLinkedin } from "react-icons/fa";
import { Mail, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#8BB8BE] text-white mt-10">

      {/* ── Main Footer ── */}
      <div className="max-w-screen-xl mx-auto px-6 sm:px-10 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

        {/* Brand */}
        <div className="flex items-center lg:items-start">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Fragranzia</h2>
        </div>

        {/* Pages */}
        <div>
          <h4 className="font-bold text-white text-base mb-4">Pages</h4>
          <ul className="space-y-2">
            {["Home", "Products", "Gifting", "About", "Profile"].map((item) => (
              <li key={item}>
                <a href="#" className="text-white/80 hover:text-white text-sm transition-colors">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-bold text-white text-base mb-4">Quick Links</h4>
          <ul className="space-y-2">
            {["Privacy policy", "Terms and conditions", "FAQs", "Customer service"].map((item) => (
              <li key={item}>
                <a href="#" className="text-white/80 hover:text-white text-sm transition-colors">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact + Social */}
        <div>
          <ul className="space-y-3 mb-5">
            <li className="flex items-center gap-2 text-sm text-white/80">
              <Mail size={16} /> ftrafurniture@gmail.com
            </li>
            <li className="flex items-center gap-2 text-sm text-white/80">
              <Phone size={16} /> +91 9876543210
            </li>
          </ul>

          <h4 className="font-bold text-white text-base mb-3">Social Media</h4>
          <div className="flex items-center gap-3">
            {[FaInstagram, FaFacebook, FaTwitter, FaYoutube, FaLinkedin].map((Icon, i) => (
              <a key={i} href="#" className="text-white/80 hover:text-white transition-colors">
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>

      </div>

      {/* ── Bottom Bar ── */}
      <div className="border-t border-white/30 px-6 sm:px-10 py-4">
        <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/70">
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 items-center justify-center text-center">
            {["Web Accessibility", "Terms of Use", "Privacy Statement", "Contact Us"].map((item, i) => (
              <React.Fragment key={item}>
                <a href="#" className="hover:text-white transition-colors">{item}</a>
                {i < 3 && <span className="hidden sm:inline">|</span>}
              </React.Fragment>
            ))}
          </div>
          <p>© 2024 fragranzia Company. All rights reserved.</p>
        </div>
      </div>

    </footer>
  );
};

export default Footer;