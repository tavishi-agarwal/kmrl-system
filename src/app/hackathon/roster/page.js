"use client";

import React, { useState } from 'react';
import { AlertTriangle, Download, FileText, FileSpreadsheet, MapPin, Settings } from 'lucide-react';

const RosterPage = () => {
  const [trains, setTrains] = useState([
    {
      id: 'T001',
      status: 'Service',
      mileage: 2850,
      certExpiry: '2025-10-15',
      conflicts: ['high_mileage'],
      stablingPosition: 'A1'
    },
    {
      id: 'T002',
      status: 'Standby',
      mileage: 1200,
      certExpiry: '2025-09-08',
      conflicts: ['expired_cert'],
      stablingPosition: 'B2'
    },
    {
      id: 'T003',
      status: 'Service',
      mileage: 1800,
      certExpiry: '2025-12-20',
      conflicts: [],
      stablingPosition: 'A3'
    },
    {
      id: 'T004',
      status: 'Maintenance',
      mileage: 3200,
      certExpiry: '2025-11-05',
      conflicts: ['high_mileage'],
      stablingPosition: 'M1'
    },
    {
      id: 'T005',
      status: 'Service',
      mileage: 2200,
      certExpiry: '2025-10-30',
      conflicts: [],
      stablingPosition: 'A2'
    },
    {
      id: 'T006',
      status: 'Standby',
      mileage: 2950,
      certExpiry: '2025-09-05',
      conflicts: ['high_mileage', 'expired_cert'],
      stablingPosition: 'B1'
    }
  ]);

  const [overrideAlerts, setOverrideAlerts] = useState([]);

  const handleStatusChange = (trainId, newStatus, oldStatus) => {
    const train = trains.find(t => t.id === trainId);
    
    if (train.conflicts.length > 0 && newStatus === 'Service') {
      const alert = {
        id: Date.now(),
        trainId,
        message: `Override Warning: Train ${trainId} has conflicts (${train.conflicts.join(', ')}) but assigned to Service`,
        timestamp: new Date().toLocaleTimeString()
      };
      setOverrideAlerts(prev => [alert, ...prev.slice(0, 2)]);
    }

    setTrains(prev => prev.map(train => 
      train.id === trainId ? { ...train, status: newStatus } : train
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Service': return 'bg-green-100 text-green-800';
      case 'Standby': return 'bg-yellow-100 text-yellow-800';
      case 'Maintenance': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConflictIcon = (conflicts) => {
    if (conflicts.length === 0) return null;
    return <AlertTriangle className="w-4 h-4 text-red-500" />;
  };

  const getConflictText = (conflicts) => {
    const conflictMap = {
      'high_mileage': 'High Mileage',
      'expired_cert': 'Expired Certificate'
    };
    return conflicts.map(c => conflictMap[c]).join(', ');
  };

  // Calculate KPIs
  const totalTrains = trains.length;
  const serviceReadyTrains = trains.filter(t => t.status === 'Service' && t.conflicts.length === 0).length;
  const serviceReadyPercentage = ((serviceReadyTrains / totalTrains) * 100).toFixed(1);
  const maintenanceCount = trains.filter(t => t.status === 'Maintenance').length;
  const standbyCount = trains.filter(t => t.status === 'Standby').length;
  const avgMileage = (trains.reduce((sum, t) => sum + t.mileage, 0) / totalTrains).toFixed(0);

  const exportToPDF = () => {
    alert('PDF export functionality would be implemented here');
  };

  const exportToExcel = () => {
    alert('Excel export functionality would be implemented here');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">ROSTER MANAGEMENT</h1>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-600">Tomorrow's Lineup - Sept 10, 2025</span>
          <div className="flex space-x-2">
            <button 
              onClick={exportToPDF}
              className="flex items-center px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
            >
              <FileText className="w-4 h-4 mr-1" />
              PDF
            </button>
            <button 
              onClick={exportToExcel}
              className="flex items-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            >
              <FileSpreadsheet className="w-4 h-4 mr-1" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* KPIs Panel */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Service-Ready Trains</div>
          <div className="text-2xl font-bold text-green-600">{serviceReadyPercentage}%</div>
          <div className="text-xs text-gray-500">{serviceReadyTrains} of {totalTrains} trains</div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Maintenance</div>
          <div className="text-2xl font-bold text-red-600">{maintenanceCount}</div>
          <div className="text-xs text-gray-500">trains scheduled</div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Standby</div>
          <div className="text-2xl font-bold text-yellow-600">{standbyCount}</div>
          <div className="text-xs text-gray-500">trains available</div>
        </div>
        
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Average Mileage</div>
          <div className="text-2xl font-bold text-blue-600">{avgMileage}</div>
          <div className="text-xs text-gray-500">km per train</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Tomorrow's Lineup Table */}
        <div className="col-span-2 bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Tomorrow's Lineup</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Train ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mileage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conflicts
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Override
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Position
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {trains
  .filter(train => train.status === 'Service' && train.conflicts.length === 0)
  .map((train) => (

                  <tr key={train.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {train.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(train.status)}`}>
                        {train.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {train.mileage.toLocaleString()} km
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getConflictIcon(train.conflicts)}
                        {train.conflicts.length > 0 && (
                          <span className="text-xs text-red-600">
                            {getConflictText(train.conflicts)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select 
                        value={train.status}
                        onChange={(e) => handleStatusChange(train.id, e.target.value, train.status)}
                        className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="Service">Service</option>
                        <option value="Standby">Standby</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-400 mr-1" />
                        {train.stablingPosition}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-6">
          {/* Depot Visual Layout */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Depot Layout</h3>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {/* Service Track A */}
              <div className="col-span-3 text-center text-gray-600 mb-2">Service Track A</div>
              <div className="bg-green-100 border-2 border-green-300 rounded p-2 text-center">
                <div className="font-bold">A1</div>
                <div>T001</div>
              </div>
              <div className="bg-green-100 border-2 border-green-300 rounded p-2 text-center">
                <div className="font-bold">A2</div>
                <div>T005</div>
              </div>
              <div className="bg-green-100 border-2 border-green-300 rounded p-2 text-center">
                <div className="font-bold">A3</div>
                <div>T003</div>
              </div>
              
              {/* Standby Track B */}
              <div className="col-span-3 text-center text-gray-600 mb-2 mt-4">Standby Track B</div>
              <div className="bg-yellow-100 border-2 border-yellow-300 rounded p-2 text-center">
                <div className="font-bold">B1</div>
                <div>T006</div>
              </div>
              <div className="bg-yellow-100 border-2 border-yellow-300 rounded p-2 text-center">
                <div className="font-bold">B2</div>
                <div>T002</div>
              </div>
              <div className="bg-gray-100 border-2 border-gray-300 rounded p-2 text-center">
                <div className="font-bold">B3</div>
                <div>Empty</div>
              </div>
              
              {/* Maintenance */}
              <div className="col-span-3 text-center text-gray-600 mb-2 mt-4">Maintenance</div>
              <div className="bg-red-100 border-2 border-red-300 rounded p-2 text-center">
                <div className="font-bold">M1</div>
                <div>T004</div>
              </div>
              <div className="bg-gray-100 border-2 border-gray-300 rounded p-2 text-center">
                <div className="font-bold">M2</div>
                <div>Empty</div>
              </div>
              <div className="bg-gray-100 border-2 border-gray-300 rounded p-2 text-center">
                <div className="font-bold">M3</div>
                <div>Empty</div>
              </div>
            </div>
          </div>

          {/* Override & Conflict Alerts */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Override Alerts</h3>
            {overrideAlerts.length === 0 ? (
              <div className="text-gray-500 text-sm">No recent overrides</div>
            ) : (
              <div className="space-y-3">
                {overrideAlerts.map((alert) => (
                  <div key={alert.id} className="bg-orange-50 border-l-4 border-orange-400 p-3 rounded">
                    <div className="flex items-start">
                      <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div>
                        <div className="text-sm text-orange-800">{alert.message}</div>
                        <div className="text-xs text-orange-600 mt-1">{alert.timestamp}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RosterPage;