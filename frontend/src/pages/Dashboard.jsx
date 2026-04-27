import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import DeliveryCard from '../components/DeliveryCard';
import TripCard from '../components/TripCard';
import { useNavigate } from 'react-router-dom';
import { Package, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('sender');
  const [requests, setRequests] = useState([]);
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
    if (user) {
      const fetchData = async () => {
        try {
          if (activeTab === 'sender') {
            const { data } = await api.get('/deliveries/my');
            setRequests(data.requests || []);
          } else {
            const { data } = await api.get('/trips/my');
            setTrips(data.trips || []);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchData();
    }
  }, [activeTab, user, loading, navigate]);

  return (
    <div className="max-w-5xl mx-auto mt-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your deliveries and trips</p>
        </div>
      </div>

      <div className="flex gap-4 mb-8 border-b border-slate-200 pb-px">
        <button
          onClick={() => setActiveTab('sender')}
          className={`flex items-center gap-2 pb-4 px-2 font-medium transition-colors relative ${activeTab === 'sender' ? 'text-brand-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Package className="w-5 h-5" /> My Packages
          {activeTab === 'sender' && <motion.div layoutId="underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500" />}
        </button>
        <button
          onClick={() => setActiveTab('traveler')}
          className={`flex items-center gap-2 pb-4 px-2 font-medium transition-colors relative ${activeTab === 'traveler' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Navigation className="w-5 h-5" /> My Trips
          {activeTab === 'traveler' && <motion.div layoutId="underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
        </button>
      </div>

      {activeTab === 'sender' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.length > 0 ? (
            requests.map(req => (
              <DeliveryCard key={req._id} request={req} onClick={() => {}} />
            ))
          ) : (
            <div className="col-span-full glass-panel p-12 text-center text-slate-500">
              <Package className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>You haven't requested any deliveries yet.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'traveler' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.length > 0 ? (
            trips.map(trip => (
              <TripCard key={trip._id} trip={trip} onClick={() => {}} />
            ))
          ) : (
            <div className="col-span-full glass-panel p-12 text-center text-slate-500">
              <Navigation className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>You haven't registered any trips yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
