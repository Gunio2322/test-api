const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());           // Pozwala na zapytania z React (port 3000)
app.use(express.json());   // Parsuje JSON z body

// ============================================
// BAZA DANYCH (in-memory)
// ============================================
let users = [
  { id: 1, name: 'Jan Kowalski', age: 25, city: 'Warszawa' },
  { id: 2, name: 'Anna Nowak', age: 30, city: 'Kraków' },
  { id: 3, name: 'Piotr Wiśniewski', age: 28, city: 'Gdańsk' }
];

let nextId = 4;

// ============================================
// ROUTES - API ENDPOINTS
// ============================================

// 📖 GET - Pobierz wszystkich użytkowników
app.get('/api/users', (req, res) => {
  console.log('GET /api/users - Pobrano wszystkich użytkowników');
  res.json(users);
});

// 📖 GET - Pobierz jednego użytkownika po ID
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    console.log(`GET /api/users/${userId} - Nie znaleziono`);
    return res.status(404).json({ error: 'Użytkownik nie znaleziony' });
  }
  
  console.log(`GET /api/users/${userId} - Znaleziono:`, user);
  res.json(user);
});

// ✏️ POST - Dodaj nowego użytkownika
app.post('/api/users', (req, res) => {
  const { name, age, city } = req.body;
  
  // Walidacja
  if (!name || !age) {
    return res.status(400).json({ error: 'Brak wymaganych pól: name, age' });
  }
  
  const newUser = {
    id: nextId++,
    name,
    age: parseInt(age),
    city: city || 'Nie podano'
  };
  
  users.push(newUser);
  console.log('POST /api/users - Dodano:', newUser);
  res.status(201).json(newUser);
});

// 🔄 PUT - Aktualizuj użytkownika
app.put('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    console.log(`PUT /api/users/${userId} - Nie znaleziono`);
    return res.status(404).json({ error: 'Użytkownik nie znaleziony' });
  }
  
  const { name, age, city } = req.body;
  
  if (name) user.name = name;
  if (age) user.age = parseInt(age);
  if (city !== undefined) user.city = city;
  
  console.log(`PUT /api/users/${userId} - Zaktualizowano:`, user);
  res.json(user);
});

// 🗑️ DELETE - Usuń użytkownika
app.delete('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    console.log(`DELETE /api/users/${userId} - Nie znaleziono`);
    return res.status(404).json({ error: 'Użytkownik nie znaleziony' });
  }
  
  const deletedUser = users.splice(userIndex, 1)[0];
  console.log(`DELETE /api/users/${userId} - Usunięto:`, deletedUser);
  res.json({ message: 'Usunięto użytkownika', user: deletedUser });
});

// ============================================
// ROOT ENDPOINT
// ============================================
app.get('/', (req, res) => {
  res.json({
    message: 'Test API - React + Express',
    endpoints: [
      'GET    /api/users',
      'GET    /api/users/:id',
      'POST   /api/users',
      'PUT    /api/users/:id',
      'DELETE /api/users/:id'
    ]
  });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════╗');
  console.log('║  Test API Server - Running 🚀        ║');
  console.log('╠═══════════════════════════════════════╣');
  console.log(`║  URL: http://localhost:${PORT}           ║`);
  console.log('║  Endpoints: /api/users                ║');
  console.log('╚═══════════════════════════════════════╝');
});
