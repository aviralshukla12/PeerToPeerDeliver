import React, { useState, useEffect } from 'react';
import api from '../services/api';
import DeliveryCard from '../components/DeliveryCard';
import { Search, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
const FindPackages = () => {
  const [requests, setRequests] = useState([]);
  const [searchParams, setSearchParams] = useState({ pickupCity: '', dropCity: '' });
  const navigate = useNavigate();

  const fetchPackages = async (e) => {
    if (e) e.preventDefault();
    try {
      const { data } = await api.get(`/deliveries?pickupCity=${searchParams.pickupCity}&dropCity=${searchParams.dropCity}`);
      setRequests(data.requests || []);
    } catch (err) {
      console.error(err);
    }
  };

  const { user } = React.useContext(AuthContext);

  const handleAcceptPackage = async (req) => {
    if (!user) {
      alert("Please sign in to accept packages.");
      return navigate('/login');
    }
    try {
      // 1. Get the traveler's active trip
      const { data: tripData } = await api.get('/trips/my');
      if (!tripData.trips || tripData.trips.length === 0) {
        alert("You must register a Trip first before you can accept packages!");
        return navigate('/create-trip');
      }
      
      const tripId = tripData.trips[0]._id; // Use their first active trip

      // 2. Create the Match
      const { data: matchData } = await api.post('/matches', {
        deliveryRequestId: req._id,
        tripId: tripId,
        agreedPrice: req.offeredPrice
      });

      // 3. Redirect to the Match Details (OTP System)
      navigate(`/matches/${matchData.match._id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Error accepting package');
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Find Packages to Deliver</h1>
        <p className="text-slate-600 text-lg">Are you traveling? Search for packages on your route and earn money!</p>
      </div>

      <motion.form 
        onSubmit={fetchPackages}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-panel p-4 mb-12 flex flex-col md:flex-row gap-4 max-w-3xl mx-auto items-center"
      >
        <div className="flex-1 w-full relative">
          <MapPin className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Where are you leaving from? (e.g. Delhi)"
            className="input-field pl-10"
            value={searchParams.pickupCity}
            onChange={(e) => setSearchParams({ ...searchParams, pickupCity: e.target.value })}
          />
        </div>
        <div className="flex-1 w-full relative">
          <MapPin className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Where are you going? (e.g. Mumbai)"
            className="input-field pl-10"
            value={searchParams.dropCity}
            onChange={(e) => setSearchParams({ ...searchParams, dropCity: e.target.value })}
          />
        </div>
        <button type="submit" className="btn-primary flex items-center gap-2 px-8 py-3 w-full md:w-auto justify-center">
          <Search className="w-5 h-5" /> Search
        </button>
      </motion.form>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.length > 0 ? (
          requests.map(req => (
            <DeliveryCard key={req._id} request={req} onClick={() => handleAcceptPackage(req)} />
          ))
        ) : (
          <div className="col-span-full glass-panel p-12 text-center text-slate-500 mt-8">
            <Search className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-lg">No packages found for this route right now.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindPackages;
