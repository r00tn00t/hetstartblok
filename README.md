# Het Startblok — Ondersteuningsplatform

Ondersteuningsplatform voor Stichting Het Startblok, een zwemschool voor mensen met een beperking.

## Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT-authenticatie
- **Frontend**: React (Vite), react-router-dom, plain CSS

## Rollen

| Rol | Rechten |
|---|---|
| `vrijwilliger` | Alleen-lezen |
| `hoofdtrainer` | Leerlingen aanmaken & bewerken, zwemkaart beheren |
| `coordinator` | Alles, inclusief verwijderen |

## Opstarten

### Vereisten
- Node.js 18+
- MongoDB (lokaal of Atlas)

### Backend
```bash
cd backend
cp .env.example .env   # vul MONGO_URI en JWT_SECRET in
npm install
npm run dev            # draait op http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env   # pas VITE_API_URL aan indien nodig
npm install
npm run dev            # draait op http://localhost:5173
```

## API

| Methode | Route | Toegang |
|---|---|---|
| POST | `/api/auth/register` | Publiek |
| POST | `/api/auth/login` | Publiek |
| GET | `/api/auth/me` | Ingelogd |
| GET | `/api/students` | Alle rollen |
| POST | `/api/students` | hoofdtrainer, coordinator |
| GET | `/api/students/:id` | Alle rollen |
| PUT | `/api/students/:id` | hoofdtrainer, coordinator |
| DELETE | `/api/students/:id` | coordinator |
| POST | `/api/students/:id/zwemkaart` | hoofdtrainer, coordinator |
| PUT | `/api/students/:id/zwemkaart/:itemId` | hoofdtrainer, coordinator |
| DELETE | `/api/students/:id/zwemkaart/:itemId` | coordinator |
