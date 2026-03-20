import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBundle } from '../../contexts/BundleContext';
import { useAuth } from '../../contexts/AuthContext';
import { createBooking } from '../../services/bookingService';
import { formatCurrency, formatTime, formatDate, formatDuration, isLongTrip } from '../../utils/helpers';
import SmartSuggestModal from '../../components/SmartSuggestModal';
import { Plane, User, CreditCard, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const STEPS = ['Flight', 'Passengers', 'Confirm'];

const Booking = () => {
  const { bundle, setTripMeta } = useBundle();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [passengers, setPassengers] = useState(
    Array.from({ length: bundle.passengers || 1 }, () => ({ firstName: '', lastName: '', dob: '', passport: '' }))
  );
  const [loading, setLoading] = useState(false);
  const [showSuggest, setShowSuggest] = useState(false);
  const [bookingId, setBookingId] = useState(null);

  useEffect(() => {
    if (!bundle.flight) navigate('/flights');
  }, [bundle.flight]);

  const updatePassenger = (i, field, val) => {
    const updated = [...passengers];
    updated[i] = { ...updated[i], [field]: val };
    setPassengers(updated);
  };

  const validatePassengers = () =>
    passengers.every((p) => p.firstName && p.lastName);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const id = await createBooking({
        userId: currentUser.uid,
        flightId: bundle.flight.id,
        returnFlightId: bundle.returnFlight?.id || null,
        type: bundle.tripType,
        passengers,
        passengerCount: bundle.passengers,
        flightDetails: bundle.flight,
        returnFlightDetails: bundle.returnFlight || null,
        departureDate: bundle.departureDate,
        returnDate: bundle.returnDate,
        totalFlightPrice: (bundle.flight.price + (bundle.returnFlight?.price || 0)) * bundle.passengers,
      });
      setBookingId(id);

      // Smart suggestion trigger
      if (bundle.tripType === 'round-trip' && isLongTrip(bundle.departureDate, bundle.returnDate)) {
        setShowSuggest(true);
      } else {
        navigate('/payment', { state: { bookingId: id } });
      }
    } catch (err) {
      toast.error('Booking failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestClose = (accepted) => {
    setShowSuggest(false);
    if (accepted) {
      navigate('/bundle', { state: { bookingId } });
    } else {
      navigate('/payment', { state: { bookingId } });
    }
  };

  if (!bundle.flight) return null;

  return (
    <div className="page">
      <h1 className="heading-lg mb-6">Book Your Flight</h1>

      {/* Step Indicator */}
      <div className="steps mb-8">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            {i > 0 && <div className={`step-line ${i <= step ? 'done' : ''}`} />}
            <div className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="step-num">{i < step ? '✓' : i + 1}</div>
              <div className="step-label">{s}</div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Flight Summary */}
      {step === 0 && (
        <div className="animate-in">
          <div className="card mb-4">
            <h3 className="heading-sm mb-4">✈️ Outbound Flight</h3>
            <FlightSummary flight={bundle.flight} passengers={bundle.passengers} />
          </div>
          {bundle.returnFlight && (
            <div className="card mb-4">
              <h3 className="heading-sm mb-4">↩️ Return Flight</h3>
              <FlightSummary flight={bundle.returnFlight} passengers={bundle.passengers} />
            </div>
          )}
          <div className="card mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-secondary">Total Flight Cost</span>
            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--brand-secondary)' }}>
              {formatCurrency((bundle.flight.price + (bundle.returnFlight?.price || 0)) * bundle.passengers)}
            </span>
          </div>
          <div className="flex justify-between">
            <button className="btn btn-ghost" onClick={() => navigate('/flights')}>← Back to Search</button>
            <button className="btn btn-primary btn-lg" onClick={() => setStep(1)}>Continue →</button>
          </div>
        </div>
      )}

      {/* Step 1: Passenger Details */}
      {step === 1 && (
        <div className="animate-in">
          <h3 className="heading-sm mb-4">Passenger Details</h3>
          {passengers.map((p, i) => (
            <div key={i} className="card mb-4">
              <h4 style={{ fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Passenger {i + 1}</h4>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input className="form-input" placeholder="John" value={p.firstName}
                    onChange={(e) => updatePassenger(i, 'firstName', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input className="form-input" placeholder="Smith" value={p.lastName}
                    onChange={(e) => updatePassenger(i, 'lastName', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" className="form-input" value={p.dob}
                    onChange={(e) => updatePassenger(i, 'dob', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Passport Number</label>
                  <input className="form-input" placeholder="A12345678" value={p.passport}
                    onChange={(e) => updatePassenger(i, 'passport', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between">
            <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
            <button className="btn btn-primary btn-lg" onClick={() => validatePassengers() && setStep(2)} disabled={!validatePassengers()}>
              Review Booking →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Confirm */}
      {step === 2 && (
        <div className="animate-in">
          <div className="card mb-4">
            <h3 className="heading-sm mb-4">Booking Summary</h3>
            <FlightSummary flight={bundle.flight} passengers={bundle.passengers} />
            {bundle.returnFlight && <><div className="divider" /><FlightSummary flight={bundle.returnFlight} passengers={bundle.passengers} /></>}
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="font-semibold">Total to pay now</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--brand-secondary)' }}>
                {formatCurrency((bundle.flight.price + (bundle.returnFlight?.price || 0)) * bundle.passengers)}
              </span>
            </div>
          </div>
          <div className="flex justify-between">
            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-primary btn-lg" onClick={handleConfirm} disabled={loading}>
              {loading ? 'Processing...' : '✓ Confirm & Pay →'}
            </button>
          </div>
        </div>
      )}

      {showSuggest && <SmartSuggestModal onClose={handleSuggestClose} />}
    </div>
  );
};

const FlightSummary = ({ flight, passengers }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
    <div>
      <div style={{ fontWeight: 700, fontSize: 18 }}>{flight.origin} → {flight.destination}</div>
      <div className="text-muted text-sm mt-1">{flight.airline} · {flight.flightNo} · {flight.class}</div>
      <div className="text-sm mt-1">{formatTime(flight.departureTime)} → {formatTime(flight.arrivalTime)} · {formatDuration(flight.duration)}</div>
    </div>
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--brand-secondary)' }}>
        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(flight.price * passengers)}
      </div>
      <div className="text-muted text-sm">{passengers} × ${flight.price}</div>
    </div>
  </div>
);

export default Booking;
