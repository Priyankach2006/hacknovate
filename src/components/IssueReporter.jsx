import React, { useState, useRef } from 'react';
import { Camera, MapPin, CheckCircle, AlertTriangle, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';
import { issueService } from '../services/issueService';

const CATEGORIES = ['road', 'water', 'electricity', 'garbage', 'others'];

export default function IssueReporter() {
  const [step, setStep] = useState('input'); // input, analyzing, result, success
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState({ lat: 28.6139, lng: 77.2090 }); // Default New Delhi
  
  // AI State
  const [aiResult, setAiResult] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
      
      // Simulate capturing GPS
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.warn('Location access denied, using default.')
      );
    }
  };

  const startAnalysis = async () => {
    if (!image || !description) return;
    setStep('analyzing');
    
    // Simulate ML Processing
    await new Promise(r => setTimeout(r, 2500));
    
    // Weighted random for demo: 60% match, 40% mismatch
    const isMatch = Math.random() > 0.4;
    const predicted = isMatch ? selectedCategory : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const confidence = isMatch ? 88 + Math.random() * 10 : 65 + Math.random() * 25;

    setAiResult({ predicted, confidence: Math.round(confidence) });
    setStep('result');
  };

  const bakeWatermark = async () => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        // Watermark style
        const padding = img.width * 0.02;
        const fontSize = Math.max(20, img.width * 0.03);
        ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        const text = `📍 LAT: ${location.lat.toFixed(4)} LNG: ${location.lng.toFixed(4)} | SewaMitr.AI`;
        const metrics = ctx.measureText(text);
        
        // BG Box
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(img.width - metrics.width - padding*2, img.height - fontSize - padding*2, metrics.width + padding*2, fontSize + padding*2);
        
        // Text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, img.width - metrics.width - padding, img.height - padding - 5);
        
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = image;
    });
  };

  const submitFinal = async (categoryToUse, isVerified = true) => {
    setLoading(true);
    try {
      const watermarkedImage = await bakeWatermark();
      
      const { issue_id } = await issueService.createIssue({
        user_id: 'd8924b1c-7f5b-4c4e-b5f7-c5a5d5e5f5e5', 
        category: categoryToUse,
        description,
        latitude: location.lat,
        longitude: location.lng,
        address: 'Verified Geolocation',
        ai: {
          is_verified: isVerified,
          confidence: aiResult.confidence,
          predicted: aiResult.predicted
        }
      });

      // In a real app, we'd upload watermarkedImage to Supabase Storage here
      console.log('Submission Success. Watermarked Image Base64 generated.');
      
      setStep('success');
    } catch (e) {
      alert('Error submitting: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'input') return (
    <div style={styles.card}>
      <h2 style={styles.title}>Report New Issue</h2>
      <p style={styles.subtitle}>Submit details for civic resolution</p>
      
      {/* Image Picker */}
      <div onClick={() => fileInputRef.current.click()} style={{
        ...styles.imagePlaceholder,
        backgroundImage: image ? `url(${image})` : 'none',
        border: image ? 'none' : '2px dashed #334155'
      }}>
        {!image && (
          <div style={{ textAlign: 'center' }}>
            <Camera size={32} color="#64748B" style={{ marginBottom: 8 }} />
            <div style={{ color: '#94A3B8', fontSize: 13, fontWeight: 600 }}>Click to Capture or Upload</div>
          </div>
        )}
        {image && (
          <div style={styles.watermark}>
            <MapPin size={10} /> Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
          </div>
        )}
        <input type="file" ref={fileInputRef} onChange={handleImageChange} hidden accept="image/*" />
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={styles.label}>What is the issue?</label>
        <textarea 
          placeholder="Describe the problem in detail..." 
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={styles.input} 
        />
      </div>

      <div style={{ marginBottom: 30 }}>
        <label style={styles.label}>Select Category</label>
        <select 
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          style={styles.select}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
        </select>
      </div>

      <button 
        disabled={!image || !description}
        onClick={startAnalysis} 
        style={{ ...styles.btn, opacity: (!image || !description) ? 0.5 : 1 }}
      >
        <span>Submit for AI Verification</span>
        <Sparkles size={16} />
      </button>
    </div>
  );

  if (step === 'analyzing') return (
    <div style={{ ...styles.card, textAlign: 'center', padding: '60px 20px' }}>
      <div style={styles.pulseContainer}>
        <div style={styles.pulseOuter} />
        <div style={styles.pulseInner}>
          <Sparkles size={32} color="#3B82F6" />
        </div>
      </div>
      <h2 style={{ ...styles.title, marginBottom: 8 }}>Analyzing Issue...</h2>
      <p style={{ color: '#94A3B8', fontSize: 14 }}>
        Running ML models for category validation & GPS watermarking
      </p>
    </div>
  );

  if (step === 'result') {
    const isMatch = aiResult.predicted === selectedCategory;
    const isHighConfidenceFailure = !isMatch && aiResult.confidence > 85;

    return (
      <div style={styles.card}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          {isMatch ? (
            <div style={styles.iconCircleSuccess}><CheckCircle size={32} color="#22C55E" /></div>
          ) : (
            <div style={styles.iconCircleWarning}><AlertTriangle size={32} color={isHighConfidenceFailure ? "#EF4444" : "#F97316"} /></div>
          )}
          <h2 style={{ ...styles.title, marginTop: 16 }}>
            {isMatch ? "Issue Verified" : "Category Mismatch"}
          </h2>
          <p style={{ color: '#94A3B8', fontSize: 13 }}>
            AI Confidence Score: <b>{aiResult.confidence}%</b>
          </p>
        </div>

        <div style={styles.infoBox}>
          <div style={styles.infoRow}>
            <span>You selected:</span>
            <span style={{ fontWeight: 700, color: '#F1F5F9' }}>{selectedCategory.toUpperCase()}</span>
          </div>
          <div style={styles.infoRow}>
            <span>Detected:</span>
            <span style={{ fontWeight: 700, color: isMatch ? '#22C55E' : '#60A5FA' }}>
              {aiResult.predicted.toUpperCase()}
            </span>
          </div>
        </div>

        {!isMatch && (
          <div style={isHighConfidenceFailure ? styles.alertBoxCritical : styles.alertBox}>
            <p style={{ fontSize: 13, margin: 0, fontWeight: 500 }}>
              {isHighConfidenceFailure 
                ? "⚠️ Warning: The AI is highly confident this is a different category."
                : "Suggestion: AI thinks this belongs to " + aiResult.predicted + "."}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24 }}>
          {!isMatch && (
            <button 
              disabled={loading}
              onClick={() => submitFinal(aiResult.predicted, true)} 
              style={{ ...styles.btn, background: '#3B82F6' }}
            >
              Change to Suggested Category
            </button>
          )}
          
          <button 
            disabled={loading}
            onClick={() => submitFinal(selectedCategory, isMatch)} 
            style={isMatch ? styles.btn : styles.btnSecondary}
          >
            {loading ? <Loader2 className="animate-spin" /> : (isMatch ? "Finish Submission" : "Submit Anyway")}
          </button>
        </div>
      </div>
    );
  }

  if (step === 'success') return (
    <div style={{ ...styles.card, textAlign: 'center', padding: '60px 20px' }}>
      <div style={styles.iconCircleSuccess}><CheckCircle size={48} color="#22C55E" /></div>
      <h2 style={{ ...styles.title, marginTop: 20 }}>Successfully Submitted</h2>
      <p style={{ color: '#94A3B8', fontSize: 14, marginBottom: 30 }}>
        Your issue has been logged and assigned for resolution.
      </p>
      <button onClick={() => window.location.reload()} style={styles.btnSecondary}>
        Submit Another Report
      </button>
    </div>
  );

  return null;
}

const styles = {
  card: {
    background: '#1E293B',
    border: '1px solid #334155',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    fontFamily: "'Inter', sans-serif"
  },
  title: { color: '#F1F5F9', margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' },
  subtitle: { color: '#94A3B8', fontSize: 14, margin: '4px 0 24px' },
  label: { display: 'block', color: '#94A3B8', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.5px' },
  input: {
    width: '100%',
    background: '#0F172A',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: '12px 16px',
    color: '#F1F5F9',
    fontSize: 14,
    minHeight: 100,
    resize: 'none',
    boxSizing: 'border-box'
  },
  select: {
    width: '100%',
    background: '#0F172A',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: '12px 14px',
    color: '#F1F5F9',
    fontSize: 14,
    cursor: 'pointer'
  },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    cursor: 'pointer',
    overflow: 'hidden'
  },
  watermark: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    background: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    padding: '4px 8px',
    borderRadius: 6,
    color: '#cbd5e1',
    fontSize: 10,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 4
  },
  btn: {
    width: '100%',
    background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '14px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'transform 0.2s ease'
  },
  btnSecondary: {
    width: '100%',
    background: '#334155',
    color: '#F1F5F9',
    border: 'none',
    borderRadius: 12,
    padding: '14px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer'
  },
  infoBox: { background: '#0F172A', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 },
  infoRow: { display: 'flex', justifyContent: 'space-between', color: '#94A3B8', fontSize: 13 },
  iconCircleSuccess: { width: 80, height: 80, background: '#064E3B', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' },
  iconCircleWarning: { width: 80, height: 80, background: '#451A03', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' },
  alertBox: { background: '#1E3A8A', border: '1px solid #2563EB', padding: '12px 16px', borderRadius: 12, color: '#BFDBFE', marginTop: 16 },
  alertBoxCritical: { background: '#450A0A', border: '1px solid #7F1D1D', padding: '12px 16px', borderRadius: 12, color: '#FCA5A5', marginTop: 16 },
  pulseContainer: { position: 'relative', width: 80, height: 80, margin: '0 auto 24px' },
  pulseOuter: {
    position: 'absolute',
    inset: 0,
    background: '#3B82F633',
    borderRadius: '50%',
    animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
  },
  pulseInner: {
    position: 'relative',
    width: 80,
    height: 80,
    background: '#1E293B',
    border: '2px solid #3B82F6',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};
