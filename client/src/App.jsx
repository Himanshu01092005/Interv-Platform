import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Company from './pages/Company';
import Round from './pages/Round';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import QuickInterview from './pages/QuickInterview';
import InterviewRoom from './components/InterviewRoom';
import OAuthCallback from './pages/OAuthCallback';
import OffCampusCompanies from './pages/OffCampusCompanies';
import CompanyDetail from './pages/CompanyDetail';
import InterviewHistory from './pages/InterviewHistory';
import AdminResources from './pages/AdminResources';
import AdminInviteCodes from './pages/AdminInviteCodes';
import AdminRoundManager from './pages/AdminRoundManager';
import ComingSoon from './pages/ComingSoon';
import FollowedCompanies from './pages/FollowedCompanies';
import SeniorAdvice from './pages/SeniorAdvice';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/coming-soon" element={<ComingSoon />} />
            {/* OAuth callback — public, reads token from URL and logs in */}
            <Route path="/auth/callback" element={<OAuthCallback />} />

            {/* Admin-only routes */}
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/resources" element={<AdminRoute><AdminResources /></AdminRoute>} />
            <Route path="/admin/invite-codes" element={<AdminRoute><AdminInviteCodes /></AdminRoute>} />
            <Route path="/admin/round/:roundId" element={<AdminRoute><AdminRoundManager /></AdminRoute>} />

            {/* Quick Interview — setup page + actual room */}
            <Route path="/quick-interview" element={<ProtectedRoute><QuickInterview /></ProtectedRoute>} />
            <Route path="/interview/quick" element={<ProtectedRoute><InterviewRoom /></ProtectedRoute>} />

            {/* Off-campus companies */}
            <Route path="/off-campus" element={<ProtectedRoute><OffCampusCompanies /></ProtectedRoute>} />
            <Route path="/off-campus/:companyId" element={<ProtectedRoute><CompanyDetail /></ProtectedRoute>} />

            {/* Interview history */}
            <Route path="/history" element={<ProtectedRoute><InterviewHistory /></ProtectedRoute>} />

            {/* Senior Advice and Followed Companies */}
            <Route path="/senior-advice" element={<ProtectedRoute><SeniorAdvice /></ProtectedRoute>} />
            <Route path="/followed-companies" element={<ProtectedRoute><FollowedCompanies /></ProtectedRoute>} />

            {/* Protected routes — require login */}
            <Route path="/" element={isAuthenticated ? <ProtectedRoute><Home /></ProtectedRoute> : <Landing />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/company/:id" element={<ProtectedRoute><Company /></ProtectedRoute>} />
            <Route path="/company/:id/round/:roundId" element={<ProtectedRoute><Round /></ProtectedRoute>} />
            <Route path="/interview/:interviewId" element={<ProtectedRoute><InterviewRoom /></ProtectedRoute>} />
        </Routes>
    );
}

export default App;

