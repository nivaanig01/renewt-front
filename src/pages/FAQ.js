import React, { useState } from 'react';

const faqs = [
  {
    question: "What is ReNew Tech?",
    answer: "ReNew Tech is a platform dedicated to sustainable e-waste management through repair, reuse, recycling, and eco-rewards."
  },
  {
    question: "How does the Marketplace work?",
    answer: "Users can buy, sell, donate, or exchange electronics and spare parts. You can upload photos, set conditions, and connect with sellers."
  },
  {
    question: "How do I schedule a pickup?",
    answer: "Request a doorstep pickup by specifying the items and your address. You'll earn eco-points for each pickup request."
  },
  {
    question: "What are eco-points?",
    answer: "Eco-points are rewards you earn for sustainable actions on the platform like pickups, selling items, referrals, and more. Redeem them for discounts or services."
  },
  {
    question: "How do I redeem my eco-points?",
    answer: "Visit the rewards page, select available rewards, and redeem your points for vouchers or free services."
  },
  {
    question: "Is my data secure?",
    answer: "Yes, we use secure authentication with JWT and encrypt sensitive information. Your privacy is our priority."
  },
  {
    question: "Can I repair my electronics using ReNew Tech?",
    answer: "Yes, you can find certified repair centers near you through the centers page."
  },
  {
    question: "How can I contact support?",
    answer: "Email us at support@renewtech.com or use the contact section on our website."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleIndex = (idx) => {
    if (idx === openIndex) setOpenIndex(null);
    else setOpenIndex(idx);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Frequently Asked Questions</h1>
        <div className="space-y-4">
          {faqs.map(({ question, answer }, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow p-4 cursor-pointer">
              <div
                className="flex justify-between items-center"
                onClick={() => toggleIndex(idx)}
              >
                <h3 className="text-lg font-semibold text-primary-600">{question}</h3>
                <span className="text-2xl select-none">{openIndex === idx ? '−' : '+'}</span>
              </div>
              {openIndex === idx && (
                <p className="mt-2 text-gray-700">{answer}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
