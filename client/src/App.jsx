import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Company from './pages/Company';
import Round from './pages/Round';
import InterviewRoom from './components/InterviewRoom';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/company/:id" element={<Company />} />
            <Route path="/company/:id/round/:roundId" element={<Round />} />
            <Route path="/interview/:interviewId" element={<InterviewRoom />} />
        </Routes>
    );
}

export default App;
