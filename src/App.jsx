import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import DashboardPage from './views/DashboardPage';
import LibraryPage from './views/LibraryPage';
import AddReleasePage from './views/AddReleasePage';
import ReleaseDetailsPage from './views/ReleaseDetailsPage';
import AboutPage from './views/AboutPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/add" element={<AddReleasePage />} />
            <Route path="/release/:id" element={<ReleaseDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;