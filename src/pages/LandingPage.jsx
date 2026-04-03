import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ backgroundColor: '#0F172A', color: '#F8FAFC', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      {/* Header */}
      <header style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1E293B' }}>
        <div style={{ fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 32 }}>🏛️</span>
          SewaMitr<span style={{ color: '#3B82F6' }}>.AI</span>
        </div>
        <button onClick={() => navigate('/login')} style={{ background: '#3B82F6', color: 'white', padding: '10px 24px', borderRadius: 8, fontWeight: 700, border: 'none', cursor: 'pointer', fontSize: 15 }}>
          Launch Command Center Access
        </button>
      </header>

      {/* Hero Section */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '8px 16px', background: '#3B82F622', color: '#60A5FA', borderRadius: 30, fontWeight: 700, fontSize: 13, marginBottom: 24, letterSpacing: 1 }}>
          HACKATHON FINAL SUBMISSION
        </div>
        
        <h1 style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.1, marginBottom: 24, background: 'linear-gradient(135deg, #F8FAFC, #94A3B8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          The First AI-Driven Platform for<br/>
          <span style={{ color: '#3B82F6', background: 'none', WebkitTextFillColor: '#3B82F6' }}>Predictive Civic Issue Resolution</span>
        </h1>
        
        <p style={{ fontSize: 20, color: '#94A3B8', maxWidth: 800, margin: '0 auto 48px', lineHeight: 1.6, fontFamily: "'Inter', sans-serif" }}>
          Moving beyond traditional complaint logging. SewaMitr uses mult-modal AI, automated smart assignments, SLA enforcement, and social deduplication to guarantee civic issue resolution.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
          <button onClick={() => navigate('/report')} style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: 'white', padding: '16px 36px', borderRadius: 12, fontWeight: 800, fontSize: 18, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)' }}>
            <span>📢 Report Civic Issue</span>
            <span>→</span>
          </button>
          <button onClick={() => navigate('/login')} style={{ background: '#1E293B', color: 'white', padding: '16px 36px', borderRadius: 12, fontWeight: 700, fontSize: 18, border: '1px solid #334155', cursor: 'pointer' }}>
            Command Center
          </button>
        </div>

        {/* Feature Grid */}
        <div id="features" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 80, textAlign: 'left', fontFamily: "'Inter', sans-serif" }}>
          
          <FeatureCard 
            icon="🧠" 
            title="Multi-Modal AI Pipeline" 
            desc="Analyzes citizen submitted images and voice transcripts to automatically categorize issues, detect urgency, and recommend actions before humans even look at it." 
          />
          
          <FeatureCard 
            icon="⚡" 
            title="Smart Assignment Engine" 
            desc="Matches incoming issues to workers based on dynamic performance scores, live geolocation distance, and current task load." 
          />
          
          <FeatureCard 
            icon="🚨" 
            title="Fear-Driven SLAs" 
            desc="Live countdowns track resolution time down to the second. Breaches trigger automated re-assignment and permanent worker performance penalties." 
          />
          
          <FeatureCard 
            icon="🔥" 
            title="Social Pressure Deduplication" 
            desc="Multiple complaints in a 150m radius are merged. High report counts pulse red to signal 'heat', forcing departments to prioritize community pain points." 
          />
          
          <FeatureCard 
            icon="🔐" 
            title="Citizen OTP Closure" 
            desc="Workers cannot mark tasks completed without a 6-digit OTP provided physically by the citizen, eliminating fake resolution reports." 
          />
          
          <FeatureCard 
            icon="🏢" 
            title="Third-Party Ecosystem" 
            desc="Internal workers busy? Overflow issues bounce to a verified marketplace of local third-party contractors via the dedicated Contractor App." 
          />

        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div style={{ background: '#1E293B', padding: 32, borderRadius: 20, border: '1px solid #334155', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
      <div style={{ fontSize: 32, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontSize: 20, fontWeight: 800, color: '#F1F5F9', marginBottom: 12, fontFamily: "'Outfit', sans-serif" }}>{title}</h3>
      <p style={{ color: '#94A3B8', fontSize: 15, lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}
