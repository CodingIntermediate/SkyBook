import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRightLeft, Plane, Calendar, Users } from 'lucide-react';
import { searchFlights } from '../../services/flightService';
import { useBundle } from '../../contexts/BundleContext';
import { formatCurrency, formatTime, formatDate, formatDuration, getTodayString, addDays } from '../../utils/helpers';

const AIRPORTS = [
  'New York (JFK)', 'London (LHR)', 'Paris (CDG)', 'Dubai (DXB)',
  'Tokyo (NRT)', 'Sydney (SYD)', 'Rome (FCO)', 'Berlin (BER)',
  'Mumbai (BOM)', 'Singapore (SIN)', 'Toronto (YYZ)', 'Frankfurt (FRA)',
  'Amsterdam (AMS)', 'Barcelona (BCN)',
];

const FlightCard = ({ flight, selected, onSelect }) => (
  <div className={`flight-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(flight)}>
    <div>
      <div className="flight-airline">{flight.airline}</div>
      <div className="flight-number">{flight.flightNo}</div>
    </div>
    <div className="flight-route" style={{ flex: 2 }}>
      <div style={{ textAlign: 'center' }}>
        <div className="flight-time">{formatTime(flight.departureTime)}</div>
        <div className="flight-city">{flight.originCode}</div>
      </div>
      <div className="flight-route-line" />
      <div style={{ textAlign: 'center' }}>
        <div className="flight-duration">{formatDuration(flight.duration)}</div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div className="flight-time">{formatTime(flight.arrivalTime)}</div>
        <div className="flight-city">{flight.destinationCode}</div>
      </div>
    </div>
    <div style={{ textAlign: 'center' }}>
      <span className="badge badge-primary">{flight.class}</span>
    </div>
    <div style={{ textAlign: 'right' }}>
      <div className="flight-price">{formatCurrency(flight.price)}</div>
      <div className="flight-class" style={{ color: 'var(--text-muted)', fontSize: 12 }}>per person</div>
      <button className={`btn btn-sm mt-2 ${selected ? 'btn-success' : 'btn-primary'}`} style={{ minWidth: 80 }}>
        {selected ? '✓ Selected' : 'Select'}
      </button>
    </div>
  </div>
);

const FlightSearch = () => {
  const [searchParams, setSearchParams] = useState({
    origin: '', destination: '', departureDate: getTodayString(),
    returnDate: '', tripType: 'round-trip', passengers: 1, class: 'Any',
  });
  const [outboundFlights, setOutboundFlights] = useState([]);
  const [returnFlights, setReturnFlights] = useState([]);
  const [selectedOut, setSelectedOut] = useState(null);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('price');
  const { setFlight, setReturnFlight, setTripMeta } = useBundle();
  const navigate = useNavigate();

  const swap = () => setSearchParams((p) => ({ ...p, origin: p.destination, destination: p.origin }));

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchParams.origin || !searchParams.destination) return setError('Please enter origin and destination');
    setError(''); setLoading(true); setSearched(true);

    const originCity = searchParams.origin.split('(')[0].trim();
    const destCity = searchParams.destination.split('(')[0].trim();

    try {
      const out = await searchFlights({ origin: originCity, destination: destCity, flightClass: searchParams.class });
      setOutboundFlights(out);

      if (searchParams.tripType === 'round-trip' && searchParams.returnDate) {
        const ret = await searchFlights({ origin: destCity, destination: originCity, flightClass: searchParams.class });
        setReturnFlights(ret);
      }
    } catch (err) {
      setError('Failed to search flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sortFlights = (flights) => {
    const copy = [...flights];
    if (sortBy === 'price') return copy.sort((a, b) => a.price - b.price);
    if (sortBy === 'duration') return copy.sort((a, b) => a.duration - b.duration);
    return copy;
  };

  const handleProceed = () => {
    if (!selectedOut) return;
    setFlight(selectedOut);
    setReturnFlight(searchParams.tripType === 'round-trip' ? selectedReturn : null);
    setTripMeta({
      passengers: searchParams.passengers,
      tripType: searchParams.tripType,
      departureDate: searchParams.departureDate,
      returnDate: searchParams.returnDate,
    });
    navigate('/booking');
  };

  const canProceed = selectedOut && (searchParams.tripType === 'one-way' || selectedReturn);

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <div className="hero-content">
          <h1 className="heading-xl" style={{ color: '#fff', marginBottom: 12 }}>
            Fly Anywhere. Book Everything.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18, marginBottom: 32 }}>
            Search flights to any destination worldwide
          </p>
        </div>
      </div>

      {/* Search Form */}
      <div style={{ maxWidth: 1000, margin: '-40px auto 0', padding: '0 24px', position: 'relative', zIndex: 10 }}>
        <div className="glass-card" style={{ padding: 28 }}>
          {/* Trip type */}
          <div className="flex gap-2 mb-4">
            {['one-way', 'round-trip'].map((t) => (
              <button
                key={t}
                className={`btn btn-sm ${searchParams.tripType === t ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setSearchParams((p) => ({ ...p, tripType: t }))}
              >
                {t === 'one-way' ? '→ One Way' : '⇌ Round Trip'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: 12, alignItems: 'end', marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">From</label>
                <input
                  list="airports-from"
                  className="form-input"
                  placeholder="City or airport"
                  value={searchParams.origin}
                  onChange={(e) => setSearchParams((p) => ({ ...p, origin: e.target.value }))}
                />
                <datalist id="airports-from">{AIRPORTS.map((a) => <option key={a} value={a} />)}</datalist>
              </div>
              <button type="button" onClick={swap} className="btn btn-ghost" style={{ padding: '10px', borderRadius: '50%', marginBottom: 0 }}>
                <ArrowRightLeft size={16} />
              </button>
              <div className="form-group">
                <label className="form-label">To</label>
                <input
                  list="airports-to"
                  className="form-input"
                  placeholder="City or airport"
                  value={searchParams.destination}
                  onChange={(e) => setSearchParams((p) => ({ ...p, destination: e.target.value }))}
                />
                <datalist id="airports-to">{AIRPORTS.map((a) => <option key={a} value={a} />)}</datalist>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
              <div className="form-group">
                <label className="form-label">Departure</label>
                <input type="date" className="form-input" min={getTodayString()} value={searchParams.departureDate}
                  onChange={(e) => setSearchParams((p) => ({ ...p, departureDate: e.target.value }))} />
              </div>
              {searchParams.tripType === 'round-trip' && (
                <div className="form-group">
                  <label className="form-label">Return</label>
                  <input type="date" className="form-input" min={searchParams.departureDate || getTodayString()}
                    value={searchParams.returnDate}
                    onChange={(e) => setSearchParams((p) => ({ ...p, returnDate: e.target.value }))} />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Passengers</label>
                <select className="form-select" value={searchParams.passengers}
                  onChange={(e) => setSearchParams((p) => ({ ...p, passengers: +e.target.value }))}>
                  {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} Passenger{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Class</label>
                <select className="form-select" value={searchParams.class}
                  onChange={(e) => setSearchParams((p) => ({ ...p, class: e.target.value }))}>
                  {['Any', 'Economy', 'Business', 'First'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ whiteSpace: 'nowrap' }}>
                {loading ? '...' : <><Search size={18} /> Search</>}
              </button>
            </div>
          </form>

          {error && <div style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{error}</div>}
        </div>
      </div>

      {/* Results */}
      <div className="page" style={{ marginTop: 32 }}>
        {loading && (
          <div className="loading-full"><div className="spinner" /><span>Searching flights...</span></div>
        )}

        {searched && !loading && (
          <>
            {/* Sort controls */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-sm">
                {outboundFlights.length} outbound flight{outboundFlights.length !== 1 ? 's' : ''} found
              </h2>
              <div className="flex gap-2 items-center">
                <span className="text-sm text-muted">Sort by:</span>
                {['price', 'duration'].map((s) => (
                  <button key={s} className={`btn btn-sm ${sortBy === s ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setSortBy(s)}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Outbound Flights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
              {sortFlights(outboundFlights).length === 0 ? (
                <div className="card text-center text-muted" style={{ padding: 48 }}>No outbound flights found for this route.</div>
              ) : sortFlights(outboundFlights).map((f) => (
                <FlightCard key={f.id} flight={f} selected={selectedOut?.id === f.id} onSelect={setSelectedOut} />
              ))}
            </div>

            {/* Return Flights */}
            {searchParams.tripType === 'round-trip' && returnFlights.length > 0 && (
              <>
                <h2 className="heading-sm mb-4">Return Flights</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                  {sortFlights(returnFlights).map((f) => (
                    <FlightCard key={f.id} flight={f} selected={selectedReturn?.id === f.id} onSelect={setSelectedReturn} />
                  ))}
                </div>
              </>
            )}

            {/* Proceed button */}
            {canProceed && (
              <div style={{ position: 'sticky', bottom: 24, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary btn-lg" onClick={handleProceed}
                  style={{ boxShadow: '0 8px 32px rgba(37,99,235,0.5)' }}>
                  <Plane size={18} /> Continue to Booking →
                </button>
              </div>
            )}
          </>
        )}

        {!searched && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <Plane size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
            <p>Enter your journey details above to search flights</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightSearch;
