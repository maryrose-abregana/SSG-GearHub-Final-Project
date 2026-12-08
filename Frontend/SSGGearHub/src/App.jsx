import './App.css';
import './pages/ADMIN/AdminLogin.css';
import './pages/ADMIN/AdminDashboard.css';
import './pages/ADMIN/RequestManagement.css';
import './pages/ADMIN/RequestDetails.css';
import './pages/ADMIN/ResponsiveCore.css';
import './pages/ADMIN/BorrowingRecords.css';
import './pages/ADMIN/FeedbackManagement.css';
import './pages/ADMIN/EquipmentManagement.css';
import './pages/ADMIN/EquipmentDetails.css';
import './pages/ADMIN/ReturnsConditionCheck.css';
import './pages/ADMIN/PenaltyManagement.css';
import './pages/ADMIN/PenaltyDetails.css';
import './pages/ADMIN/UserManagement.css';
import './pages/ADMIN/Reports.css';
import './pages/ADMIN/Settings.css';
import './pages/ADMIN/PenaltyRules.css';
import './pages/ADMIN/AdminAccount.css';
import './pages/ADMIN/ResponsiveAdminControls.css';
import './pages/ADMIN/AdminControl.css';
import './pages/ADMIN/AuditLog.css';
import './pages/ADMIN/SystemHealth.css';
import './pages/ADMIN/ResponsivePages.css';
import './pages/ADMIN/ResponsiveOverrides.css';
import { useState } from 'react';
import AdminDashboard from './pages/ADMIN/AdminDashboard';
import AdminLogin from './pages/ADMIN/AdminLogin';

function App() {
    const [session, setSession] = useState(null);

    return (
        <div className="App">
            {session ? (
                <AdminDashboard session={session} onLogout={() => setSession(null)} />
            ) : (
                <AdminLogin onLogin={setSession} />
            )}
        </div>
    );
}

export default App;
