import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';

export const AboutUs: React.FC<{ onOpenDesigner: () => void }> = ({ onOpenDesigner }) => {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
          Our Heritage & Craft
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Where Industrial Precision Meets Custom Art
        </h1>
        <p className="text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Founded with a singular mission: to eliminate ugly, bulky, yellowing phone cases and replace them with museum-grade, drop-tested protective art that expresses your personality.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
          <span className="text-xs text-purple-400 font-bold uppercase">01. Japanese UV Print Tech</span>
          <h3 className="text-base font-bold text-white">1200 DPI Sublimation</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Our specialized multi-spectrum UV curing tunnels fuse pigmented inks into the molecular matrix of the polycarbonate. The result is zero fading, zero chipping, and zero peeling—guaranteed for life.
          </p>
        </div>

        <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
          <span className="text-xs text-purple-400 font-bold uppercase">02. Ballistic Drop Armor</span>
          <h3 className="text-base font-bold text-white">10ft Military Drop Certified</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Every case geometry undergoes computer drop simulations and real-world 10ft concrete drop testing. Raised camera islands shield lenses from direct surface scratches.
          </p>
        </div>

        <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
          <span className="text-xs text-purple-400 font-bold uppercase">03. 16+ Brands Supported</span>
          <h3 className="text-base font-bold text-white">Laser Scan Accuracy</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            From the newest iPhone 16 Pro to Galaxy S24 Ultra, OnePlus, Pixel, and Nothing Phone, we maintain sub-millimeter laser scans for perfect button tactile feedback.
          </p>
        </div>
      </div>

      <div className="p-8 bg-neutral-900/60 border border-purple-900/40 rounded-3xl text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Create Your Custom Smartphone Cover Today</h2>
        <p className="text-xs text-neutral-400 max-w-md mx-auto">
          Upload any portrait, couple photo, pet picture, or artwork and inspect live on our 3D mockup studio.
        </p>
        <button
          onClick={onOpenDesigner}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg transition-colors"
        >
          Open Custom Studio
        </button>
      </div>
    </div>
  );
};

export const ContactUs: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
          We're Here to Help
        </span>
        <h1 className="text-3xl font-bold text-white">Contact Aura Customer Support</h1>
        <p className="text-xs text-neutral-400">
          Have a question about custom printing, delivery time, or phone model compatibility?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-start gap-4">
            <Mail className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-white">Email Us</h3>
              <p className="text-xs text-neutral-400 mt-1">support@auracases.store</p>
              <span className="text-[10px] text-neutral-500">Average response time: &lt; 2 hours</span>
            </div>
          </div>

          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-start gap-4">
            <Phone className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-white">WhatsApp & Phone Support</h3>
              <p className="text-xs text-neutral-400 mt-1">+91 98765 43210</p>
              <span className="text-[10px] text-neutral-500">Mon - Sat: 9:00 AM - 8:00 PM IST</span>
            </div>
          </div>

          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-start gap-4">
            <MapPin className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-white">Printing & Production Lab</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Aura Studio Labs, Cyber Park Sector 18, Gurugram / Bengaluru, India
              </p>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-12 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Message Dispatched</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Thank you, {formData.name}. Our customer care team has received your inquiry and will reply to {formData.email} shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-300 font-semibold block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Maya Iyer"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-neutral-300 font-semibold block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. maya@example.com"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-neutral-300 font-semibold block mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Order Tracking / Model Compatibility / Bulk Order"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-neutral-300 font-semibold block mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your question or provide your order ID..."
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const PoliciesPage: React.FC<{ initialPolicy?: string }> = ({ initialPolicy = 'shipping' }) => {
  const [tab, setTab] = useState<'shipping' | 'returns' | 'privacy' | 'terms'>('shipping');

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
          Customer Policies
        </span>
        <h1 className="text-3xl font-bold text-white">Policies & Guarantee Terms</h1>
      </div>

      <div className="flex items-center justify-center gap-2 border-b border-neutral-800 pb-4 overflow-x-auto">
        <button
          onClick={() => setTab('shipping')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            tab === 'shipping' ? 'bg-purple-600 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          Shipping Policy
        </button>
        <button
          onClick={() => setTab('returns')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            tab === 'returns' ? 'bg-purple-600 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          Return & Refund Policy
        </button>
        <button
          onClick={() => setTab('privacy')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            tab === 'privacy' ? 'bg-purple-600 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          Privacy Policy
        </button>
        <button
          onClick={() => setTab('terms')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            tab === 'terms' ? 'bg-purple-600 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          Terms & Conditions
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 text-neutral-300 text-xs leading-relaxed space-y-4">
        {tab === 'shipping' && (
          <>
            <h2 className="text-base font-bold text-white">Shipping & Delivery Guidelines</h2>
            <p>
              All mobile covers are customized and printed on-demand at our precision UV facility.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-400">
              <li><strong>Production Time:</strong> 24 to 48 hours for high-res UV printing and anti-scratch curing.</li>
              <li><strong>Standard Delivery:</strong> 3 to 5 business days across all metro cities and tier 1/2 regions. Free on orders above $35.</li>
              <li><strong>Express Air Delivery:</strong> 1 to 2 business days with priority queueing for $9.99.</li>
              <li><strong>Real-time Tracking:</strong> Every parcel includes an active tracking number with live status notifications via SMS and email.</li>
            </ul>
          </>
        )}

        {tab === 'returns' && (
          <>
            <h2 className="text-base font-bold text-white">7-Day Free Replacement & Refund Guarantee</h2>
            <p>
              We stand 100% behind the print quality and compatibility of every case we make.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-400">
              <li>If the cover received has any defect, misprint, or wrong model cutout, we will immediately send a free replacement without asking you to return the original.</li>
              <li>If you wish to return a non-custom cover, initiate a return within 7 days of delivery.</li>
              <li>Refunds are processed back to the original payment source within 3-5 banking days.</li>
            </ul>
          </>
        )}

        {tab === 'privacy' && (
          <>
            <h2 className="text-base font-bold text-white">Customer Data & Photo Privacy</h2>
            <p>
              Your personal photos uploaded to the custom designer tool are processed securely and strictly used for printing your physical phone case. We never sell, share, or publish your photos.
            </p>
          </>
        )}

        {tab === 'terms' && (
          <>
            <h2 className="text-base font-bold text-white">Terms of Service</h2>
            <p>
              By purchasing from Aura Cases, you acknowledge that color tones may have minor variations between digital screen calibrations (RGB) and physical UV pigments (CMYK).
            </p>
          </>
        )}
      </div>
    </div>
  );
};
