import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Users from './pages/Users';
import Videos from './pages/Videos';
import Streams from './pages/Streams';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div>
          <nav>
            <ul style={{ display: 'flex', gap: '1rem', listStyle: 'none' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/users">Users</Link></li>
              <li><Link to="/videos">Videos</Link></li>
              <li><Link to="/streams">Streams</Link></li>
            </ul>
          </nav>

          <main style={{ padding: '1rem' }}>
            <Routes>
              <Route path="/" element={<h1>Welcome to Streaming CRUD</h1>} />
              <Route path="/users" element={<Users />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/streams" element={<Streams />} />
            </Routes>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
