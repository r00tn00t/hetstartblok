import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import StudentForm from './pages/StudentForm';
import GebruikersBeheer from './pages/GebruikersBeheer';
import WachtwoordVergeten from './pages/WachtwoordVergeten';
import WachtwoordResetten from './pages/WachtwoordResetten';
import Import from './pages/Import';
import BadindelingLijst from './pages/BadindelingLijst';
import BadindelingDetail from './pages/BadindelingDetail';
import BadindelingForm from './pages/BadindelingForm';
import AuditLog from './pages/AuditLog';
import Aanwezigheid from './pages/Aanwezigheid';
import AanwezigheidDashboard from './pages/AanwezigheidDashboard';
import Ideeen from './pages/Ideeen';
import Agenda from './pages/Agenda';
import Rooster from './pages/Rooster';
import Berichten from './pages/Berichten';
import Kennispagina from './pages/Kennispagina';
import DiplomaEisenBeheer from './pages/DiplomaEisenBeheer';

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-inhoud" id="main-content">
        <Routes>
          {/* Publiek */}
          <Route path="/login" element={<Login />} />
          <Route path="/registreren" element={<Register />} />
          <Route path="/wachtwoord-vergeten" element={<WachtwoordVergeten />} />
          <Route path="/wachtwoord-resetten/:token" element={<WachtwoordResetten />} />

          {/* Leerlingen */}
          <Route path="/" element={<ProtectedRoute><StudentList /></ProtectedRoute>} />
          <Route path="/leerlingen/nieuw" element={<ProtectedRoute rollen={['coordinator', 'directie']}><StudentForm /></ProtectedRoute>} />
          <Route path="/leerlingen/:id" element={<ProtectedRoute><StudentDetail /></ProtectedRoute>} />
          <Route path="/leerlingen/:id/bewerken" element={<ProtectedRoute rollen={['vrijwilliger', 'coordinator', 'directie']}><StudentForm /></ProtectedRoute>} />

          {/* Import */}
          <Route path="/import" element={<ProtectedRoute rollen={['coordinator', 'directie']}><Import /></ProtectedRoute>} />

          {/* Badindeling */}
          <Route path="/badindeling" element={<ProtectedRoute rollen={['coordinator', 'directie']}><BadindelingLijst /></ProtectedRoute>} />
          <Route path="/badindeling/nieuw" element={<ProtectedRoute rollen={['coordinator', 'directie']}><BadindelingForm /></ProtectedRoute>} />
          <Route path="/badindeling/:id" element={<ProtectedRoute rollen={['coordinator', 'directie']}><BadindelingDetail /></ProtectedRoute>} />
          <Route path="/badindeling/:id/bewerken" element={<ProtectedRoute rollen={['coordinator', 'directie']}><BadindelingForm /></ProtectedRoute>} />

          {/* Gebruikersbeheer */}
          <Route path="/gebruikers" element={<ProtectedRoute rollen={['directie']}><GebruikersBeheer /></ProtectedRoute>} />

          {/* Auditlog */}
          <Route path="/auditlog" element={<ProtectedRoute rollen={['directie']}><AuditLog /></ProtectedRoute>} />

          {/* Aanwezigheid */}
          <Route path="/aanwezigheid" element={<ProtectedRoute rollen={['vrijwilliger', 'coordinator', 'directie']}><Aanwezigheid /></ProtectedRoute>} />
          <Route path="/aanwezigheid/dashboard" element={<ProtectedRoute rollen={['coordinator', 'directie']}><AanwezigheidDashboard /></ProtectedRoute>} />

          {/* Ideeënbus */}
          <Route path="/ideeen" element={<ProtectedRoute><Ideeen /></ProtectedRoute>} />

          {/* Agenda */}
          <Route path="/agenda" element={<ProtectedRoute><Agenda /></ProtectedRoute>} />

          {/* Rooster */}
          <Route path="/rooster" element={<ProtectedRoute rollen={['vrijwilliger', 'coordinator', 'directie']}><Rooster /></ProtectedRoute>} />

          {/* Berichten */}
          <Route path="/berichten" element={<ProtectedRoute><Berichten /></ProtectedRoute>} />

          {/* Kennispagina */}
          <Route path="/kennis" element={<ProtectedRoute><Kennispagina /></ProtectedRoute>} />

          {/* Diploma-eisen beheer */}
          <Route path="/diploma-eisen" element={<ProtectedRoute rollen={['coordinator', 'directie']}><DiplomaEisenBeheer /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
