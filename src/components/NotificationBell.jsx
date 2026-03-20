import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToNotifications, markNotificationRead } from '../services/notificationService';

const NotificationBell = () => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = subscribeToNotifications(currentUser.uid, setNotifications);
    return unsub;
  }, [currentUser]);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const unread = notifications.filter((n) => !n.read).length;

  const handleOpen = () => setOpen((o) => !o);
  const handleRead = async (id) => { await markNotificationRead(id); };

  const getIcon = (type) => type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️';

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="notification-bell" onClick={handleOpen}>
        <Bell size={18} />
        {unread > 0 && <span className="notif-badge">{unread}</span>}
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 8px)',
          width: 340, maxHeight: 400, overflowY: 'auto',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
          zIndex: 999,
        }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
            Notifications {unread > 0 && <span className="badge badge-danger" style={{ marginLeft: 8 }}>{unread} new</span>}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>No notifications yet</div>
          ) : (
            [...notifications]
              .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
              .map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleRead(n.id)}
                  style={{
                    padding: '12px 20px', cursor: 'pointer',
                    background: n.read ? 'transparent' : 'rgba(37,99,235,0.08)',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    transition: 'background 0.2s',
                  }}
                >
                  <span style={{ fontSize: 18 }}>{getIcon(n.type)}</span>
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{n.message}</div>
                    {!n.read && <div style={{ fontSize: 11, color: 'var(--brand-secondary)', marginTop: 2, fontWeight: 600 }}>Click to mark read</div>}
                  </div>
                </div>
              ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
