import { useState } from 'react';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import './App.css';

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
