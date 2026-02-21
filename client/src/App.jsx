import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Company from './pages/Company';
import Round from './pages/Round';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import InterviewRoom from './components/InterviewRoom';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes — require login */}
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/company/:id" element={<ProtectedRoute><Company /></ProtectedRoute>} />
            <Route path="/company/:id/round/:roundId" element={<ProtectedRoute><Round /></ProtectedRoute>} />
            <Route path="/interview/:interviewId" element={<ProtectedRoute><InterviewRoom /></ProtectedRoute>} />
        </Routes>
    );
}

export default App;
