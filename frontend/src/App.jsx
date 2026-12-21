import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import StudentForm from './pages/StudentForm';
import GebruikersBeheer from './pages/GebruikersBeheer';

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-inhoud">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registreren" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><StudentList /></ProtectedRoute>} />
          <Route path="/leerlingen/nieuw" element={<ProtectedRoute rollen={['coordinator', 'directie']}><StudentForm /></ProtectedRoute>} />
          <Route path="/leerlingen/:id" element={<ProtectedRoute><StudentDetail /></ProtectedRoute>} />
          <Route path="/leerlingen/:id/bewerken" element={<ProtectedRoute rollen={['vrijwilliger', 'coordinator', 'directie']}><StudentForm /></ProtectedRoute>} />
          <Route path="/gebruikers" element={<ProtectedRoute rollen={['directie']}><GebruikersBeheer /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
