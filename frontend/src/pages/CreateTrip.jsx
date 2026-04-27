import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
const CreateTrip = () => {
  const [formData, setFormData] = useState({ fromCity: '', toCity: '', travelDate: '', transportMode: 'Train', maxWeightKg: '' });
  const { user, loading } = React.useContext(AuthContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number(formData.maxWeightKg) <= 0) {
      alert("Capacity must be greater than 0");
      return;
    }

    try {
      const payload = {
        source: formData.fromCity,
        destination: formData.toCity,
        travelDate: formData.travelDate,
        modeOfTransport: formData.transportMode.toLowerCase(),
        capacityKg: Number(formData.maxWeightKg),
        availableCapacityKg: Number(formData.maxWeightKg)
      };
      await api.post('/trips', payload);
      navigate('/dashboard');
    } catch (err) {
      alert(`Error creating trip: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 glass-panel p-8">
      <h2 className="text-2xl font-bold mb-6 text-blue-900">Register a Trip</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input name="fromCity" placeholder="From City" onChange={handleChange} className="input-field" required />
          <input name="toCity" placeholder="To City" onChange={handleChange} className="input-field" required />
        </div>
        <input name="travelDate" type="date" onChange={handleChange} className="input-field" required />
        <div className="grid grid-cols-2 gap-4">
          <select name="transportMode" onChange={handleChange} className="input-field bg-white">
            <option value="Train">Train</option>
            <option value="Flight">Flight</option>
            <option value="Bus">Bus</option>
            <option value="Car">Car</option>
            <option value="Bike">Bike</option>
          </select>
          <input name="maxWeightKg" type="number" min="0" step="any" placeholder="Available Capacity (kg)" onChange={handleChange} className="input-field" required />
        </div>
        <button type="submit" className="btn-primary bg-blue-600 hover:bg-blue-700 w-full mt-4">Register Trip</button>
      </form>
    </div>
  );
};

export default CreateTrip;
