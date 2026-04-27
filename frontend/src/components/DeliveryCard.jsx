import React from 'react';
import { MapPin, Package, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

const DeliveryCard = ({ request, onClick }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="glass-panel p-5 cursor-pointer hover:border-brand-300 transition-colors"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg text-slate-800">{request.itemName}</h3>
          <span className="inline-flex items-center gap-1 mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            <Package className="w-3 h-3" /> {request.weightKg} kg
          </span>
        </div>
        <div className="flex items-center text-brand-600 font-bold text-lg bg-brand-50 px-3 py-1 rounded-xl">
          <IndianRupee className="w-4 h-4" />
          {request.offeredPrice}
        </div>
      </div>

      <div className="space-y-3 relative">
        <div className="absolute left-2.5 top-3 bottom-3 w-0.5 bg-slate-200"></div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-white p-1 rounded-full border border-slate-200">
            <MapPin className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Pickup</p>
            <p className="text-sm font-medium text-slate-800">{request.pickupCity}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-white p-1 rounded-full border border-slate-200">
            <MapPin className="w-4 h-4 text-rose-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Drop-off</p>
            <p className="text-sm font-medium text-slate-800">{request.dropCity}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {request.sender?.avatar ? (
            <img src={request.sender.avatar} alt="Sender" className="w-6 h-6 rounded-full" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-slate-200"></div>
          )}
          <span className="text-sm text-slate-600">{request.sender?.name || 'Sender'}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-lg ${
          request.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-700'
        }`}>
          {request.status}
        </span>
      </div>
    </motion.div>
  );
};

export default DeliveryCard;
