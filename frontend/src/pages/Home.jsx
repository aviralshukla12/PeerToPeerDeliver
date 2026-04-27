import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageOpen, Navigation, ShieldCheck } from 'lucide-react';

const Home = () => {
  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-100 via-transparent to-transparent opacity-50 blur-3xl"></div>
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight"
          >
            Deliver anything, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-emerald-400">
              anywhere, together.
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Connect with travelers heading your way to send packages securely, affordably, and faster than traditional couriers.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/create-request" className="btn-primary w-full sm:w-auto px-8 py-4 text-lg">
              Send a Package
            </Link>
            <Link to="/create-trip" className="glass-panel text-slate-700 hover:text-brand-600 font-semibold px-8 py-4 w-full sm:w-auto transition-colors text-lg text-center">
              Register a Trip
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8">
        {[
          { icon: PackageOpen, title: 'Cheaper Shipping', desc: 'Negotiate prices directly with travelers and skip the middleman fees.' },
          { icon: Navigation, title: 'Faster Delivery', desc: 'Same-day delivery is possible if you find a traveler leaving today.' },
          { icon: ShieldCheck, title: 'Secure Escrow', desc: 'Your money is held safely until the package is confirmed delivered.' }
        ].map((feat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="glass-panel p-8 text-center space-y-4"
          >
            <div className="w-16 h-16 mx-auto bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
              <feat.icon className="w-8 h-8 text-brand-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">{feat.title}</h3>
            <p className="text-slate-600 leading-relaxed">{feat.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
};

export default Home;
