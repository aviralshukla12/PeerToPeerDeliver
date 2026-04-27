import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Star, Edit3, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Profile = () => {
  const { user, loading, updateUser } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', city: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
  if (!user) return <div className="p-8 text-center text-slate-500">Please sign in to view your profile.</div>;

  const startEdit = () => {
    setForm({ name: user.name || '', phone: user.phone || '', city: user.city || '' });
    setError('');
    setSuccess('');
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.user);
      setSuccess('Profile updated!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 px-4 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8"
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
            <div className="flex-shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-brand-100 shadow-lg" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center border-4 border-brand-100 shadow-lg">
                  <User className="w-12 h-12 text-slate-400" />
                </div>
              )}
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-slate-900">{user.name}</h1>
              <p className={`font-medium mt-1 ${user.isVerified ? 'text-green-600' : 'text-slate-400'}`}>
                {user.isVerified ? '✓ Verified User' : 'Unverified User'}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              onClick={startEdit}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-600 border border-brand-200 rounded-xl hover:bg-brand-50 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </button>
          )}
        </div>

        {/* Success message */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-medium"
            >
              ✓ {success}
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {/* Email - never editable */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <Mail className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-slate-400 mb-0.5">Email</p>
              <span className="text-slate-700 text-sm truncate block">{user.email}</span>
            </div>
          </div>

          {/* Name */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <User className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 mb-0.5">Full Name</p>
              {editing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full text-sm border border-brand-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
                />
              ) : (
                <span className="text-slate-700 text-sm">{user.name || 'Not set'}</span>
              )}
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <Phone className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 mb-0.5">Phone</p>
              {editing ? (
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full text-sm border border-brand-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
                  placeholder="Enter phone number"
                />
              ) : (
                <span className="text-slate-700 text-sm">{user.phone || 'No phone added'}</span>
              )}
            </div>
          </div>

          {/* City */}
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-400 mb-0.5">City</p>
              {editing ? (
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full text-sm border border-brand-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
                  placeholder="Enter your city"
                />
              ) : (
                <span className="text-slate-700 text-sm">{user.city || 'No city added'}</span>
              )}
            </div>
          </div>
        </div>

        {/* Edit action buttons */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 mb-8"
            >
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={cancelEdit}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 text-slate-600 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ratings */}
        <div className="flex justify-start gap-10 pt-6 border-t border-slate-100">
          <div>
            <p className="text-sm text-slate-500 mb-1">Sender Rating</p>
            <div className="flex items-center gap-1 font-bold text-lg text-slate-800">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              {user.ratingAsSender || 'New'}
            </div>
          </div>
          <div className="w-px bg-slate-200" />
          <div>
            <p className="text-sm text-slate-500 mb-1">Traveler Rating</p>
            <div className="flex items-center gap-1 font-bold text-lg text-slate-800">
              <Star className="w-5 h-5 text-brand-500 fill-brand-500" />
              {user.ratingAsTraveler || 'New'}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
