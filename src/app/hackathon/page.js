import React from 'react';
import { CheckCircle, Clock, Wrench, AlertTriangle, Bell, User } from 'lucide-react';
import HeaderClock from "./components/HeaderClock";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">DASHBOARD</h1>
          <div className="flex items-center space-x-4">
  <HeaderClock />
  <Bell className="w-6 h-6 text-gray-600 cursor-pointer" />
  <User className="w-6 h-6 text-gray-600 cursor-pointer" />
</div>

        </div>

        {/* Top Row Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {/* Trains in Service */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Trains in Service</div>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>

          {/* Trains on Standby */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Trains on Standby</div>
              </div>
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
          </div>

          {/* Fleet Distribution */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-600 mb-3">Fleet Distribution</div>
            <div className="relative w-20 h-20 mx-auto">
              <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3"
                  strokeDasharray="30, 100"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="3"
                  strokeDasharray="40, 100"
                  strokeDashoffset="-30"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="3"
                  strokeDasharray="30, 100"
                  strokeDashoffset="-70"
                />
              </svg>
            </div>
          </div>

          {/* Real-Time Alerts */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-600 mb-3">Real-Time Alerts</div>
            <div className="space-y-2">
              <div className="bg-orange-200 rounded h-4"></div>
              <div className="bg-orange-300 rounded h-4"></div>
            </div>
          </div>
        </div>

        {/* Bottom Row Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {/* Maintenance */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Maintenance</div>
              </div>
              <Wrench className="w-6 h-6 text-red-500" />
            </div>
          </div>

          {/* Fitness Expiring */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">Fitness Expiring</div>
              </div>
              <AlertTriangle className="w-6 h-6 text-orange-500" />
            </div>
          </div>

          <div className="col-span-2"></div>
        </div>

        {/* Fleet Analytics Section */}
        <div className="bg-gray-800 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <span className="text-orange-500 mr-2">📊</span>
              <h2 className="text-xl font-semibold">Fleet Analytics</h2>
            </div>
            <div className="flex space-x-2">
              <button className="bg-white text-gray-800 px-3 py-1 rounded text-sm">Button 1</button>
              <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm">Button 2</button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {/* Average Mileage Trend Chart */}
            <div className="col-span-1">
              <div className="text-sm text-gray-300 mb-2">Average Mileage Trend</div>
              <div className="bg-gray-700 rounded p-4 h-32 relative">
                <svg className="w-full h-full" viewBox="0 0 200 100">
                  <polyline
                    points="0,80 40,60 80,70 120,50 160,55 200,45"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="2"
                  />
                  <circle cx="0" cy="80" r="2" fill="#f97316" />
                  <circle cx="40" cy="60" r="2" fill="#f97316" />
                  <circle cx="80" cy="70" r="2" fill="#f97316" />
                  <circle cx="120" cy="50" r="2" fill="#f97316" />
                  <circle cx="160" cy="55" r="2" fill="#f97316" />
                  <circle cx="200" cy="45" r="2" fill="#f97316" />
                </svg>
                <div className="absolute bottom-2 left-2 text-xs text-gray-400">
                  Jan Feb Mar Apr May Jun
                </div>
              </div>
              <div className="text-orange-500 font-semibold mt-2">Average Mileage: 3100 km</div>
            </div>

            {/* Service Efficiency */}
            <div className="bg-white rounded-lg p-4 text-gray-800">
              <div className="text-sm text-gray-600 mb-2">Service Efficiency</div>
              <div className="text-3xl font-bold text-green-500 mb-1">94.2%</div>
            </div>

            {/* Average Mileage */}
            <div className="bg-white rounded-lg p-4 text-gray-800">
              <div className="text-sm text-gray-600 mb-2">Average Mileage</div>
              <div className="text-3xl font-bold text-blue-500 mb-1">3,180</div>
              <div className="text-sm text-gray-500">Km per train</div>
            </div>

            {/* Maintenance Cost */}
            <div className="bg-white rounded-lg p-4 text-gray-800">
              <div className="text-sm text-gray-600 mb-2">Maintenance Cost</div>
              <div className="text-3xl font-bold text-red-500 mb-1">₹2.4L</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;