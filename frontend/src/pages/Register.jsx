import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', city: '' });
  const { register, user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      alert('Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 mb-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">Create an account</h2>
          <p className="text-slate-500 mt-2">Join PeerDeliver today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 ml-1">Full Name</label>
            <input name="name" type="text" onChange={handleChange} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 ml-1">Email</label>
            <input name="email" type="email" onChange={handleChange} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 ml-1">Phone</label>
            <input name="phone" type="text" onChange={handleChange} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 ml-1">City</label>
            <input name="city" type="text" onChange={handleChange} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 ml-1">Password</label>
            <input name="password" type="password" onChange={handleChange} className="input-field mt-1" required />
          </div>

          <button type="submit" className="btn-primary w-full py-3 text-lg mt-4">
            Sign Up
          </button>
        </form>

        <p className="text-center mt-6 text-slate-600">
          Already have an account? <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
