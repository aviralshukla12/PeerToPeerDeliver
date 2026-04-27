import React from 'react';
import { Calendar, MapPin, Navigation, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

const TripCard = ({ trip, onClick }) => {
  const date = new Date(trip.travelDate).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="glass-panel p-5 cursor-pointer hover:border-blue-300 transition-colors"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          {trip.traveler?.avatar ? (
            <img src={trip.traveler.avatar} alt="Traveler" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-bold text-sm">T</span>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-sm text-slate-800">{trip.traveler?.name || 'Traveler'}</h3>
            <div className="flex items-center text-xs text-slate-500 gap-1">
              <Calendar className="w-3 h-3" /> {date}
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block bg-blue-50 text-blue-600 font-bold text-xs px-2.5 py-1 rounded-xl">
            {trip.availableCapacityKg} kg left
          </span>
        </div>
      </div>

      <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-between border border-slate-100">
        <div className="flex flex-col items-center flex-1">
          <MapPin className="w-5 h-5 text-slate-400 mb-1" />
          <span className="text-sm font-semibold text-slate-800 truncate w-full text-center">{trip.fromCity}</span>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center px-2">
          <div className="w-full h-px bg-slate-300 relative border-dashed border-t border-slate-300">
            <Navigation className="w-4 h-4 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rotate-90" />
          </div>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-2">{trip.transportMode}</span>
        </div>

        <div className="flex flex-col items-center flex-1">
          <MapPin className="w-5 h-5 text-brand-500 mb-1" />
          <span className="text-sm font-semibold text-slate-800 truncate w-full text-center">{trip.toCity}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TripCard;
