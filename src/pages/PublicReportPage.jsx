import React from 'react';
import IssueReporter from '../components/IssueReporter';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PublicReportPage() {
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0F172A', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      padding: '40px 20px',
      fontFamily: "'Outfit', sans-serif" 
    }}>
      {/* Navigation */}
      <div style={{ width: '100%', maxWidth: 420, marginBottom: 32 }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#94A3B8', 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8, 
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 14
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>
      </div>

      {/* Brand */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 style={{ color: '#fff', fontSize: 32, fontWeight: 900, margin: 0 }}>SewaMitr<span style={{ color: '#3B82F6' }}>.AI</span></h1>
        <p style={{ color: '#64748B', fontSize: 14, marginTop: 4 }}>Civic Issue Reporting Portal</p>
      </div>

      <IssueReporter />

      {/* Footer Info */}
      <div style={{ marginTop: 48, textAlign: 'center', maxWidth: 400 }}>
        <p style={{ color: '#475569', fontSize: 12, lineHeight: 1.6 }}>
          By submitting, you agree to provide accurate location data. Our AI models analyze submissions to ensure rapid department assignment and SLA enforcement.
        </p>
      </div>
    </div>
  );
}
