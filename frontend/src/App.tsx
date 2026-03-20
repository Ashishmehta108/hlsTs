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
        <div className="min-h-screen bg-background">
          <nav className="border-b px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight">Streaming App</h1>
            <ul className="flex items-center gap-6 text-sm font-medium">
              <li><Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link></li>
              <li><Link to="/users" className="text-muted-foreground hover:text-foreground transition-colors">Users</Link></li>
              <li><Link to="/videos" className="text-muted-foreground hover:text-foreground transition-colors">Videos</Link></li>
              <li><Link to="/streams" className="text-muted-foreground hover:text-foreground transition-colors">Streams</Link></li>
            </ul>
          </nav>

          <main className="max-w-7xl mx-auto py-8 px-6">
            <Routes>
              <Route path="/" element={
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
                  <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Live Streaming Dashboard</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl">
                    Manage your users, organize video uploads via ImageKit, and generate stream keys for live broadcasting seamlessly.
                  </p>
                  <div className="flex gap-4">
                    <Link to="/users" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-8 py-2">
                      Manage Users
                    </Link>
                    <Link to="/videos" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-10 px-8 py-2">
                      Upload Videos
                    </Link>
                  </div>
                </div>
              } />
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
