import React, { useState } from "react";
import {
  ShieldCheck,
  ClipboardList,
  Users,
  Clock,
  LogIn,
  X,
} from "lucide-react";
import Auth from "../components/userAuthentication";

const LandingPage = () => {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="bg-gradient-to-b from-green-50 to-white min-h-screen flex flex-col font-sans">
      {/* Navbar */}
      <nav className="bg-green-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-extrabold text-white tracking-wide">
            Barangay Clearance System
          </h1>
          <div className="space-x-6 flex gap-x-2">
            <a
              href="#features"
              className="text-white hover:text-yellow-300 transition"
            >
              Features
            </a>
            <a
              href="#about"
              className="text-white hover:text-yellow-300 transition"
            >
              About
            </a>
            <a
              href="#contact"
              className="text-white hover:text-yellow-300 transition"
            >
              Contact
            </a>
            <button
              onClick={() => setShowAuth(true)}
              className="bg-yellow-400 text-green-900 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold hover:bg-yellow-300 transition"
            >
              <LogIn size={18} /> Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 bg-gradient-to-r from-green-600 to-green-800 text-white rounded-b-3xl shadow-lg">
        <h2 className="text-5xl md:text-6xl font-extrabold mb-6 drop-shadow-lg">
          Barangay Services Made Simple
        </h2>
        <p className="max-w-2xl text-lg mb-8 text-gray-100 leading-relaxed">
          Request, track, and receive your barangay clearances without the
          hassle. Bringing transparency, speed, and convenience to our
          community.
        </p>
        <button
          onClick={() => setShowAuth(true)}
          className="bg-yellow-400 text-green-900 px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-yellow-300 transition"
        >
          Get Started
        </button>
      </header>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-4xl font-extrabold text-center text-green-800 mb-12">
            Key Features
          </h3>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                icon: <ShieldCheck size={40} />,
                title: "Secure Requests",
                desc: "Submit clearance and certificate requests online with confidence and safety.",
              },
              {
                icon: <ClipboardList size={40} />,
                title: "Track Status",
                desc: "Check request status anytime: Pending, Approved, Declined, or Released.",
              },
              {
                icon: <Users size={40} />,
                title: "Admin Management",
                desc: "Barangay staff can review, approve, or decline requests seamlessly.",
              },
              {
                icon: <Clock size={40} />,
                title: "Fast Processing",
                desc: "Skip the long queues—get your documents processed more efficiently.",
              },
              {
                icon: <ShieldCheck size={40} />,
                title: "Audit Trail",
                desc: "All admin activities are logged for transparency and accountability.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-green-50 p-8 rounded-2xl shadow hover:shadow-xl transition border border-green-100"
              >
                <div className="text-green-700 mb-4">{feature.icon}</div>
                <h4 className="text-xl font-bold mb-3 text-green-800">
                  {feature.title}
                </h4>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="py-20 bg-gradient-to-r from-yellow-50 to-green-50"
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h3 className="text-4xl font-extrabold text-green-800 mb-6">
            About the System
          </h3>
          <p className="text-gray-700 text-lg leading-relaxed">
            The Barangay Clearance Request System is built to modernize local
            government services. It removes paperwork, speeds up approval, and
            ensures residents have easy access to official documents from the
            comfort of their homes.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h3 className="text-4xl font-extrabold text-green-800 mb-6">
            Contact Us
          </h3>
          <p className="text-gray-600 mb-4">
            Have questions or concerns? Visit your Barangay Office or reach us
            here:
          </p>
          <p className="text-gray-800 font-semibold">
            📞 123-456-789-112 | ✉ Puclay@gmail.com
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-700 text-white py-6 mt-auto rounded-t-3xl shadow-inner">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-center items-center">
          <p>
            © {new Date().getFullYear()} Barangay Clearance System. All rights
            reserved.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 bg-opacity-60 z-50 px-4">
          <div className="relative bg-gradient-to-br from-green-50 to-yellow-50 rounded-2xl shadow-2xl w-full max-w-md p-8">
            {/* Close Button */}
            <button
              onClick={() => setShowAuth(false)}
              className="absolute top-3 right-3 text-green-700 hover:text-red-600 transition"
            >
              <X size={22} />
            </button>
            <Auth />
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
