import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useBundle } from '../../contexts/BundleContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, getTripDuration } from '../../utils/helpers';
import { createBooking, updateBookingStatus } from '../../services/bookingService';
import { createBundle } from '../../services/bundleService';
import { createPayment } from '../../services/paymentService';
import { createNotification } from '../../services/notificationService';
import { Package, Hotel, Car, Plane, CreditCard } from 'lucide-react';
import { toast } from 'react-toastify';

const Bundle = () => {
  const { bundle, getTotalPrice, clearBundle } = useBundle();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const existingBookingId = location.state?.bookingId;
  const [loading, setLoading] = useState(false);

  const nights = getTripDuration(bundle.departureDate, bundle.returnDate) || 1;
  const days = nights;
  const total = getTotalPrice();

  const handleConfirmBundle = async () => {
    setLoading(true);
    try {
      let bookingId = existingBookingId;

      if (!bookingId) {
        bookingId = await createBooking({
          userId: currentUser.uid,
          flightId: bundle.flight?.id,
          returnFlightId: bundle.returnFlight?.id || null,
          type: bundle.tripType,
          passengerCount: bundle.passengers,
          departureDate: bundle.departureDate,
          returnDate: bundle.returnDate,
          flightDetails: bundle.flight,
          returnFlightDetails: bundle.returnFlight,
          totalFlightPrice: (bundle.flight?.price + (bundle.returnFlight?.price || 0)) * bundle.passengers,
        });
      }

      const bundleId = await createBundle({
        userId: currentUser.uid,
        flightBookingId: bookingId,
        hotelId: bundle.hotel?.id || null,
        carId: bundle.car?.id || null,
        totalPrice: total,
      });

      navigate('/payment', { state: { bookingId, bundleId, total } });
    } catch (err) {
      toast.error('Failed to create bundle. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const flightPrice = (bundle.flight?.price + (bundle.returnFlight?.price || 0)) * (bundle.passengers || 1);

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <h1 className="heading-lg mb-2">Your Travel Bundle</h1>
      <p className="text-secondary mb-8">Review and customize your bundled booking</p>

      <div className="card">
        {/* Flight */}
        <div className="bundle-row">
          <div className="flex items-center gap-3">
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(37,99,235,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plane size={20} color="var(--brand-primary)" />
            </div>
            <div>
              <div className="font-semibold">
                {bundle.flight ? `${bundle.flight.origin} → ${bundle.flight.destination}` : 'No flight selected'}
              </div>
              {bundle.flight && <div className="text-muted text-sm">{bundle.passengers} passenger{bundle.passengers > 1 ? 's' : ''} · {bundle.flight.class}</div>}
              {bundle.returnFlight && <div className="text-muted text-sm">+ Return: {bundle.returnFlight.origin} → {bundle.returnFlight.destination}</div>}
            </div>
          </div>
          <div className="text-right">
            <div style={{ fontWeight: 700 }}>{formatCurrency(flightPrice)}</div>
          </div>
        </div>

        {/* Hotel */}
        {bundle.hotel && (
          <div className="bundle-row">
            <div className="flex items-center gap-3">
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Hotel size={20} color="var(--success)" />
              </div>
              <div>
                <div className="font-semibold">{bundle.hotel.name}</div>
                <div className="text-muted text-sm">{bundle.hotel.city} · {nights} night{nights > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div className="text-right">
              <div style={{ fontWeight: 700 }}>{formatCurrency(bundle.hotel.pricePerNight * nights)}</div>
              <div className="text-muted text-sm">{formatCurrency(bundle.hotel.pricePerNight)}/night</div>
            </div>
          </div>
        )}

        {/* Car */}
        {bundle.car && (
          <div className="bundle-row">
            <div className="flex items-center gap-3">
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Car size={20} color="var(--warning)" />
              </div>
              <div>
                <div className="font-semibold">{bundle.car.make} {bundle.car.model}</div>
                <div className="text-muted text-sm">{bundle.car.city} · {days} day{days > 1 ? 's' : ''}</div>
              </div>
            </div>
            <div className="text-right">
              <div style={{ fontWeight: 700 }}>{formatCurrency(bundle.car.pricePerDay * days)}</div>
              <div className="text-muted text-sm">{formatCurrency(bundle.car.pricePerDay)}/day</div>
            </div>
          </div>
        )}

        {/* Total */}
        <div className="bundle-total" style={{ borderTop: '2px solid var(--border)', marginTop: 8 }}>
          <span>Total Amount</span>
          <span style={{ color: 'var(--brand-secondary)' }}>{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="flex gap-3 justify-end mt-6">
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
        <button className="btn btn-primary btn-lg" onClick={handleConfirmBundle} disabled={loading || !bundle.flight}>
          <CreditCard size={18} /> {loading ? 'Processing...' : 'Confirm & Pay →'}
        </button>
      </div>
    </div>
  );
};

export default Bundle;
