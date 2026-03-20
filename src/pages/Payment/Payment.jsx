import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBundle } from '../../contexts/BundleContext';
import { createPayment } from '../../services/paymentService';
import { updateBookingStatus } from '../../services/bookingService';
import { createNotification } from '../../services/notificationService';
import { formatCurrency } from '../../utils/helpers';
import { CreditCard, Lock, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const Payment = () => {
  const { currentUser } = useAuth();
  const { bundle, getTotalPrice, clearBundle } = useBundle();
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingId, bundleId, total: bundleTotal } = location.state || {};

  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const totalAmount = bundleTotal || getTotalPrice();

  const formatCard = (val) => val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  const formatExpiry = (val) => val.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);

  const handlePay = async (e) => {
    e.preventDefault();
    if (card.number.replace(/\s/g, '').length !== 16) return toast.error('Enter a valid 16-digit card number');
    if (!card.name) return toast.error('Enter cardholder name');
    if (card.expiry.length !== 5) return toast.error('Enter valid expiry (MM/YY)');
    if (card.cvv.length < 3) return toast.error('Enter valid CVV');

    setLoading(true);
    try {
      await createPayment({ bookingId, userId: currentUser.uid, amount: totalAmount, method: 'card' });
      if (bookingId) await updateBookingStatus(bookingId, 'confirmed');
      await createNotification({
        userId: currentUser.uid,
        message: `💳 Payment of ${formatCurrency(totalAmount)} confirmed! Booking ID: ${bookingId?.slice(0, 8)}`,
        type: 'success',
      });
      setDone(true);
      clearBundle();
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err) {
      toast.error('Payment failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="page" style={{ maxWidth: 500, textAlign: 'center' }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
        <CheckCircle size={64} color="var(--success)" style={{ marginBottom: 16 }} />
        <h1 className="heading-lg" style={{ color: 'var(--success)' }}>Booking Confirmed!</h1>
        <p className="text-secondary mt-3 mb-6">
          Your payment of <strong>{formatCurrency(totalAmount)}</strong> was successful.
          <br />Redirecting to your dashboard...
        </p>
        <div className="spinner" style={{ margin: '0 auto' }} />
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <h1 className="heading-lg mb-2">Secure Payment</h1>
      <p className="text-secondary mb-8">Your payment info is encrypted and secure</p>

      {/* Order Summary */}
      <div className="card mb-6" style={{ background: 'rgba(37,99,235,0.06)', borderColor: 'rgba(37,99,235,0.2)' }}>
        <div className="flex items-center justify-between">
          <span className="text-secondary">Total Amount Due</span>
          <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--brand-secondary)' }}>{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {/* Card Form */}
      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <CreditCard size={20} color="var(--brand-primary)" />
          <span className="heading-sm">Card Details</span>
          <span className="flex items-center gap-1 text-sm text-muted" style={{ marginLeft: 'auto' }}>
            <Lock size={12} /> Secured by SSL
          </span>
        </div>

        <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Card Number</label>
            <input
              className="form-input"
              placeholder="1234 5678 9012 3456"
              value={card.number}
              onChange={(e) => setCard((c) => ({ ...c, number: formatCard(e.target.value) }))}
              inputMode="numeric"
              style={{ letterSpacing: '0.15em', fontSize: 18 }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Cardholder Name</label>
            <input
              className="form-input"
              placeholder="John Smith"
              value={card.name}
              onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Expiry Date</label>
              <input
                className="form-input"
                placeholder="MM/YY"
                value={card.expiry}
                onChange={(e) => setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                inputMode="numeric"
              />
            </div>
            <div className="form-group">
              <label className="form-label">CVV</label>
              <input
                className="form-input"
                placeholder="123"
                value={card.cvv}
                onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Demo cards */}
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: 'var(--text-muted)' }}>
            💡 <strong>Test Card:</strong> 4242 4242 4242 4242 · Any future expiry · Any 3-digit CVV
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Processing payment...' : <><Lock size={16} /> Pay {formatCurrency(totalAmount)}</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Payment;
