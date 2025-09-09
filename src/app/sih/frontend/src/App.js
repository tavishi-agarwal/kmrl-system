import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Alert, AlertDescription } from './components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { toast } from 'sonner';

// Icons
import { 
  Train, 
  Calendar, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  Settings, 
  LogOut, 
  Brain,
  BarChart3,
  Users,
  Clock,
  Wrench,
  FileText,
  Plus,
  Search,
  Filter
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Configure axios defaults
axios.defaults.withCredentials = true;

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionToken, setSessionToken] = useState(localStorage.getItem('kmrl_session_token'));

  useEffect(() => {
    // Set axios default authorization header if we have a token
    if (sessionToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${sessionToken}`;
    }
    
    // Check for session ID in URL fragment first
    const hash = window.location.hash;
    if (hash.includes('session_id=')) {
      const sessionId = hash.split('session_id=')[1].split('&')[0]; // Handle additional parameters
      handleLogin(sessionId);
    } else {
      checkAuth();
    }
  }, [sessionToken]);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Auth check failed:', error.response?.status);
      setUser(null);
      setLoading(false);
    }
  };

  const handleLogin = async (sessionId) => {
    setLoading(true);
    try {
      console.log('Creating session with ID:', sessionId);
      const response = await axios.post(`${API}/auth/session`, null, {
        params: { session_id: sessionId },
        withCredentials: true
      });
      console.log('Session created:', response.data);
      
      // Store session token
      if (response.data.session_token) {
        const token = response.data.session_token;
        setSessionToken(token);
        localStorage.setItem('kmrl_session_token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      
      // Set user data
      if (response.data.user) {
        setUser(response.data.user);
      }
      
      // Clear the hash immediately
      window.location.hash = '';
      setLoading(false);
      toast.success('Successfully logged in!');
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      toast.error(`Login failed: ${error.response?.data?.detail || 'Please try again'}`);
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      setUser(null);
      setSessionToken(null);
      localStorage.removeItem('kmrl_session_token');
      delete axios.defaults.headers.common['Authorization'];
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => React.useContext(AuthContext);

// Login Component
const Login = () => {
  const redirectUrl = encodeURIComponent(window.location.origin + '/profile');
  const loginUrl = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
            <Train className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">KMRL Train Induction</CardTitle>
          <CardDescription>AI-Powered Fleet Management System</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={() => window.location.href = loginUrl}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            Sign in with Google
          </Button>
          <div className="text-center text-sm text-gray-600">
            Secure authentication for KMRL supervisors
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/dashboard`, { withCredentials: true });
      setDashboardData(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100">Total Trains</p>
                <p className="text-3xl font-bold">{dashboardData?.summary?.total_trains || 0}</p>
              </div>
              <Train className="w-8 h-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100">Available</p>
                <p className="text-3xl font-bold">{dashboardData?.summary?.available_trains || 0}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100">Maintenance</p>
                <p className="text-3xl font-bold">{dashboardData?.summary?.maintenance_trains || 0}</p>
              </div>
              <Wrench className="w-8 h-8 text-orange-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100">Today's Schedules</p>
                <p className="text-3xl font-bold">{dashboardData?.summary?.today_schedules || 0}</p>
              </div>
              <Calendar className="w-8 h-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {dashboardData?.critical_trains?.length > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {dashboardData.critical_trains.length} trains require immediate attention
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

// Train Management Component
const TrainManagement = () => {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTrains();
    initializeSampleData();
  }, []);

  const fetchTrains = async () => {
    try {
      const response = await axios.get(`${API}/trains`, { withCredentials: true });
      setTrains(response.data);
    } catch (error) {
      toast.error('Failed to load trains');
    } finally {
      setLoading(false);
    }
  };

  const initializeSampleData = async () => {
    try {
      await axios.post(`${API}/init-sample-data`, {}, { withCredentials: true });
      fetchTrains();
    } catch (error) {
      // Sample data might already exist
    }
  };

  const filteredTrains = trains.filter(train =>
    train.train_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    train.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-orange-100 text-orange-800';
      case 'in_service': return 'bg-blue-100 text-blue-800';
      case 'out_of_service': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getFitnessColor = (fitness) => {
    switch (fitness) {
      case 'fit': return 'bg-green-100 text-green-800';
      case 'needs_attention': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Train Fleet Management</h2>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search trains..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrains.map((train) => (
          <Card key={train.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{train.train_number}</CardTitle>
                  <CardDescription>{train.model}</CardDescription>
                </div>
                <Badge className={getStatusColor(train.status)}>
                  {train.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Reliability</p>
                  <p className="font-semibold">{train.reliability_score.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-gray-600">Cost/km</p>
                  <p className="font-semibold">₹{train.cost_per_km}</p>
                </div>
                <div>
                  <p className="text-gray-600">Mileage</p>
                  <p className="font-semibold">{train.mileage.toLocaleString()} km</p>
                </div>
                <div>
                  <p className="text-gray-600">Priority</p>
                  <p className="font-semibold">{train.branding_priority}/5</p>
                </div>
              </div>
              <div>
                <Badge className={getFitnessColor(train.fitness_status)}>
                  {train.fitness_status.replace('_', ' ')}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// AI Optimization Component
const AIOptimization = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/optimize`, {
        date: selectedDate,
        constraints: {
          max_trains_per_shift: 4,
          priority_routes: ['Blue Line', 'Green Line']
        },
        preferences: {
          reliability_weight: 0.4,
          cost_weight: 0.3,
          branding_weight: 0.3
        }
      }, { withCredentials: true });
      
      setRecommendation(response.data);
      toast.success('AI optimization completed!');
    } catch (error) {
      toast.error('Optimization failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">AI-Powered Schedule Optimization</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Schedule Optimization
          </CardTitle>
          <CardDescription>
            Use Claude Sonnet 4 AI to optimize train induction schedules based on multiple factors
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="max-w-xs"
              />
            </div>
            <Button 
              onClick={handleOptimize}
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Optimizing...
                </div>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Optimize Schedule
                </>
              )}
            </Button>
          </div>

          {recommendation && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">AI Recommendation</h3>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-white p-4 rounded border">
                  {recommendation.recommendation}
                </pre>
              </div>
              <div className="mt-4 text-xs text-gray-500">
                Recommendation ID: {recommendation.recommendation_id}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Data Upload Component
const DataUpload = () => {
  const [uploadType, setUploadType] = useState('maximo');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API}/upload/${uploadType}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });
      toast.success('File uploaded successfully!');
    } catch (error) {
      toast.error('Upload failed. Please check the file format.');
    } finally {
      setUploading(false);
    }
  };

  const handleIoTData = async () => {
    const sampleData = {
      "train_001": { temperature: 75, vibration: 5, pressure: 120 },
      "train_002": { temperature: 82, vibration: 8, pressure: 118 },
      "train_003": { temperature: 88, vibration: 12, pressure: 115 }
    };

    setUploading(true);
    try {
      await axios.post(`${API}/upload/iot`, sampleData, { withCredentials: true });
      toast.success('IoT data uploaded successfully!');
    } catch (error) {
      toast.error('IoT upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Data Integration</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              IBM Maximo Export
            </CardTitle>
            <CardDescription>
              Upload maintenance and asset data from IBM Maximo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="file"
              accept=".csv,.json"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            <Button 
              disabled={uploading}
              className="w-full"
              onClick={() => document.querySelector('input[type="file"]').click()}
            >
              {uploading ? 'Uploading...' : 'Upload Maximo Data'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              IoT Sensor Data
            </CardTitle>
            <CardDescription>
              Simulate IoT fitness sensor data upload
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleIoTData}
              disabled={uploading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {uploading ? 'Uploading...' : 'Simulate IoT Data'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Main App Component
const MainApp = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Train className="w-5 h-5 text-white" />
                </div>
                <span className="ml-3 text-xl font-bold text-gray-800">KMRL Train Induction</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="trains" className="flex items-center gap-2">
              <Train className="w-4 h-4" />
              Fleet
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              AI Optimization
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Data Upload
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard />
          </TabsContent>

          <TabsContent value="trains">
            <TrainManagement />
          </TabsContent>

          <TabsContent value="ai">
            <AIOptimization />
          </TabsContent>

          <TabsContent value="data">
            <DataUpload />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Profile Route Handler
const ProfileHandler = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return user ? <MainApp /> : <Navigate to="/" replace />;
};

// Main App
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/profile" element={<ProfileHandler />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;