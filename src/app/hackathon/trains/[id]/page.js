'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Clock, Wrench, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

// Reuse same data generation as in Roster
const generateRosterData = () => {
  const conditions = [
    { fitness: 'Valid', jobCard: 'Closed', decision: 'Service' },
    { fitness: 'Valid', jobCard: 'Closed', decision: 'Service' },
    { fitness: 'Valid', jobCard: 'Closed', decision: 'Standby' },
    { fitness: 'Expiring Soon', jobCard: 'Closed', decision: 'Standby' },
    { fitness: 'Expired', jobCard: 'Open', decision: 'Maintenance' },
  ];

  return Array.from({ length: 25 }, (_, i) => {
    const trainId = `T${(i + 1).toString().padStart(2, '0')}`;
    const condition = conditions[i % conditions.length];

    return {
      id: trainId,
      name: `Train ${trainId}`,
      fitness: condition.fitness,
      jobCard: condition.jobCard,
      suggestedDecision: condition.decision,
      currentDecision: condition.decision,
      mileage: Math.floor(Math.random() * 3000) + 2000,
      lastService: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      reason: getDecisionReason(condition.fitness, condition.jobCard),
      platform: Math.floor(Math.random() * 8) + 1,
    };
  });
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

const getStatusIcon = (decision) => {
  switch (decision) {
    case 'Service':
      return <CheckCircle className="text-green-600" />;
    case 'Standby':
      return <Clock className="text-yellow-600" />;
    case 'Maintenance':
      return <Wrench className="text-red-600" />;
    default:
      return null;
  }
};

export default function TrainDetails() {
  const { id } = useParams();
  const [train, setTrain] = useState(null);

  useEffect(() => {
    const allTrains = generateRosterData();
    const found = allTrains.find((t) => t.id === id);
    setTrain(found);
  }, [id]);

  if (!train) {
    return (
      <div className="p-6">
        <p>Loading train details...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Back button */}
      <Link href="/hackathon/trains" className="flex items-center text-blue-600 hover:underline">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Roster
      </Link>

      {/* Train Header */}
      <div className="flex items-center space-x-4">
        <h1 className="text-2xl font-bold">{train.name}</h1>
        <span className="flex items-center space-x-1 px-2 py-1 rounded-full text-sm bg-gray-100">
          {getStatusIcon(train.currentDecision)}
          <span>{train.currentDecision}</span>
        </span>
      </div>

      {/* Key Details */}
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <p><strong>Fitness:</strong> {train.fitness}</p>
          <p><strong>Job Card:</strong> {train.jobCard}</p>
          <p><strong>Mileage:</strong> {train.mileage.toLocaleString()} km</p>
        </div>
        <div className="space-y-2">
          <p><strong>Last Service:</strong> {Math.floor((Date.now() - train.lastService) / (24*60*60*1000))} days ago</p>
          <p><strong>Suggested Decision:</strong> {train.suggestedDecision}</p>
          <p><strong>Platform:</strong> {train.platform}</p>
        </div>
      </div>

      {/* Reason & Warnings */}
      {/* Reason Box */}
<div className={`mt-4 p-4 rounded-lg border ${
  train.reason === 'All systems operational'
    ? 'bg-green-50 border-green-300'
    : 'bg-red-50 border-red-300'
}`}>
  <div className="flex items-center mb-1">
    {train.reason === 'All systems operational' ? (
      <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
    ) : (
      <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
    )}
    <span className={`font-semibold ${
      train.reason === 'All systems operational' ? 'text-green-700' : 'text-red-700'
    }`}>
      {train.reason === 'All systems operational' ? 'Status' : 'Reason'}
    </span>
  </div>
  <p className={train.reason === 'All systems operational' ? 'text-green-700' : 'text-red-700'}>
    {train.reason}
  </p>
</div>

    </div>
  );
}
