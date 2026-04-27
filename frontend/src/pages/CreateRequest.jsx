import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
const CreateRequest = () => {
  const [formData, setFormData] = useState({ itemName: '', pickupCity: '', dropCity: '', weightKg: '', offeredPrice: '' });
  const { user, loading } = React.useContext(AuthContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (Number(formData.weightKg) <= 0 || Number(formData.offeredPrice) <= 0) {
      alert("Weight and Price must be greater than 0");
      return;
    }

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      
      // Auto-fill missing required DB fields for testing
      data.append('pickupAddress', formData.pickupCity + ' Area');
      data.append('dropAddress', formData.dropCity + ' Area');
      data.append('receiverName', 'Recipient Name');
      data.append('receiverPhone', '9999999999');
      data.append('deliveryBy', new Date(Date.now() + 86400000).toISOString());
      data.append('category', 'General');
      data.append('size', 'small');

      await api.post('/deliveries', data);
      navigate('/dashboard');
    } catch (err) {
      alert(`Error creating request: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 glass-panel p-8">
      <h2 className="text-2xl font-bold mb-6">Send a Package</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="itemName" placeholder="Item Name" onChange={handleChange} className="input-field" required />
        <div className="grid grid-cols-2 gap-4">
          <input name="pickupCity" placeholder="Pickup City" onChange={handleChange} className="input-field" required />
          <input name="dropCity" placeholder="Drop City" onChange={handleChange} className="input-field" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input name="weightKg" type="number" min="0" step="any" placeholder="Weight (kg)" onChange={handleChange} className="input-field" required />
          <input name="offeredPrice" type="number" min="0" step="any" placeholder="Offered Price (₹)" onChange={handleChange} className="input-field" required />
        </div>
        <button type="submit" className="btn-primary w-full mt-4">Create Request</button>
      </form>
    </div>
  );
};

export default CreateRequest;
