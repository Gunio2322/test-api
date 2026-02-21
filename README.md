# Test API - React + Express

Prosta aplikacja do nauki komunikacji frontend-backend.

## Struktura projektu

```
test-api/
├── server/          # Backend (Express)
│   ├── server.js
│   └── package.json
├── client/          # Frontend (React)
│   ├── src/
│   └── package.json
└── README.md
```

## Instalacja i uruchomienie

### 1. Backend (port 5000)

```bash
cd server
npm install
npm start
```

Backend będzie dostępny na: http://localhost:5000

### 2. Frontend (port 3000)

```bash
cd client
npm install
npm start
```

Frontend będzie dostępny na: http://localhost:3000

## API Endpoints

- `GET /api/users` - Pobierz wszystkich użytkowników
- `GET /api/users/:id` - Pobierz użytkownika po ID
- `POST /api/users` - Dodaj nowego użytkownika
- `PUT /api/users/:id` - Zaktualizuj użytkownika
- `DELETE /api/users/:id` - Usuń użytkownika

## Przykładowe zapytania (curl)

```bash
# GET - Pobierz wszystkich
curl http://localhost:5000/api/users

# POST - Dodaj nowego
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Piotr","age":28}'

# PUT - Zaktualizuj
curl -X PUT http://localhost:5000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jan","age":26}'

# DELETE - Usuń
curl -X DELETE http://localhost:5000/api/users/1
```

## Technologie

- **Backend**: Node.js, Express, CORS
- **Frontend**: React, Fetch API
