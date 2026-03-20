import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAllBookings, updateBookingStatus } from '../../services/bookingService';
import { getAllFlights, addFlight, updateFlight } from '../../services/flightService';
import { getAllHotels, addHotel } from '../../services/hotelService';
import { getAllCars, addCar } from '../../services/carService';
import { getAllPayments } from '../../services/paymentService';
import { getDocs, collection, getCountFromServer } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { BarChart3, Users, Plane, Hotel, Car, CreditCard, RefreshCw, Plus } from 'lucide-react';
import { toast } from 'react-toastify';

const TABS = ['Overview', 'Bookings', 'Flights', 'Hotels', 'Cars', 'Payments'];

const Admin = () => {
  const { userProfile } = useAuth();
  const [tab, setTab] = useState('Overview');
  const [bookings, setBookings] = useState([]);
  const [flights, setFlights] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userCount, setUserCount] = useState(0);
  const [showAddFlight, setShowAddFlight] = useState(false);
  const [newFlight, setNewFlight] = useState({ airline: '', flightNo: '', origin: '', originCode: '', destination: '', destinationCode: '', departureTime: '', arrivalTime: '', duration: '', price: '', class: 'Economy', seats: 150 });

  const loadData = async () => {
    setLoading(true);
    const [b, f, h, c, p] = await Promise.all([
      getAllBookings(), getAllFlights(), getAllHotels(), getAllCars(), getAllPayments(),
    ]);
    setBookings(b); setFlights(f); setHotels(h); setCars(c); setPayments(p);
    try {
      const snap = await getCountFromServer(collection(db, 'users'));
      setUserCount(snap.data().count);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0);

  const handleAddFlight = async (e) => {
    e.preventDefault();
    try {
      await addFlight({ ...newFlight, price: +newFlight.price, duration: +newFlight.duration, seats: +newFlight.seats, status: 'scheduled' });
      toast.success('Flight added!');
      setShowAddFlight(false);
      loadData();
    } catch { toast.error('Failed to add flight'); }
  };

  if (!userProfile || userProfile.role !== 'admin') {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
        <h2 className="heading-md">Admin Access Required</h2>
        <p className="text-muted mt-2">This page is restricted to administrators only.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="heading-lg">Admin Dashboard</h1>
          <p className="text-secondary">Manage flights, bookings, hotels, and cars</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={loadData}><RefreshCw size={14} />Refresh</button>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 mb-6" style={{ overflowX: 'auto', paddingBottom: 4 }}>
        {TABS.map((t) => (
          <button key={t} className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading-full"><div className="spinner" /></div>
      ) : (
        <>
          {/* ── Overview ── */}
          {tab === 'Overview' && (
            <div>
              <div className="grid-4 mb-6">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(37,99,235,0.15)' }}><Users size={24} color="var(--brand-primary)" /></div>
                  <div><div className="stat-value">{userCount}</div><div className="stat-label">Total Users</div></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}><Plane size={24} color="var(--warning)" /></div>
                  <div><div className="stat-value">{bookings.length}</div><div className="stat-label">Total Bookings</div></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}><CreditCard size={24} color="var(--success)" /></div>
                  <div><div className="stat-value">{formatCurrency(totalRevenue)}</div><div className="stat-label">Revenue</div></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.15)' }}><Plane size={24} color="var(--brand-secondary)" /></div>
                  <div><div className="stat-value">{flights.length}</div><div className="stat-label">Flights Listed</div></div>
                </div>
              </div>

              {/* Recent bookings */}
              <h3 className="heading-sm mb-4">Recent Bookings</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-surface)', borderRadius: 8 }}>
                      {['ID', 'Route', 'Passengers', 'Date', 'Status'].map((h) => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 10).map((b) => (
                      <tr key={b.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 11 }}>{b.id.slice(0, 8)}…</td>
                        <td style={{ padding: '12px 16px' }}>{b.flightDetails?.origin || '—'} → {b.flightDetails?.destination || '—'}</td>
                        <td style={{ padding: '12px 16px' }}>{b.passengerCount || 1}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{formatDate(b.departureDate)}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : b.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>{b.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Bookings ── */}
          {tab === 'Bookings' && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-surface)' }}>
                    {['ID', 'User', 'Route', 'Type', 'Pax', 'Depart', 'Return', 'Status', 'Action'].map((h) => (
                      <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{b.id.slice(0, 8)}</td>
                      <td style={{ padding: '10px 12px', fontSize: 11, color: 'var(--text-muted)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.userId?.slice(0, 10)}</td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{b.flightDetails?.origin || '—'} → {b.flightDetails?.destination || '—'}</td>
                      <td style={{ padding: '10px 12px' }}><span className="badge badge-primary">{b.type}</span></td>
                      <td style={{ padding: '10px 12px' }}>{b.passengerCount}</td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', fontSize: 11, color: 'var(--text-muted)' }}>{b.departureDate}</td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', fontSize: 11, color: 'var(--text-muted)' }}>{b.returnDate || '—'}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : b.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>{b.status}</span>
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <select
                          value={b.status}
                          onChange={async (e) => {
                            await updateBookingStatus(b.id, e.target.value);
                            toast.success('Status updated');
                            loadData();
                          }}
                          className="form-select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                        >
                          {['pending', 'confirmed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ── Flights ── */}
          {tab === 'Flights' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="badge badge-primary">{flights.length} flights</span>
                <button className="btn btn-primary btn-sm" onClick={() => setShowAddFlight(true)}><Plus size={14} />Add Flight</button>
              </div>
              {showAddFlight && (
                <div className="card mb-6">
                  <h3 className="heading-sm mb-4">Add New Flight</h3>
                  <form onSubmit={handleAddFlight}>
                    <div className="grid-3 mb-4">
                      {[['Airline', 'airline'], ['Flight No', 'flightNo'], ['Origin', 'origin'], ['Origin Code', 'originCode'], ['Destination', 'destination'], ['Dest Code', 'destinationCode']].map(([label, key]) => (
                        <div key={key} className="form-group">
                          <label className="form-label">{label}</label>
                          <input className="form-input" value={newFlight[key]} onChange={(e) => setNewFlight((f) => ({ ...f, [key]: e.target.value }))} required />
                        </div>
                      ))}
                    </div>
                    <div className="grid-3 mb-4">
                      <div className="form-group"><label className="form-label">Departure Time</label><input type="datetime-local" className="form-input" value={newFlight.departureTime} onChange={(e) => setNewFlight((f) => ({ ...f, departureTime: e.target.value }))} required /></div>
                      <div className="form-group"><label className="form-label">Arrival Time</label><input type="datetime-local" className="form-input" value={newFlight.arrivalTime} onChange={(e) => setNewFlight((f) => ({ ...f, arrivalTime: e.target.value }))} required /></div>
                      <div className="form-group"><label className="form-label">Duration (min)</label><input type="number" className="form-input" value={newFlight.duration} onChange={(e) => setNewFlight((f) => ({ ...f, duration: e.target.value }))} required /></div>
                      <div className="form-group"><label className="form-label">Price ($)</label><input type="number" className="form-input" value={newFlight.price} onChange={(e) => setNewFlight((f) => ({ ...f, price: e.target.value }))} required /></div>
                      <div className="form-group"><label className="form-label">Class</label><select className="form-select" value={newFlight.class} onChange={(e) => setNewFlight((f) => ({ ...f, class: e.target.value }))}>{['Economy', 'Business', 'First'].map((c) => <option key={c}>{c}</option>)}</select></div>
                      <div className="form-group"><label className="form-label">Seats</label><input type="number" className="form-input" value={newFlight.seats} onChange={(e) => setNewFlight((f) => ({ ...f, seats: e.target.value }))} /></div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="btn btn-primary">Save Flight</button>
                      <button type="button" className="btn btn-ghost" onClick={() => setShowAddFlight(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-surface)' }}>
                      {['Flight', 'Route', 'Depart', 'Arrive', 'Duration', 'Price', 'Class', 'Seats'].map((h) => (
                        <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((f) => (
                      <tr key={f.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{f.airline} {f.flightNo}</td>
                        <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>{f.originCode} → {f.destinationCode}</td>
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: 11, whiteSpace: 'nowrap' }}>{new Date(f.departureTime).toLocaleString()}</td>
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: 11, whiteSpace: 'nowrap' }}>{new Date(f.arrivalTime).toLocaleString()}</td>
                        <td style={{ padding: '10px 12px' }}>{Math.floor(f.duration / 60)}h {f.duration % 60}m</td>
                        <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--brand-secondary)' }}>{formatCurrency(f.price)}</td>
                        <td style={{ padding: '10px 12px' }}><span className="badge badge-primary">{f.class}</span></td>
                        <td style={{ padding: '10px 12px' }}>{f.seats}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Hotels ── */}
          {tab === 'Hotels' && (
            <div>
              <div className="grid-auto">
                {hotels.map((h) => (
                  <div key={h.id} className="card">
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{h.name}</div>
                    <div className="text-muted text-sm mb-2">📍 {h.city}, {h.country} · ⭐ {h.rating}</div>
                    <div style={{ fontWeight: 700, color: 'var(--brand-secondary)' }}>{formatCurrency(h.pricePerNight)}/night</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {h.amenities?.map((a) => <span key={a} className="badge badge-primary" style={{ fontSize: 10 }}>{a}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Cars ── */}
          {tab === 'Cars' && (
            <div className="grid-auto">
              {cars.map((c) => (
                <div key={c.id} className="card">
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{c.make} {c.model}</div>
                  <div className="text-muted text-sm mb-2">📍 {c.city} · {c.type} · {c.seats} seats · {c.transmission}</div>
                  <div className="flex items-center justify-between">
                    <div style={{ fontWeight: 700, color: 'var(--brand-secondary)' }}>{formatCurrency(c.pricePerDay)}/day</div>
                    <span className={`badge ${c.available ? 'badge-success' : 'badge-danger'}`}>{c.available ? 'Available' : 'Unavailable'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Payments ── */}
          {tab === 'Payments' && (
            <div style={{ overflowX: 'auto' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="badge badge-success">{payments.length} payments · Total: {formatCurrency(totalRevenue)}</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-surface)' }}>
                    {['Payment ID', 'Booking ID', 'Amount', 'Method', 'Status', 'Date'].map((h) => (
                      <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{p.id.slice(0, 10)}</td>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{p.bookingId?.slice(0, 10) || '—'}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--brand-secondary)' }}>{formatCurrency(p.amount)}</td>
                      <td style={{ padding: '10px 12px' }}><span className="badge badge-primary">{p.method}</span></td>
                      <td style={{ padding: '10px 12px' }}><span className="badge badge-success">{p.status}</span></td>
                      <td style={{ padding: '10px 12px', fontSize: 11, color: 'var(--text-muted)' }}>{p.createdAt?.toDate ? p.createdAt.toDate().toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Admin;
