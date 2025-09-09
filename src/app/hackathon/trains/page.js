'use client'
import { useState } from 'react';
import { CheckCircle, Clock, Wrench, AlertTriangle, RotateCcw, Save, Eye, Calendar } from 'lucide-react';
import Link from 'next/link';

// Generate roster data based on train fitness
const generateRosterData = () => {
  const trains = Array.from({ length: 25 }, (_, i) => {
    const trainId = `T${(i + 1).toString().padStart(2, '0')}`;
    
    // Simulate different fitness combinations
    const conditions = [
      { fitness: 'Valid', jobCard: 'Closed', decision: 'Service' },
      { fitness: 'Valid', jobCard: 'Closed', decision: 'Service' },
      { fitness: 'Valid', jobCard: 'Closed', decision: 'Standby' },
      { fitness: 'Expiring Soon', jobCard: 'Closed', decision: 'Standby' },
      { fitness: 'Expired', jobCard: 'Open', decision: 'Maintenance' },
    ];
    
    const condition = conditions[i % conditions.length];
    
    return {
      id: trainId,
      name: `Train ${trainId}`,
      fitness: condition.fitness,
      jobCard: condition.jobCard,
      suggestedDecision: condition.decision,
      currentDecision: condition.decision, // This can be overridden
      mileage: Math.floor(Math.random() * 3000) + 2000,
      lastService: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      reason: getDecisionReason(condition.fitness, condition.jobCard),
      platform: Math.floor(Math.random() * 8) + 1
    };
  });
  
  return trains;
};

const getDecisionReason = (fitness, jobCard) => {
  if (fitness === 'Expired' || jobCard === 'Open') {
    return 'Fitness expired or job card open';
  } else if (fitness === 'Expiring Soon') {
    return 'Fitness expiring within 7 days';
  } else {
    return 'All systems operational';
  }
};

export default function Roster() {
  const [trains, setTrains] = useState(generateRosterData());
  const [hasChanges, setHasChanges] = useState(false);
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const handleDecisionChange = (trainId, newDecision) => {
    setTrains(trains.map(train => 
      train.id === trainId 
        ? { ...train, currentDecision: newDecision }
        : train
    ));
    setHasChanges(true);
  };
  
  const resetToSuggested = () => {
    setTrains(trains.map(train => ({
      ...train,
      currentDecision: train.suggestedDecision
    })));
    setHasChanges(false);
  };
  
  const saveRoster = () => {
    // Here you would typically save to a backend
    alert('Roster saved successfully!');
    setHasChanges(false);
  };
  
  const getDecisionStats = () => {
    const stats = trains.reduce((acc, train) => {
      acc[train.currentDecision] = (acc[train.currentDecision] || 0) + 1;
      return acc;
    }, {});
    
    return {
      Service: stats.Service || 0,
      Standby: stats.Standby || 0,
      Maintenance: stats.Maintenance || 0
    };
  };
  
  const stats = getDecisionStats();
  
  const getStatusIcon = (decision) => {
    switch(decision) {
      case 'Service': return <CheckCircle size={16} className="text-green-600" />;
      case 'Standby': return <Clock size={16} className="text-yellow-600" />;
      case 'Maintenance': return <Wrench size={16} className="text-red-600" />;
      default: return null;
    }
  };

  return (
    <div className="roster-page">
      {/* Header */}
      <div className="roster-header">
        <div className="header-left">
          <Calendar size={28} className="text-blue-600" />
          <div>
            <h1>Decision Support - Tomorrow's Roster</h1>
            <p className="roster-date">
              {tomorrow.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        
        <div className="header-actions">
          {hasChanges && (
            <button onClick={resetToSuggested} className="reset-btn">
              <RotateCcw size={16} />
              Reset to Suggested
            </button>
          )}
          <button onClick={saveRoster} className="save-btn" disabled={!hasChanges}>
            <Save size={16} />
            Save Roster
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="roster-stats">
        <div className="stat-card service-stat">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-number">{stats.Service}</div>
            <div className="stat-label">Service</div>
          </div>
        </div>
        
        <div className="stat-card standby-stat">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-number">{stats.Standby}</div>
            <div className="stat-label">Standby</div>
          </div>
        </div>
        
        <div className="stat-card maintenance-stat">
          <div className="stat-icon">
            <Wrench size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-number">{stats.Maintenance}</div>
            <div className="stat-label">Maintenance</div>
          </div>
        </div>
        
        <div className="stat-card total-stat">
          <div className="stat-icon">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-number">
              {trains.filter(t => t.currentDecision !== t.suggestedDecision).length}
            </div>
            <div className="stat-label">Overrides</div>
          </div>
        </div>
      </div>

      {/* Decision Table */}
      <div className="roster-table-container">
        <h2>Tomorrow's Train Assignments</h2>
        
        <div className="table-container">
          <table className="roster-table">
            <thead>
              <tr>
                <th>Train</th>
                <th>Current Status</th>
                <th>Fitness</th>
                <th>Job Card</th>
                <th>Last Service</th>
                <th>Suggested</th>
                <th>Decision</th>
                <th>Reason</th>
                <th>Platform</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trains.map(train => {
                const isOverridden = train.currentDecision !== train.suggestedDecision;
                
                return (
                  <tr key={train.id} className={`roster-row ${isOverridden ? 'overridden' : ''}`}>
                    <td className="train-id">
                      <strong>{train.id}</strong>
                    </td>
                    <td>
                      <span className={`current-status ${train.currentDecision.toLowerCase()}`}>
                        {getStatusIcon(train.currentDecision)}
                        {train.currentDecision}
                      </span>
                    </td>
                    <td>
                      <span className={`fitness-badge ${train.fitness.toLowerCase().replace(' ', '-')}`}>
                        {train.fitness}
                      </span>
                    </td>
                    <td>
                      <span className={`job-card-badge ${train.jobCard.toLowerCase()}`}>
                        {train.jobCard}
                      </span>
                    </td>
                    <td className="last-service">
                      {Math.floor((Date.now() - train.lastService) / (24 * 60 * 60 * 1000))} days ago
                    </td>
                    <td>
                      <span className={`suggested-badge ${train.suggestedDecision.toLowerCase()}`}>
                        {train.suggestedDecision}
                      </span>
                    </td>
                    <td>
                      <select 
                        value={train.currentDecision}
                        onChange={(e) => handleDecisionChange(train.id, e.target.value)}
                        className="decision-select"
                      >
                        <option value="Service">Service</option>
                        <option value="Standby">Standby</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </td>
                    <td className="reason">
                      <span className="reason-text">{train.reason}</span>
                      {isOverridden && (
                        <span className="override-badge">OVERRIDE</span>
                      )}
                    </td>
                    <td className="platform">
                      Platform {train.platform}
                    </td>
                    <td>
                      <Link 
                        href={`/hackathon/trains/${train.id}`}
                        className="view-details-btn"
                      >
                        <Eye size={14} />
                        Details
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Depot Map Placeholder */}
      <div className="depot-map-section">
        <h2>Depot Layout Preview</h2>
        <div className="depot-map-placeholder">
          <div className="platform-section">
            <h3>Service Platforms (1-4)</h3>
            <div className="platforms">
              {[1,2,3,4].map(p => (
                <div key={p} className="platform service">
                  <div className="platform-label">Platform {p}</div>
                  <div className="platform-trains">
                    {trains.filter(t => t.currentDecision === 'Service' && t.platform === p).map(t => (
                      <div key={t.id} className="train-spot">{t.id}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="platform-section">
            <h3>Standby Platforms (5-6)</h3>
            <div className="platforms">
              {[5,6].map(p => (
                <div key={p} className="platform standby">
                  <div className="platform-label">Platform {p}</div>
                  <div className="platform-trains">
                    {trains.filter(t => t.currentDecision === 'Standby' && t.platform === p).map(t => (
                      <div key={t.id} className="train-spot">{t.id}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="platform-section">
            <h3>Maintenance Bay (7-8)</h3>
            <div className="platforms">
              {[7,8].map(p => (
                <div key={p} className="platform maintenance">
                  <div className="platform-label">Platform {p}</div>
                  <div className="platform-trains">
                    {trains.filter(t => t.currentDecision === 'Maintenance' && t.platform === p).map(t => (
                      <div key={t.id} className="train-spot">{t.id}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}