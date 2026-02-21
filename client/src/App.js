import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/users';

function App() {
  // ============================================
  // STATE
  // ============================================
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  // Formularz - dodawanie
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');

  // Edycja
  const [editingId, setEditingId] = useState(null);

  // ============================================
  // FETCH USERS - pobierz przy starcie
  // ============================================
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Błąd połączenia z serwerem');
      
      const data = await response.json();
      setUsers(data);
      setConnected(true);
      setError(null);
    } catch (err) {
      console.error('Błąd pobierania użytkowników:', err);
      setError(err.message);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // POST - Dodaj nowego użytkownika
  // ============================================
  const handleAdd = async (e) => {
    e.preventDefault();
    
    if (!name || !age) {
      alert('Wypełnij wymagane pola: Imię i Wiek');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          age: parseInt(age),
          city: city || 'Nie podano'
        })
      });

      if (!response.ok) throw new Error('Błąd dodawania użytkownika');

      const newUser = await response.json();
      setUsers([...users, newUser]);
      
      // Wyczyść formularz
      setName('');
      setAge('');
      setCity('');
      
      console.log('✅ Dodano użytkownika:', newUser);
    } catch (err) {
      console.error('❌ Błąd:', err);
      setError(err.message);
    }
  };

  // ============================================
  // PUT - Aktualizuj użytkownika
  // ============================================
  const handleUpdate = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age: parseInt(age), city })
      });

      if (!response.ok) throw new Error('Błąd aktualizacji');

      const updatedUser = await response.json();
      setUsers(users.map(u => u.id === id ? updatedUser : u));
      
      // Wyczyść formularz i tryb edycji
      setName('');
      setAge('');
      setCity('');
      setEditingId(null);
      
      console.log('✅ Zaktualizowano użytkownika:', updatedUser);
    } catch (err) {
      console.error('❌ Błąd:', err);
      setError(err.message);
    }
  };

  // ============================================
  // DELETE - Usuń użytkownika
  // ============================================
  const handleDelete = async (id) => {
    if (!window.confirm('Czy na pewno usunąć tego użytkownika?')) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Błąd usuwania');

      setUsers(users.filter(u => u.id !== id));
      console.log('✅ Usunięto użytkownika ID:', id);
    } catch (err) {
      console.error('❌ Błąd:', err);
      setError(err.message);
    }
  };

  // ============================================
  // Rozpocznij edycję
  // ============================================
  const startEdit = (user) => {
    setEditingId(user.id);
    setName(user.name);
    setAge(user.age.toString());
    setCity(user.city);
  };

  // ============================================
  // Anuluj edycję
  // ============================================
  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setAge('');
    setCity('');
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="App">
      {/* Header */}
      <div className="header">
        <h1>🚀 Test API - Users Manager</h1>
        <p>React + Express - CRUD Operations</p>
      </div>

      {/* Connection Status */}
      <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
        {connected ? '🟢 Połączono z serwerem' : '🔴 Brak połączenia z serwerem'}
      </div>

      {/* Error */}
      {error && (
        <div className="error">
          ⚠️ Błąd: {error}
        </div>
      )}

      {/* Form */}
      <div className="form-container">
        <h2>{editingId ? '✏️ Edytuj użytkownika' : '➕ Dodaj nowego użytkownika'}</h2>
        <form onSubmit={editingId ? (e) => { e.preventDefault(); handleUpdate(editingId); } : handleAdd}>
          <div className="form-group">
            <label>Imię i nazwisko *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="np. Jan Kowalski"
              required
            />
          </div>

          <div className="form-group">
            <label>Wiek *</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="np. 25"
              min="1"
              max="150"
              required
            />
          </div>

          <div className="form-group">
            <label>Miasto</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="np. Warszawa"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? '💾 Zapisz zmiany' : '➕ Dodaj użytkownika'}
            </button>
            {editingId && (
              <button type="button" className="btn" onClick={cancelEdit} style={{ background: '#6b7280', color: 'white' }}>
                ❌ Anuluj
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Users List */}
      <div className="users-list">
        <h2>👥 Lista użytkowników ({users.length})</h2>

        {loading ? (
          <div className="loading">⏳ Ładowanie...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <p>Brak użytkowników. Dodaj pierwszego!</p>
          </div>
        ) : (
          users.map(user => (
            <div key={user.id} className="user-card">
              <div className="user-info">
                <h3>👤 {user.name}</h3>
                <p>🎂 Wiek: {user.age} lat</p>
                <p>📍 Miasto: {user.city}</p>
                <p style={{ fontSize: '0.85em', color: '#9ca3af' }}>ID: {user.id}</p>
              </div>
              <div className="user-actions">
                <button 
                  className="btn btn-edit" 
                  onClick={() => startEdit(user)}
                >
                  ✏️ Edytuj
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleDelete(user.id)}
                >
                  🗑️ Usuń
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
