import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShoppingBag, Gift, Mail, Phone, HelpCircle } from 'lucide-react';

const Footer = () => {
  const navigate = useNavigate();

  const handleFAQClick = () => {
    navigate('/faq');
  };

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">RT</span>
              </div>
              <span className="text-xl font-bold">ReNew Tech</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Empowering sustainable e-waste management through repair, reuse, and recycling. 
              Join us in building a more sustainable future for electronics.
            </p>
            <div className="text-sm text-gray-400">
              <p>Team: React Racoons</p>
              <p>Dawn of Code Hackathon Project</p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link to="/centers" className="hover:text-white flex items-center">
                  <MapPin size={16} className="mr-2" />
                  Find Centers
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-white flex items-center">
                  <ShoppingBag size={16} className="mr-2" />
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/rewards" className="hover:text-white flex items-center">
                  <Gift size={16} className="mr-2" />
                  Rewards
                </Link>
              </li>
              <li>
                <button
                  onClick={handleFAQClick}
                  className="hover:text-white flex items-center bg-transparent border-none cursor-pointer p-0"
                >
                  <HelpCircle size={16} className="mr-2" />
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-gray-400">
              <li className="flex items-center">
                <Mail size={16} className="mr-2" />
                support@renewtech.com
              </li>
              <li className="flex items-center">
                <Phone size={16} className="mr-2" />
                +91 12345 67890
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2025 ReNew Tech. Built for Dawn of Code Hackathon. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
