import { useEffect, useState } from 'react';
import './dashboard.css';

const starterAlerts = [
  { id: 1, title: 'Streetlight out on Oak Avenue', detail: 'Reported near the community center', status: 'Open', time: 'Today' },
  { id: 2, title: 'Park cleanup completed', detail: 'Thanks to everyone who joined on Saturday', status: 'Resolved', time: 'Yesterday' },
];
const starterEvents = [
  { id: 1, name: 'Neighborhood potluck', date: 'Sat, Apr 25', place: 'Maple Street Park', attendees: 18 },
  { id: 2, name: 'Community garden morning', date: 'Sun, Apr 26', place: 'South Garden', attendees: 9 },
];

const Dashboard = () => {
  const [alerts, setAlerts] = useState(() => JSON.parse(localStorage.getItem('localconnect-alerts') || 'null') || starterAlerts);
  const [events, setEvents] = useState(() => JSON.parse(localStorage.getItem('localconnect-events') || 'null') || starterEvents);
  const [alertForm, setAlertForm] = useState({ title: '', detail: '' });
  const [eventForm, setEventForm] = useState({ name: '', date: '', place: '' });

  useEffect(() => localStorage.setItem('localconnect-alerts', JSON.stringify(alerts)), [alerts]);
  useEffect(() => localStorage.setItem('localconnect-events', JSON.stringify(events)), [events]);

  const addAlert = (event) => {
    event.preventDefault();
    if (!alertForm.title.trim()) return;
    setAlerts([{ id: Date.now(), ...alertForm, status: 'Open', time: 'Just now' }, ...alerts]);
    setAlertForm({ title: '', detail: '' });
  };
  const addEvent = (event) => {
    event.preventDefault();
    if (!eventForm.name.trim() || !eventForm.date || !eventForm.place.trim()) return;
    setEvents([{ id: Date.now(), ...eventForm, attendees: 1 }, ...events]);
    setEventForm({ name: '', date: '', place: '' });
  };
  const toggleAlert = (id) => setAlerts(alerts.map((alert) => alert.id === id ? { ...alert, status: alert.status === 'Open' ? 'Resolved' : 'Open' } : alert));
  const joinEvent = (id) => setEvents(events.map((item) => item.id === id ? { ...item, attendees: item.attendees + 1 } : item));

  return (
    <div className="community-dashboard">
      <section className="community-hero">
        <div><p className="section-kicker">LOCALCONNECT · YOUR NEIGHBORHOOD</p><h1>Small updates. Stronger community.</h1><p>Stay informed, help solve local problems, and find the next activity happening around you.</p></div>
        <div className="hero-stat"><strong>{alerts.filter((alert) => alert.status === 'Open').length}</strong><span>open neighborhood alerts</span></div>
      </section>

      <div className="community-grid">
        <section className="community-panel"><div className="panel-heading"><div><p className="section-kicker">NEIGHBORHOOD ALERTS</p><h2>Make local issues visible</h2></div><span className="panel-icon">!</span></div><p className="panel-intro">Report something nearby or mark an issue resolved so neighbors know what needs attention.</p>
          <form className="community-form" onSubmit={addAlert}><input aria-label="Alert title" placeholder="What needs attention?" value={alertForm.title} onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })} /><input aria-label="Alert detail" placeholder="Add a street, landmark, or detail" value={alertForm.detail} onChange={(e) => setAlertForm({ ...alertForm, detail: e.target.value })} /><button className="community-button" type="submit">Report alert</button></form>
          <div className="item-list">{alerts.map((alert) => <article className="community-item" key={alert.id}><div className="item-main"><div className="item-title-row"><h3>{alert.title}</h3><span className={`status-pill ${alert.status.toLowerCase()}`}>{alert.status}</span></div><p>{alert.detail}</p><small>{alert.time}</small></div><button className="text-button" onClick={() => toggleAlert(alert.id)}>{alert.status === 'Open' ? 'Mark resolved' : 'Reopen'}</button></article>)}</div>
        </section>

        <section className="community-panel"><div className="panel-heading"><div><p className="section-kicker">COMMUNITY EVENTS</p><h2>Find your next connection</h2></div><span className="panel-icon event">⌁</span></div><p className="panel-intro">Create simple gatherings and let neighbors signal that they are joining.</p>
          <form className="community-form" onSubmit={addEvent}><input aria-label="Event name" placeholder="Event name" value={eventForm.name} onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })} /><div className="form-row"><input aria-label="Event date" type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} /><input aria-label="Event location" placeholder="Location" value={eventForm.place} onChange={(e) => setEventForm({ ...eventForm, place: e.target.value })} /></div><button className="community-button" type="submit">Create event</button></form>
          <div className="item-list">{events.map((item) => <article className="community-item" key={item.id}><div className="item-main"><h3>{item.name}</h3><p>{item.date} · {item.place}</p><small>{item.attendees} neighbor{item.attendees === 1 ? '' : 's'} joining</small></div><button className="join-button" onClick={() => joinEvent(item.id)}>I’m joining</button></article>)}</div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
