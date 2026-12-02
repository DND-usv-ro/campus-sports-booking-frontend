import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './UserHomePage.css';
import UserBookingPage from '../UserBookingPage/UserBookingPage';
import UserProfilePage from '../UserProfilePage/UserProfilePage';

export const FACILITIES = [
  { id: 1, nume: 'Bazin', status: 'Deschis', locatie: 'Complex sportiv • Corp A', capacitate: '20 persoane / oră' },
  { id: 2, nume: 'Fitness', status: 'Deschis', locatie: 'Sală de fitness • Corp B', capacitate: '15 persoane / oră' },
  { id: 3, nume: 'Fotbal', status: 'Deschis', locatie: 'Teren principal exterior', capacitate: '12 jucători / teren' },
  { id: 4, nume: 'Baschet', status: 'Mentenanță', locatie: 'Sală polivalentă • Corp C', capacitate: '10 jucători / teren' },
];

export const SportIcon = ({ type, color = '#1e3a8a', size = 24 }) => {
  switch (type) {
    case 'Bazin':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
          <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
          <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
        </svg>
      );
    case 'Fitness':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.4 14.4 9.6 9.6" />
          <path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" />
          <path d="m21.5 21.5-1.4-1.4" />
          <path d="M3.9 3.9 2.5 2.5" />
          <path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z" />
        </svg>
      );
    case 'Fotbal':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polygon points="12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3" />
          <path d="M12 2v5M21.5 9l-5 1.3M18 20l-3.2-4.5M6 20l3.2-4.5M2.5 9l5 1.3" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M4.93 4.93c4.08 4.08 4.08 10.06 0 14.14" />
          <path d="M19.07 4.93c-4.08 4.08-4.08 10.06 0 14.14" />
          <line x1="2" y1="12" x2="22" y2="12" />
        </svg>
      );
  }
};

function UserHomePage({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('acasa');
  const [allBookings, setAllBookings] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [loading, setLoading] = useState(true);

  const firstName = currentUser?.nume ? currentUser.nume.split(' ')[0] : 'Utilizator';

  const formattedDate = new Date().toLocaleDateString('ro-RO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/bookings');
      const data = Array.isArray(res.data) ? res.data : [];
      setAllBookings(data);

      const myBookings = data
        .filter((b) => b.userId === currentUser.userId)
        .sort((a, b) => new Date(`${a.data}T${a.intervalOrar.split('-')[0]}`) - new Date(`${b.data}T${b.intervalOrar.split('-')[0]}`));

      setUserBookings(myBookings);
    } catch (err) {
      console.error('Eroare la încărcarea rezervărilor:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.userId]);

  useEffect(() => {
    if (currentUser?.userId) {
      fetchBookings();
    }
  }, [currentUser, fetchBookings]);

  // Găsim cea mai apropiată rezervare activă
  const activeUserBookings = userBookings.filter((b) => b.status === 'Activa');
  const nextBooking = activeUserBookings.length > 0 ? activeUserBookings[0] : null;

  const formatBookingDate = (dateStr) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr + 'T00:00:00');
    return dateObj.toLocaleDateString('ro-RO', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <div className="user-layout">
      {/* Sidebar stânga */}
      <aside className="user-sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="sidebar-logo-box">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
              </svg>
            </div>
            <div>
              <h2 className="sidebar-brand-title">CAMPUS SPORT</h2>
              <p className="sidebar-brand-sub">Portal {currentUser?.rol || 'Student'}</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button
              className={`sidebar-nav-btn ${activeTab === 'acasa' ? 'active' : ''}`}
              onClick={() => setActiveTab('acasa')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Acasă</span>
            </button>

            <button
              className={`sidebar-nav-btn ${activeTab === 'rezerva' ? 'active' : ''}`}
              onClick={() => setActiveTab('rezerva')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Rezervă teren</span>
            </button>

            <button
              className={`sidebar-nav-btn ${activeTab === 'profil' ? 'active' : ''}`}
              onClick={() => setActiveTab('profil')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Profil & Rezervări</span>
              {activeUserBookings.length > 0 && (
                <span className="nav-badge">{activeUserBookings.length}</span>
              )}
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user-mini">
            <div className="avatar-circle">{firstName.charAt(0).toUpperCase()}</div>
            <div className="user-mini-info">
              <p className="user-mini-name">{currentUser?.nume}</p>
              <p className="user-mini-role">{currentUser?.rol}</p>
            </div>
          </div>

          <button className="sidebar-logout-btn" onClick={onLogout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Deconectare</span>
          </button>
        </div>
      </aside>

      {/* Conținut principal */}
      <main className="user-main-content">
        {activeTab === 'acasa' && (
          <div className="home-container">
            <header className="home-header">
              <div>
                <p className="home-date">{formattedDate}</p>
                <h1 className="home-greeting">Salut, {firstName}!</h1>
              </div>

              <div className="home-weather">
                <div className="weather-temp">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2.2">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                  <span>18°C</span>
                </div>
                <span className="weather-label">Ideal pentru sport</span>
              </div>
            </header>

            {/* Card Următoarea rezervare */}
            <section
              className="next-booking-card"
              onClick={() => setActiveTab(nextBooking ? 'profil' : 'rezerva')}
            >
              {loading ? (
                <p style={{ color: '#fff', margin: 0 }}>Se încarcă rezervările...</p>
              ) : nextBooking ? (
                <div className="next-booking-left">
                  <div className="next-booking-icon-box">
                    <SportIcon type={nextBooking.numeFacilitate} color="#ffffff" size={28} />
                  </div>
                  <div>
                    <span className="next-booking-eyebrow">URMĂTOAREA TA REZERVARE</span>
                    <h2 className="next-booking-title">{nextBooking.numeFacilitate}</h2>
                    <div className="next-booking-meta">
                      <span>📅 {formatBookingDate(nextBooking.data)} • 🕒 {nextBooking.intervalOrar}</span>
                      <span>📍 {nextBooking.locatie}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="next-booking-left">
                  <div>
                    <span className="next-booking-eyebrow">PLANIFICARE SPORTIVĂ</span>
                    <h2 className="next-booking-title">Nicio rezervare activă momentan</h2>
                    <p className="next-booking-meta">
                      Alege o facilitate de mai jos sau apasă aici pentru a rezerva un interval.
                    </p>
                  </div>
                </div>
              )}

              <div className="next-booking-arrow-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </section>

            {/* Grila facilităților */}
            <section className="facilities-section">
              <div className="facilities-header">
                <h2 className="facilities-title">Bazele sportive din campus</h2>
                <button className="link-btn" onClick={() => setActiveTab('rezerva')}>
                  Calendar complet →
                </button>
              </div>

              <div className="facilities-grid">
                {FACILITIES.map((fac) => {
                  const isOpen = fac.status === 'Deschis';
                  return (
                    <div
                      key={fac.id}
                      className={`facility-card ${isOpen ? 'available' : 'maintenance'}`}
                      onClick={() => {
                        if (isOpen) {
                          setSelectedFacility(fac);
                          setActiveTab('rezerva');
                        }
                      }}
                    >
                      <div>
                        <div className="facility-card-top">
                          <div className="facility-icon-circle">
                            <SportIcon type={fac.nume} color={isOpen ? '#1e3a8a' : '#94a3b8'} />
                          </div>
                          <span className={`status-badge ${isOpen ? 'open' : 'maint'}`}>
                            {fac.status}
                          </span>
                        </div>

                        <h3 className="facility-name">{fac.nume}</h3>
                        <p className="facility-location">{fac.locatie}</p>
                      </div>

                      <div className={`facility-action ${!isOpen ? 'disabled' : ''}`}>
                        {isOpen ? (
                          <>
                            <span>Rezervă acum</span>
                            <span>→</span>
                          </>
                        ) : (
                          <span>Închis pentru mentenanță</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'rezerva' && (
          <UserBookingPage
            currentUser={currentUser}
            initialFacility={selectedFacility}
            allBookings={allBookings}
            onBookingSuccess={async () => {
              await fetchBookings();
              setSelectedFacility(null);
              setActiveTab('acasa');
            }}
          />
        )}

        {activeTab === 'profil' && (
          <UserProfilePage
            currentUser={currentUser}
            userBookings={userBookings}
            onRefreshBookings={fetchBookings}
          />
        )}
      </main>
    </div>
  );
}

export default UserHomePage;