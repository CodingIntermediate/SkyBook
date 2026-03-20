import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { subscribeToUserBookings, cancelBooking } from '../../services/bookingService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { Plane, Hotel, Car, Package, Calendar, X, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const StatusBadge = ({ status }) => {
  const map = {
    confirmed: { cls: 'badge-success', icon: <CheckCircle size={12} />, label: 'Confirmed' },
    pending:   { cls: 'badge-warning', icon: <Clock size={12} />, label: 'Pending' },
    cancelled: { cls: 'badge-danger',  icon: <XCircle size={12} />, label: 'Cancelled' },
  };
  const s = map[status] || map.pending;
  return <span className={`badge ${s.cls}`}>{s.icon}{s.label}</span>;
};

const Dashboard = () => {
  const { currentUser, userProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = subscribeToUserBookings(currentUser.uid, (b) => {
      setBookings(b.sort((a, bk) => (bk.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
      setLoading(false);
    });
    return unsub;
  }, [currentUser]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(id);
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled successfully');
    } catch {
      toast.error('Failed to cancel booking');
    } finally {
      setCancelling(null);
    }
  };

  // Stats
  const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
  const pending = bookings.filter((b) => b.status === 'pending').length;
  const cancelled = bookings.filter((b) => b.status === 'cancelled').length;
  const totalSpent = bookings.filter((b) => b.status === 'confirmed').reduce((sum, b) => sum + (b.totalFlightPrice || 0), 0);

  return (
    <div className="page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="heading-lg">My Dashboard</h1>
          <p className="text-secondary">Welcome back, {userProfile?.displayName || currentUser?.email} ✈️</p>
        </div>
        <Link to="/flights" className="btn btn-primary">
          <Plane size={16} /> New Booking
        </Link>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-8">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(37,99,235,0.15)' }}>✈️</div>
          <div><div className="stat-value">{bookings.length}</div><div className="stat-label">Total Bookings</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>✅</div>
          <div><div className="stat-value">{confirmed}</div><div className="stat-label">Confirmed</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>⏳</div>
          <div><div className="stat-value">{pending}</div><div className="stat-label">Pending</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>💰</div>
          <div><div className="stat-value">{formatCurrency(totalSpent)}</div><div className="stat-label">Total Spent</div></div>
        </div>
      </div>

      {/* Bookings */}
      <h2 className="heading-sm mb-4">Booking History</h2>
      {loading ? (
        <div className="loading-full"><div className="spinner" /></div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <Plane size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
          <p className="text-muted mb-4">No bookings yet. Start exploring!</p>
          <Link to="/flights" className="btn btn-primary">Search Flights</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {bookings.map((booking) => (
            <div key={booking.id} className="card animate-in">
              <div className="flex items-center justify-between flex-wrap" style={{ gap: 12 }}>
                <div className="flex items-center gap-4">
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plane size={22} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>
                      {booking.flightDetails?.origin || '—'} → {booking.flightDetails?.destination || '—'}
                    </div>
                    <div className="text-muted text-sm">
                      {booking.type === 'round-trip' ? '⇌ Round Trip' : '→ One Way'} · {booking.passengerCount} pax
                    </div>
                    <div className="text-muted text-sm">
                      📅 {formatDate(booking.departureDate)}
                      {booking.returnDate && ` → ${formatDate(booking.returnDate)}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {booking.totalFlightPrice && (
                    <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--brand-secondary)' }}>
                      {formatCurrency(booking.totalFlightPrice)}
                    </span>
                  )}
                  <StatusBadge status={booking.status} />
                  {booking.status !== 'cancelled' && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancelling === booking.id}
                    >
                      {cancelling === booking.id ? '...' : <><X size={14} />Cancel</>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
