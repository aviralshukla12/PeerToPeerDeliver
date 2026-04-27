import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';

const MatchDetails = () => {
  const { id } = useParams();
  const { user, loading } = useContext(AuthContext);
  const [match, setMatch] = useState(null);
  const [socket, setSocket] = useState(null);
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    const fetchMatch = async () => {
      const { data } = await api.get(`/matches/${id}`);
      setMatch(data.match);
    };
    fetchMatch();

    const newSocket = io('http://localhost:5000', { withCredentials: true });
    setSocket(newSocket);

    newSocket.emit('join_match', id);
    newSocket.on('receive_message', (msg) => {
      setChat((prev) => [...prev, msg]);
    });

    return () => newSocket.close();
  }, [id]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && socket) {
      socket.emit('send_message', { matchId: id, senderId: user._id, message });
      setChat((prev) => [...prev, { senderId: user._id, message }]);
      setMessage('');
    }
  };

  const verifyOTP = async (endpoint) => {
    try {
      await api.put(`/matches/${id}/${endpoint}`, { otp });
      window.location.reload();
    } catch (e) {
      alert('Invalid OTP');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
  if (!user) {
    window.location.href = '/login';
    return null;
  }
  if (!match) return <div className="p-8 text-center text-slate-500">Loading match...</div>;

  const isSender = user._id === match.sender._id;

  return (
    <div className="max-w-4xl mx-auto mt-8 grid md:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div className="glass-panel p-6">
          <h2 className="text-2xl font-bold mb-4">Delivery Match</h2>
          <p className="text-slate-600 mb-2">Status: <span className="font-bold text-brand-600 uppercase">{match.status}</span></p>
          <p className="text-slate-600 mb-2">Agreed Price: ₹{match.agreedPrice}</p>
          
          <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
            {isSender && match.status === 'pending_sender_confirm' && (
              <button onClick={() => api.put(`/matches/${id}/confirm`).then(() => window.location.reload())} className="btn-primary w-full">
                Confirm & Create Payment Escrow
              </button>
            )}
            {!isSender && match.status === 'confirmed' && (
              <div className="space-y-2">
                <input placeholder="Enter Pickup OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="input-field bg-white" />
                <button onClick={() => verifyOTP('pickup')} className="btn-primary w-full">Verify Pickup</button>
              </div>
            )}
            {!isSender && match.status === 'picked_up' && (
              <div className="space-y-2">
                <input placeholder="Enter Delivery OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="input-field bg-white" />
                <button onClick={() => verifyOTP('deliver')} className="btn-primary w-full">Verify Delivery</button>
              </div>
            )}
            {isSender && match.status === 'delivered' && (
              <button onClick={() => api.put(`/matches/${id}/complete`).then(() => window.location.reload())} className="btn-primary w-full bg-emerald-600 hover:bg-emerald-700">
                Release Payment to Traveler
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 flex flex-col h-[500px]">
        <h3 className="font-bold text-lg border-b border-slate-100 pb-3 mb-3">Live Chat</h3>
        <div className="flex-1 overflow-y-auto space-y-3 p-2">
          {chat.map((msg, i) => (
            <div key={i} className={`p-3 rounded-xl max-w-[80%] ${msg.senderId === user._id ? 'bg-brand-500 text-white ml-auto' : 'bg-slate-100 text-slate-800'}`}>
              {msg.message}
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} className="mt-4 flex gap-2">
          <input value={message} onChange={(e) => setMessage(e.target.value)} className="input-field py-2" placeholder="Type a message..." />
          <button type="submit" className="btn-primary py-2">Send</button>
        </form>
      </div>
    </div>
  );
};

export default MatchDetails;
