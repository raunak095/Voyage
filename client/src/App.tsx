import React, { useState, useEffect } from 'react';
import { 
  Shield, Plane, AlertTriangle, CheckCircle, 
  Clock, Download, User, LogOut, Plus, Search, 
  FileText, Sparkles, Compass, Check, ArrowRight, RotateCw, AlertCircle, Bell,
  Share2, Eye, EyeOff, Activity, Server
} from 'lucide-react';

const API_BASE = (import.meta as any).env.VITE_API_BASE_URL || '/api';

export default function App() {
  // Authentication State
  const [token, setToken] = useState<string | null>(localStorage.getItem('ss_token'));
  const [viewLanding, setViewLanding] = useState(!localStorage.getItem('ss_token'));
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('ss_user') || 'null'));
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');

  // Landing Page Interactive Teaser & FAQ State
  const [teaserStatus, setTeaserStatus] = useState<'scheduled' | 'cancelled' | 'evaluating' | 'resolved'>('scheduled');
  const [teaserRisk, setTeaserRisk] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Journey & Disruption State
  const [journeys, setJourneys] = useState<any[]>([]);
  const [activeJourney, setActiveJourney] = useState<any>(null);
  const [activeDisruption, setActiveDisruption] = useState<any>(null);
  const [alternatives, setAlternatives] = useState<any[]>([]);
  
  // Tab/Lifecycle State
  const [activeTab, setActiveTab] = useState<'home' | 'plan' | 'prepare' | 'travel' | 'rescue' | 'claims' | 'assistant' | 'profile' | 'status'>('home');
  
  // Onboarding Choices State
  const [onboardStep, setOnboardStep] = useState(1);
  const [onboardType, setOnboardType] = useState('solo');
  const [onboardPriority, setOnboardPriority] = useState('balanced');
  const [onboardBudget, setOnboardBudget] = useState('mid');
  const [onboardTransports, setOnboardTransports] = useState<string[]>(['flight', 'train', 'bus']);
  const [onboardTransfer, setOnboardTransfer] = useState('flexible');
  const [onboardNotifications, setOnboardNotifications] = useState({ email: true, push: true, sms: false });
  const [onboardAccessibility, setOnboardAccessibility] = useState<string[]>([]);
  const [onboardingLoading, setOnboardingLoading] = useState(false);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Editable Profile State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.profile?.phone || '');
  const [profileBio, setProfileBio] = useState(user?.profile?.bio || '');
  const [profileSuccess, setProfileSuccess] = useState('');

  
  // AI States
  const [claimLetter, setClaimLetter] = useState<string>('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimType, setClaimType] = useState('EU261 Delay Refund');

  const [notifications, setNotifications] = useState<any[]>([]);

  // Documents States
  const [documents, setDocuments] = useState<any[]>([]);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('other');
  const [docRef, setDocRef] = useState('');
  const [docMetaKey, setDocMetaKey] = useState('');
  const [docMetaValue, setDocMetaValue] = useState('');
  const [revealedDocs, setRevealedDocs] = useState<Record<string, boolean>>({});

  // Toast States
  interface Toast {
    id: string;
    title: string;
    message: string;
    severity: 'info' | 'warning' | 'critical';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sharing States
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [sharedJourneyData, setSharedJourneyData] = useState<any>(null);

  // Provider Health & Status States
  const [providerHealth, setProviderHealth] = useState<any[]>([]);
  const [healthLoading, setHealthLoading] = useState(false);

  // Search Visualizer Log state
  const [searchLogs, setSearchLogs] = useState<string[]>([]);
  const [searchProgress, setSearchProgress] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // New Journey Form & Planning Wizard States
  const [newJourneyName, setNewJourneyName] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newDepTime, setNewDepTime] = useState('');
  const [newBudget, setNewBudget] = useState(15000);
  const [newPassengers, setNewPassengers] = useState(1);

  // Multimodal Search & Autocomplete States
  const [wizardStep, setWizardStep] = useState(1);
  const [originSuggestions, setOriginSuggestions] = useState<any[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<any[]>([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [recentOrigins, setRecentOrigins] = useState<string[]>(JSON.parse(localStorage.getItem('ss_recent_origins') || '["New Delhi (DEL)", "Mumbai (BOM)"]'));
  const [recentDests, setRecentDests] = useState<string[]>(JSON.parse(localStorage.getItem('ss_recent_dests') || '["Kolkata (CCU)", "Goa (GOI)"]'));
  
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchMetadataMode, setSearchMetadataMode] = useState('DEMO / SIMULATED');
  const [selectedModes, setSelectedModes] = useState<string[]>(['flight', 'train', 'bus']);
  
  // Filters & Sorting States
  const [filterMaxPrice, setFilterMaxPrice] = useState(30000);

  const [filterMinReliability, setFilterMinReliability] = useState(50);
  const [filterMaxRisk, setFilterMaxRisk] = useState(100);
  const [sortBy, setSortBy] = useState<'score' | 'price' | 'duration' | 'reliability'>('score');

  // Compare & Selection States
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // General state
  const [loading, setLoading] = useState(false);

  // Sandbox Drawer State
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [sandboxType, setSandboxType] = useState<'cancellation' | 'delay'>('cancellation');
  const [sandboxDescription, setSandboxDescription] = useState('Flight cancelled due to severe blizzard and whiteout warnings.');

  // Rescue Center Filters & Progress States
  const [rescueMaxBudget, setRescueMaxBudget] = useState<number>(20000);
  const [rescueAllowTransfers, setRescueAllowTransfers] = useState<boolean>(true);
  const [rescueRelaxDeadline, setRescueRelaxDeadline] = useState<boolean>(true);
  const [selectedRescueCategory, setSelectedRescueCategory] = useState<string>('best_overall');
  const [localSearchStep, setLocalSearchStep] = useState<number>(0);
  const [isLocalSearching, setIsLocalSearching] = useState<boolean>(false);

  const rescueCategories = [
    { id: 'best_overall', label: '⭐ BEST OVERALL' },
    { id: 'cheapest', label: '₹ CHEAPEST' },
    { id: 'fastest', label: '⚡ FASTEST' },
    { id: 'most_reliable', label: '🛡️ MOST RELIABLE' },
    { id: 'most_comfortable', label: '🛋️ MOST COMFORTABLE' },
    { id: 'fewest_transfers', label: '🔄 FEWEST TRANSFERS' }
  ];

  // AI Smart Checklist State
  const [checklist, setChecklist] = useState<any[]>([]);
  const [checklistAdvisory, setChecklistAdvisory] = useState<string>('');
  const [checklistLoading, setChecklistLoading] = useState(false);

  const formatTime = (timeVal: any) => {
    if (!timeVal) return 'TBD';
    const dateObj = new Date(timeVal);
    if (isNaN(dateObj.getTime())) return 'TBD';
    return dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const fetchSmartChecklist = async (journey: any) => {
    if (!journey) return;
    setChecklistLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/smart-checklist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          journeyName: journey.name,
          legs: journey.legs,
          destination: journey.destination || (journey.legs && journey.legs[journey.legs.length - 1]?.destination)
        })
      });
      const data = await res.json();
      if (res.ok) {
        setChecklistAdvisory(data.destinationAdvisory || '');
        const items = (data.checklist || []).map((item: any) => ({
          ...item,
          checked: false
        }));
        setChecklist(items);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChecklistLoading(false);
    }
  };

  const injectSandboxDisruption = async () => {
    if (!activeJourney || (activeJourney.legs?.length ?? 0) === 0) return;
    const leg = activeJourney.legs[0];

    try {
      const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}/disrupt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          legId: leg._id,
          type: sandboxType,
          description: sandboxDescription
        })
      });
      const data = await res.json();
      if (res.ok) {
        setIsSandboxOpen(false);
        setIsSearching(true);
        setSearchProgress(0);
        setSearchLogs([]);
        
        const logs = [
          `Sandbox event injected: "${sandboxType.toUpperCase()}"`,
          `Querying multi-modal disruption resolution services...`,
          `Checking backup carrier routes and platforms...`,
          `Calculating connection safety indices...`,
          `Scoring options with Google Gemini...`,
          `Recovery alternatives updated in local index.`
        ];

        for (let i = 0; i < logs.length; i++) {
          await new Promise(r => setTimeout(r, 600));
          setSearchLogs(prev => [...prev, logs[i]]);
          setSearchProgress(((i + 1) / logs.length) * 100);
        }

        setIsSearching(false);
        setActiveJourney(data.journey);
        setActiveDisruption(data.disruption);
        setActiveTab('rescue'); // move automatically to rescue page!
        triggerRecoverySearch(data.journey._id);
        fetchJourneys();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Autocomplete Locations Query
  const fetchOriginSuggestions = async (val: string) => {
    setNewOrigin(val);
    if (!val.trim()) {
      setOriginSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/search/locations?q=${val}`);
      if (res.ok) {
        const data = await res.json();
        setOriginSuggestions(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDestSuggestions = async (val: string) => {
    setNewDestination(val);
    if (!val.trim()) {
      setDestSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/search/locations?q=${val}`);
      if (res.ok) {
        const data = await res.json();
        setDestSuggestions(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectOrigin = (loc: any) => {
    setNewOrigin(loc.name);
    setOriginSuggestions([]);
    setShowOriginSuggestions(false);
    
    // Add to recent cache
    const updated = [loc.name, ...recentOrigins.filter(o => o !== loc.name)].slice(0, 5);
    setRecentOrigins(updated);
    localStorage.setItem('ss_recent_origins', JSON.stringify(updated));
  };

  const selectDest = (loc: any) => {
    setNewDestination(loc.name);
    setDestSuggestions([]);
    setShowDestSuggestions(false);

    // Add to recent cache
    const updated = [loc.name, ...recentDests.filter(d => d !== loc.name)].slice(0, 5);
    setRecentDests(updated);
    localStorage.setItem('ss_recent_dests', JSON.stringify(updated));
  };

  const swapLocations = () => {
    const temp = newOrigin;
    setNewOrigin(newDestination);
    setNewDestination(temp);
  };

  // Perform Multimodal search
  const triggerMultimodalSearch = async () => {
    if (!newOrigin || !newDestination || !newDepTime) {
      setSearchError('Please fill in origin, destination, and departure date/time.');
      return;
    }
    setSearchLoading(true);
    setSearchError('');
    setSearchResults([]);
    setCompareIds([]);
    
    try {
      const res = await fetch(`/api/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          origin: newOrigin,
          destination: newDestination,
          date: newDepTime,
          travellers: newPassengers,
          preferences: user?.travelPreferences || {},
          constraints: {
            maxPrice: newBudget,
            allowedModes: selectedModes
          }
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.itineraries || []);
        setSearchMetadataMode(data.mode || 'DEMO / SIMULATED');
        setWizardStep(4); // Advance to search results step
      } else {
        setSearchError(data.error || 'Failed to search journeys.');
      }
    } catch (err) {
      console.error(err);
      setSearchError('Failed to establish contact with the routing server.');
    } finally {
      setSearchLoading(false);
    }
  };

  // Save/Book Multimodal Journey
  const saveSelectedJourneyItinerary = async (itinerary: any) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/search/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newJourneyName || `${newOrigin.split(' ')[0]} ➔ ${newDestination.split(' ')[0]} Multimodal`,
          segments: itinerary.segments,
          price: itinerary.price,
          duration: itinerary.duration,
          score: itinerary.score
        })
      });
      const data = await res.json();
      if (res.ok) {
        // Reset wizard
        setWizardStep(1);
        setSearchResults([]);
        setNewJourneyName('');
        setNewOrigin('');
        setNewDestination('');
        setNewDepTime('');
        
        // Refresh journeys and redirect to home!
        await fetchJourneys();
        setActiveTab('home');
        alert('Journey booked successfully! Monitoring telemetry and flight buffers.');
      } else {
        alert(data.error || 'Failed to save journey itinerary');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure saving journey.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculateTelemetry = async () => {
    if (!activeJourney) return;
    try {
      const res = await fetch(`/api/journeys/${activeJourney._id}/recalculate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setActiveJourney(data);
        setJourneys(prev => prev.map(j => j._id === data._id ? data : j));
      }
    } catch (err) {
      console.error('Failed to trigger telemetry recalculation:', err);
    }
  };

  const loadConversation = async () => {
    if (!activeJourney) return;
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/conversation/${activeJourney._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load conversation history:', err);
    } finally {
      setChatLoading(false);
    }
  };

  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeJourney) return;
    const msgText = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', content: msgText, timestamp: new Date() }]);

    try {
      const res = await fetch(`${API_BASE}/ai/conversation/${activeJourney._id}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: msgText })
      });
      const data = await res.json();
      if (res.ok) {
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Message post failed:', err);
    }
  };

  const clearConversation = async () => {
    if (!activeJourney) return;
    try {
      const res = await fetch(`${API_BASE}/ai/conversation/${activeJourney._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setChatMessages([
          {
            sender: 'assistant',
            content: `Hello! I am your SojournShield recovery assistant. How can I help protect or plan your trip to ${activeJourney.destination}?`,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to clear conversation:', err);
    }
  };

  const renderMessageContent = (content: string) => {
    // Check for action markers like [View Recovery Options]
    const regex = /\[(.*?)\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(content)) !== null) {
      const textBefore = content.substring(lastIndex, match.index);
      if (textBefore) {
        parts.push(<span key={`text-${lastIndex}`}>{textBefore}</span>);
      }

      const actionText = match[1];
      parts.push(
        <button 
          key={`action-${match.index}`}
          className="btn btn-secondary" 
          style={{ 
            margin: '8px 4px', 
            padding: '6px 12px', 
            fontSize: '0.75rem', 
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--mint)',
            cursor: 'pointer',
            borderRadius: 'var(--radius-sm)'
          }}
          onClick={() => {
            const lower = actionText.toLowerCase();
            if (lower.includes('recovery') || lower.includes('rescue')) {
              setActiveTab('rescue');
            } else if (lower.includes('preferences') || lower.includes('profile')) {
              setActiveTab('profile');
            } else if (lower.includes('claim')) {
              setActiveTab('claims');
            }
          }}
        >
          <Sparkles size={12} />
          {actionText}
        </button>
      );
      lastIndex = regex.lastIndex;
    }

    const textAfter = content.substring(lastIndex);
    if (textAfter) {
      parts.push(<span key={`text-${lastIndex}`}>{textAfter}</span>);
    }

    return parts.length > 0 ? parts : content;
  };

  const showToast = (title: string, message: string, severity: 'info' | 'warning' | 'critical' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, title, message, severity }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // Find new unread notifications that were not present in previous state to display a Toast alert
        setNotifications(prev => {
          const prevIds = new Set(prev.map(n => n._id));
          const newNotifs = data.filter((n: any) => !n.read && !prevIds.has(n._id));
          newNotifs.forEach((n: any) => {
            showToast(n.title, n.message, n.severity);
          });
          return data;
        });
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const fetchDocuments = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/documents`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setDocuments(data);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !activeJourney) return;
    try {
      const body: any = {
        journeyId: activeJourney._id,
        type: docType,
        title: docTitle,
        reference: docRef,
        metadata: {}
      };
      if (docMetaKey && docMetaValue) {
        body.metadata = { [docMetaKey]: docMetaValue };
      }
      const res = await fetch(`${API_BASE}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });
      if (res.ok) {
        setDocTitle('');
        setDocRef('');
        setDocMetaKey('');
        setDocMetaValue('');
        fetchDocuments();
        showToast('Document Added', 'Your travel document has been safely stored.', 'info');
      }
    } catch (err) {
      console.error('Failed to add document:', err);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/documents/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchDocuments();
        showToast('Document Deleted', 'Travel document removed successfully.', 'info');
      }
    } catch (err) {
      console.error('Failed to delete document:', err);
    }
  };

  const shareJourney = async () => {
    if (!activeJourney) return;
    setShareLoading(true);
    try {
      const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}/share`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setShareToken(data.shareToken);
        showToast('Itinerary Shared', 'Itinerary sharing enabled successfully.', 'info');
      }
    } catch (err) {
      console.error('Failed to share journey:', err);
    } finally {
      setShareLoading(false);
    }
  };

  const unshareJourney = async () => {
    if (!activeJourney) return;
    setShareLoading(true);
    try {
      const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}/share`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setShareToken(null);
        showToast('Itinerary Unshared', 'Public itinerary access has been disabled.', 'info');
      }
    } catch (err) {
      console.error('Failed to unshare journey:', err);
    } finally {
      setShareLoading(false);
    }
  };

  const fetchSharedJourney = async (tokenString: string) => {
    try {
      const res = await fetch(`${API_BASE}/journeys/shared/${tokenString}`);
      const data = await res.json();
      if (res.ok) {
        setSharedJourneyData(data);
        setActiveTab('shared' as any);
      }
    } catch (err) {
      console.error('Failed to fetch shared journey details:', err);
    }
  };

  const renderContextualWidget = () => {
    if (!activeJourney || !activeJourney.legs || activeJourney.legs.length === 0) return null;

    const now = new Date();
    const nowTime = now.getTime();

    // 1. Before Boarding: Next upcoming segment departure is in < 2 hours
    const boardingLeg = activeJourney.legs.find((leg: any) => {
      const depTime = new Date(leg.departureTime).getTime();
      const diff = depTime - nowTime;
      return diff > 0 && diff <= 2 * 60 * 60 * 1000 && leg.status !== 'cancelled' && leg.status !== 'completed';
    });

    if (boardingLeg) {
      return (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--coral)', background: 'rgba(244, 63, 94, 0.02)', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '2rem' }}>📢</span>
            <div style={{ flexGrow: 1 }}>
              <span className="badge badge-coral" style={{ marginBottom: '8px' }}>BOARDING ACTIVE</span>
              <h3 style={{ fontSize: '1.1rem', margin: '4px 0', color: '#fff' }}>Boarding Now: {boardingLeg.provider}</h3>
              <p style={{ margin: '6px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Please proceed to <strong>{boardingLeg.gate || boardingLeg.platformOrGate || 'Gate TBD'}</strong> for your {boardingLeg.type} leg from <strong>{boardingLeg.origin}</strong> to <strong>{boardingLeg.destination}</strong>.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>ASSIGNED SEAT</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{boardingLeg.seat || 'Seat Info TBD'}</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>DEPARTURE TIME</span>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--coral)' }}>{new Date(boardingLeg.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 2. During Transfer: Current time is between an arrival and a departure within 6 hours
    const completedLeg = [...activeJourney.legs].reverse().find((leg: any) => new Date(leg.arrivalTime).getTime() < nowTime);
    const upcomingLeg = activeJourney.legs.find((leg: any) => new Date(leg.departureTime).getTime() > nowTime);
    if (completedLeg && upcomingLeg && new Date(upcomingLeg.departureTime).getTime() - new Date(completedLeg.arrivalTime).getTime() <= 6 * 60 * 60 * 1000) {
      const layoverMins = Math.round((new Date(upcomingLeg.departureTime).getTime() - nowTime) / (60 * 1000));
      return (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--amber)', background: 'rgba(245, 158, 11, 0.02)', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '2rem' }}>🔄</span>
            <div style={{ flexGrow: 1 }}>
              <span className="badge badge-amber" style={{ marginBottom: '8px' }}>CONNECTION TRANSFER</span>
              <h3 style={{ fontSize: '1.1rem', margin: '4px 0', color: '#fff' }}>Next Step: Connect to {upcomingLeg.provider}</h3>
              <p style={{ margin: '6px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Arrived at {completedLeg.destination}. Next, you need to head to {upcomingLeg.origin} to board your {upcomingLeg.type} leg.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>TRANSFER WINDOW</span>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--amber)' }}>{layoverMins} minutes remaining</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>NEXT GATE/PLATFORM</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{upcomingLeg.gate || upcomingLeg.platformOrGate || 'Platform TBD'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 3. Before Departure: First segment departs in < 24 hours
    const firstLeg = activeJourney.legs[0];
    const timeToDep = new Date(firstLeg.departureTime).getTime() - nowTime;
    if (firstLeg && timeToDep > 0 && timeToDep <= 24 * 60 * 60 * 1000 && firstLeg.status !== 'completed') {
      return (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--blue)', background: 'rgba(59, 130, 246, 0.02)', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '2rem' }}>📋</span>
            <div style={{ flexGrow: 1 }}>
              <span className="badge badge-blue" style={{ marginBottom: '8px' }}>UPCOMING DEPARTURE</span>
              <h3 style={{ fontSize: '1.1rem', margin: '4px 0', color: '#fff' }}>Trip Departure: {firstLeg.provider}</h3>
              <p style={{ margin: '6px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Your travel begins soon. Boarding station/terminal is <strong>{firstLeg.origin}</strong>. Check in opens 2 hours before departure.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>DEPARTURE TIME</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{new Date(firstLeg.departureTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>RESERVATION REFERENCE</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{firstLeg.bookingReference || 'AI-2709-PNR'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 4. Before Hotel check-in: Next segment check-in is < 24 hours
    const hotelLeg = activeJourney.legs.find((leg: any) => {
      const checkInTime = new Date(leg.departureTime).getTime();
      const diff = checkInTime - nowTime;
      return leg.type === 'hotel' && diff > 0 && diff <= 24 * 60 * 60 * 1000;
    });

    if (hotelLeg) {
      return (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--mint)', background: 'rgba(16, 185, 129, 0.02)', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '2rem' }}>🏨</span>
            <div style={{ flexGrow: 1 }}>
              <span className="badge badge-mint" style={{ marginBottom: '8px' }}>HOTEL CHECK-IN</span>
              <h3 style={{ fontSize: '1.1rem', margin: '4px 0', color: '#fff' }}>Accommodation: {hotelLeg.provider}</h3>
              <p style={{ margin: '6px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Check-in is scheduled today at <strong>{hotelLeg.destination || hotelLeg.origin}</strong>. Reservation reference is confirmed.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>CHECK-IN WINDOW</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{new Date(hotelLeg.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} onwards</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>PNR REFERENCE</span>
                  <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{hotelLeg.bookingReference || 'HTL-RES-901'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const markAllNotificationsRead = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProviderHealth = async () => {
    if (!token) return;
    setHealthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/demo/providers/health`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProviderHealth(data);
      }
    } catch (err) {
      console.error('Failed to fetch provider health', err);
    } finally {
      setHealthLoading(false);
    }
  };

  // Periodic active journey status and notifications refresh checker
  useEffect(() => {
    if (!token || !activeJourney) return;
    
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          if (
            data.journeyScore !== activeJourney.journeyScore || 
            data.journeyHealth !== activeJourney.journeyHealth ||
            JSON.stringify(data.legs) !== JSON.stringify(activeJourney.legs)
          ) {
            setActiveJourney(data);
            setJourneys(prev => prev.map(j => j._id === data._id ? data : j));
          }
        }
        fetchNotifications();
      } catch (err) {
        console.warn('Telemetry polling error:', err);
      }
    }, 10000); // 10 seconds check interval

    return () => clearInterval(interval);
  }, [token, activeJourney?._id]);

  useEffect(() => {
    if (activeTab === 'assistant' && activeJourney) {
      loadConversation();
    }
  }, [activeTab, activeJourney]);

  useEffect(() => {
    if (activeTab === 'status') {
      fetchProviderHealth();
    }
  }, [activeTab]);


  useEffect(() => {
    if (token) {
      fetchJourneys();
      fetchNotifications();
    }
  }, [token]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sToken = params.get('share');
    if (sToken) {
      fetchSharedJourney(sToken);
    }
  }, []);

  useEffect(() => {
    if (activeJourney) {
      fetchActiveDisruptions(activeJourney._id);
      evaluateRisk(activeJourney);
      fetchSmartChecklist(activeJourney);
      fetchDocuments();
      if (activeJourney.shareToken) {
        setShareToken(activeJourney.shareToken);
      } else {
        setShareToken(null);
      }
    }
  }, [activeJourney]);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) {
          handleLogout();
        } else if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          localStorage.setItem('ss_user', JSON.stringify(userData));
        }
      } catch (err) {
        console.error('Session verification failed:', err);
      }
    };
    verifySession();
  }, [token]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.profile?.phone || '');
      setProfileBio(user.profile?.bio || '');
    }
  }, [user]);



  // Auth Operations
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isRegistering ? '/auth/signup' : '/auth/login';
    const payload = isRegistering 
      ? { name: authName, email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    setToken(null);
    setUser(null);
    setJourneys([]);
    setActiveJourney(null);
    setActiveDisruption(null);
    setAlternatives(null as any);
  };

  // Fetch Journeys
  const fetchJourneys = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/journeys`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setJourneys(data);
        if (data.length > 0 && !activeJourney) {
          setActiveJourney(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveDisruptions = async (journeyId: string) => {
    try {
      const res = await fetch(`${API_BASE}/journeys/${journeyId}/disruption`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setActiveDisruption(data.disruption);
        setAlternatives(data.alternatives);
        setSearchMetadataMode(data.mode || 'DEMO / SIMULATED');
      } else {
        setActiveDisruption(null);
        setAlternatives([]);
      }
    } catch (err) {
      setActiveDisruption(null);
      setAlternatives([]);
    }
  };

  const triggerRecoverySearch = async (forceJourneyId?: string) => {
    const jId = forceJourneyId || activeJourney?._id;
    if (!jId) return;
    setIsLocalSearching(true);
    setLocalSearchStep(0);
    
    // Step 1: Understanding disruption
    setLocalSearchStep(1);
    await new Promise(r => setTimeout(r, 600));

    // Step 2: Checking connections
    setLocalSearchStep(2);
    await new Promise(r => setTimeout(r, 750));

    // Step 3: Searching alternatives (Actual fetch)
    setLocalSearchStep(3);
    try {
      const res = await fetch(`${API_BASE}/journeys/${jId}/disruption`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setActiveDisruption(data.disruption);
        setAlternatives(data.alternatives);
        setSearchMetadataMode(data.mode || 'DEMO / SIMULATED');
      } else {
        setActiveDisruption(null);
        setAlternatives([]);
      }
    } catch (err) {
      console.error(err);
      setActiveDisruption(null);
      setAlternatives([]);
    }
    await new Promise(r => setTimeout(r, 900));

    // Step 4: Comparing journeys
    setLocalSearchStep(4);
    await new Promise(r => setTimeout(r, 700));

    // Step 5: Finding best recovery
    setLocalSearchStep(5);
    await new Promise(r => setTimeout(r, 500));

    setIsLocalSearching(false);
  };

  useEffect(() => {
    if (activeTab === 'rescue' && activeJourney && activeDisruption && !isLocalSearching && alternatives.length === 0) {
      triggerRecoverySearch();
    }
  }, [activeTab, activeJourney, activeDisruption]);



  // AI Risk Assessment
  const evaluateRisk = async (journey: any) => {
    if (!journey) return;
    try {
      const res = await fetch(`${API_BASE}/ai/evaluate-risk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          journeyName: journey.name,
          legs: journey.legs
        })
      });
      if (res.ok) {
        // Telemetry risk assessment completed
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Claim Generation
  const generateClaim = async () => {
    if (!activeJourney || (activeJourney.legs?.length ?? 0) === 0) return;
    setClaimLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/generate-claim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          journeyName: activeJourney.name,
          disruptedLeg: activeJourney.legs[0],
          claimType
        })
      });
      const data = await res.json();
      if (res.ok) {
        setClaimLetter(data.claimLetter);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setClaimLoading(false);
    }
  };

  // Trigger Disruption Simulator
  const simulateDisruption = async () => {
    if (!activeJourney || (activeJourney.legs?.length ?? 0) === 0) return;
    const leg = activeJourney.legs[0];

    try {
      const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}/disrupt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          legId: leg._id,
          type: 'cancellation',
          description: `Flight ${leg.id} operated by ${leg.carrier} has been cancelled due to heavy air-traffic control locks and inbound weather safety warnings.`
        })
      });
      const data = await res.json();
      if (res.ok) {
        // Trigger live search loading logging
        setIsSearching(true);
        setSearchProgress(0);
        setSearchLogs([]);
        
        const logs = [
          `Searching replacement connections DEL ➔ CCU...`,
          `Querying multi-modal APIs (Google Flights, Indian Railways)...`,
          `Filtering search buffers within ₹${activeJourney.budgetLimit} budget...`,
          `Validating traveler deadline constraints...`,
          `Scoring 26 transit paths using Google Gemini...`,
          `Recommended recovery pathways secured.`
        ];

        for (let i = 0; i < logs.length; i++) {
          await new Promise(r => setTimeout(r, 600));
          setSearchLogs(prev => [...prev, logs[i]]);
          setSearchProgress(((i + 1) / logs.length) * 100);
        }

        setIsSearching(false);
        setActiveJourney(data.journey);
        setActiveDisruption(data.disruption);
        setActiveTab('rescue'); // move automatically to rescue page!
        triggerRecoverySearch(data.journey._id);
        fetchJourneys();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Accept alternative pathway
  const acceptAlternative = async (alternativeId: string) => {
    if (!activeJourney) return;
    try {
      const res = await fetch(`${API_BASE}/journeys/${activeJourney._id}/rebook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ alternativeId })
      });
      const data = await res.json();
      if (res.ok) {
        setActiveJourney(data.journey);
        setActiveDisruption(null);
        setAlternatives([]);
        setActiveTab('travel'); // Switch back to itinerary view
        fetchJourneys();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load demo scenarios from backend
  const loadDemoScenarios = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/demo/load`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // Fetch fresh journeys list
        const fetchRes = await fetch(`${API_BASE}/journeys`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const freshJourneys = await fetchRes.json();
        if (fetchRes.ok) {
          setJourneys(freshJourneys);
          // Set "Corporate Summit - Kolkata" or the first journey as active
          const kolkataJourney = freshJourneys.find((j: any) => j.name && j.name.includes('Kolkata'));
          if (kolkataJourney) {
            setActiveJourney(kolkataJourney);
          } else if (freshJourneys.length > 0) {
            setActiveJourney(freshJourneys[0]);
          }
          setActiveTab('prepare'); // Move to prepare page to see the loaded demo data!
        }
      } else {
        alert(data.error || 'Failed to seed demo scenarios');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to backend demo endpoint');
    } finally {
      setLoading(false);
    }
  };

  // Run the interactive landing page demo simulation
  const runTeaserSimulation = async () => {
    if (teaserStatus !== 'scheduled') {
      setTeaserStatus('scheduled');
      setTeaserRisk(0);
      await new Promise(r => setTimeout(r, 600));
    }
    
    setTeaserStatus('cancelled');
    await new Promise(r => setTimeout(r, 1000));
    
    setTeaserStatus('evaluating');
    for (let i = 0; i <= 84; i += 4) {
      await new Promise(r => setTimeout(r, 40));
      setTeaserRisk(i);
    }
    await new Promise(r => setTimeout(r, 800));
    
    setTeaserStatus('resolved');
  };

  // Auth Screen Layout
  if (!token) {


    if (viewLanding) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)', position: 'relative', overflow: 'hidden' }}>
          {/* Ambient glowing blobs in background */}
          <div className="ambient-light-1" />
          <div className="ambient-light-2" />

          {/* Navigation Bar */}
          <header className="landing-nav" style={{ position: 'relative', zIndex: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setViewLanding(true)}>
              <Shield size={28} color="var(--mint)" />
              <span style={{ fontSize: '1.4rem', fontWeight: 800 }} className="gradient-text">SojournShield</span>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <button className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '8px 16px' }} onClick={() => { setViewLanding(false); setIsRegistering(false); }}>
                Sign In
              </button>
              <button className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '8px 16px' }} onClick={() => { setViewLanding(false); setIsRegistering(true); }}>
                Get Covered
              </button>
            </div>
          </header>

          {/* Hero Section */}
          <section className="landing-hero" style={{ position: 'relative', zIndex: 10 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.08)', padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(16, 185, 129, 0.15)', fontSize: '0.8rem', color: 'var(--mint)', fontWeight: 600, letterSpacing: '0.05em' }}>
              <Sparkles size={14} />
              <span>AUTONOMOUS TRAVEL PROTECTION</span>
            </div>
            
            <h1 className="landing-title">
              Protect your transit lifelines <br />
              <span className="gradient-text">before disruptions hit.</span>
            </h1>
            
            <p className="landing-subtitle">
              SojournShield continuously monitors flight telemetries, weather grids, and connection buffers, instantly re-booking alternatives and drafting claims when delays arise.
            </p>

            <div className="landing-cta-group">
              <button className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem', borderRadius: 'var(--radius-sm)' }} onClick={() => { setViewLanding(false); setIsRegistering(true); }}>
                Initialize Proactive Cover
              </button>
              <button className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem', borderRadius: 'var(--radius-sm)' }} onClick={() => {
                const el = document.getElementById('features');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}>
                Explore Core Features
              </button>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="landing-section" style={{ borderTop: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
            <h2 className="landing-section-title">
              The Three Critical Journey Questions
            </h2>
            <div className="landing-grid">
              <div className="glow-card">
                <div className="feature-icon-wrapper">
                  <Clock size={24} />
                </div>
                <h3 className="feature-title">1. WHAT HAPPENED?</h3>
                <p className="feature-description">
                  Continuous monitoring of live feeds, gates, runways, and coordinates. Get real-time status tickers of flight changes and disruptions instantly.
                </p>
              </div>

              <div className="glow-card blue">
                <div className="feature-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--blue)' }}>
                  <Sparkles size={24} />
                </div>
                <h3 className="feature-title">2. WHY DOES IT MATTER?</h3>
                <p className="feature-description">
                  AI-driven risk engines automatically calculate connection vulnerabilities. Assess impact scores based on weather locks and taxiway constructions.
                </p>
              </div>

              <div className="glow-card coral">
                <div className="feature-icon-wrapper" style={{ background: 'rgba(244, 63, 94, 0.1)', color: 'var(--coral)' }}>
                  <Shield size={24} />
                </div>
                <h3 className="feature-title">3. WHAT SHOULD I DO?</h3>
                <p className="feature-description">
                  Deterministic re-routing matches alternative flights and transport modes within budget constraints. Auto-generate claim compensation documents in seconds.
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Simulation Teaser */}
          <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
            <h2 className="landing-section-title">Ready-to-Run Demo Simulations</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', alignItems: 'center' }}>
              {/* Left explanation */}
              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>Explore the Autonomous Flight Recovery Flow</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  SojournShield doesn't just display static alerts. It runs a full state machine that anticipates connection failures and automatically plans alternatives.
                </p>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Click the simulation button in the preview pane to see how our AI copilot scores risks and coordinates rebooking pathways.
                </p>
                <button className="btn btn-secondary" onClick={runTeaserSimulation} style={{ display: 'flex', gap: '8px', width: 'fit-content', border: '1px solid var(--mint)', color: 'var(--mint)', background: 'rgba(16, 185, 129, 0.05)' }}>
                  <RotateCw size={16} />
                  <span>Run Live Preview Simulation</span>
                </button>
              </div>

              {/* Right Mock Device */}
              <div className="teaser-device">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SOJOURNSHIELD ENGINE MONITOR</span>
                  {teaserStatus === 'scheduled' && <span className="badge badge-mint">SCHEDULED</span>}
                  {teaserStatus === 'cancelled' && <span className="badge badge-coral pulse-element">CANCELLED</span>}
                  {teaserStatus === 'evaluating' && <span className="badge badge-amber"><span className="spinner" style={{ width: '10px', height: '10px', display: 'inline-block', marginRight: '6px', borderTopColor: 'var(--amber)' }} />EVALUATING</span>}
                  {teaserStatus === 'resolved' && <span className="badge badge-mint">REBOOKED</span>}
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '1.2rem', color: '#fff' }}>Air India AI-2709</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>New Delhi (DEL) ➔ Kolkata (CCU)</p>
                    </div>
                    <Plane size={24} color={teaserStatus === 'cancelled' ? 'var(--coral)' : 'var(--mint)'} />
                  </div>
                </div>

                {/* Risk score details */}
                {(teaserStatus === 'evaluating' || teaserStatus === 'resolved') && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '16px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>AI Risk Evaluation:</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--coral)' }}>{teaserRisk}/100</span>
                    </div>
                    <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ background: 'var(--coral)', height: '100%', width: `${(teaserRisk/100)*100}%`, transition: 'width 0.1s ease' }} />
                    </div>
                    {teaserStatus === 'resolved' && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '8px' }}>
                        ⚠️ Connection window broken. Inbound weather delays confirmed.
                      </p>
                    )}
                  </div>
                )}

                {/* Alternative and rebooking recommendation details */}
                {teaserStatus === 'resolved' && (
                  <div style={{ border: '1px solid rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.04)', borderRadius: 'var(--radius-sm)', padding: '16px', marginBottom: '20px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--mint)', fontWeight: 700, letterSpacing: '0.05em' }}>AUTONOMOUS RE-ROUTING COMPLETED</span>
                    <h5 style={{ fontSize: '0.95rem', color: '#fff', marginTop: '4px' }}>IndiGo 6E-2032</h5>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '2px' }}>Departs 14:15 | Rescue Score: 94/100</p>
                    <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', marginTop: '8px', paddingTop: '8px', fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      📝 Draft claim letter generated successfully.
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary" onClick={runTeaserSimulation} style={{ flexGrow: 1, fontSize: '0.85rem' }}>
                    {teaserStatus === 'scheduled' ? 'Simulate Flight Cancellation' : 'Restart Simulation'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
            <h2 className="landing-section-title">Trusted by Frequent Flyers</h2>
            <div className="landing-grid">
              <div className="glow-card blue" style={{ padding: '24px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic', lineHeight: 1.5, marginBottom: '16px' }}>
                  "SojournShield saved my connecting flight to Singapore when my inbound flight was delayed. The system detected the issue, scored the risk, and rebooked me before I even landed."
                </p>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Marcus Vance</h5>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Enterprise Architect</span>
              </div>
              <div className="glow-card coral" style={{ padding: '24px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic', lineHeight: 1.5, marginBottom: '16px' }}>
                  "The offline demo capabilities are outstanding. We were able to demonstrate our complete travel recovery workflow to stakeholders at our corporate summit without any network dependencies."
                </p>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Sarah Jenkins</h5>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>VP of Global Travel Operations</span>
              </div>
            </div>
          </section>

          {/* FAQ Accordion Section */}
          <section className="landing-section" style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
            <h2 className="landing-section-title">Frequently Asked Questions</h2>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
              {[
                {
                  q: "What is SojournShield Travel Protection?",
                  a: "SojournShield is a proactive travel safety platform. Unlike traditional insurance that pays claims weeks later, SojournShield continuously monitors flights and transits to anticipate connection failures, rebook alternative journeys, and generate refund claims automatically in real time."
                },
                {
                  q: "How does the AI connection risk scoring work?",
                  a: "Our AI risk models evaluate multiple coordinates: inbound airport delays, adverse weather holds, taxiway construction disruptions, and historical airline latency patterns. We translate these metrics into a vulnerability score (0-100) to help you decide whether to hold or re-route your journey."
                },
                {
                  q: "Can I run SojournShield completely offline for demo presentation?",
                  a: "Yes! The application includes simulated transit feeds and an in-memory replica set database fallback. In demo mode, you can trigger cancellation events locally and test the entire platform flow without setting up any live API keys or external Mongo servers."
                },
                {
                  q: "What regulations does the AI Claims generator support?",
                  a: "SojournShield supports standard aviation regulatory protections including Europe's EU261 regulations, India's DGCA passenger charter, and custom corporate travel insurance guidelines. The assistant parses the delay logs and generates a fully formatted claim letter ready for submission."
                }
              ].map((faq, idx) => (
                <div key={idx} className={`faq-item ${activeFaq === idx ? 'active' : ''}`} onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}>
                  <div className="faq-question">
                    <span>{faq.q}</span>
                    <Plus size={16} style={{ transform: activeFaq === idx ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s ease' }} />
                  </div>
                  <div className="faq-answer">
                    <p>{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA Footer Section */}
          <section className="landing-hero" style={{ padding: '100px 24px', position: 'relative', zIndex: 10 }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 900 }}>Secure your next journey.</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '500px' }}>
              Join business travelers and adventurers who use SojournShield to keep connection timelines intact.
            </p>
            <button className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem', marginTop: '16px' }} onClick={() => { setViewLanding(false); setIsRegistering(true); }}>
              Start Free In-Memory Trial
            </button>
          </section>

          {/* Footer */}
          <footer style={{ borderTop: '1px solid var(--border-color)', background: 'rgba(7, 9, 19, 0.9)', padding: '24px', textAlign: 'center', marginTop: 'auto', position: 'relative', zIndex: 10 }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              SojournShield Travel Protection Technologies Inc. | Proactive Recovery Node Active
            </p>
          </footer>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
        <div className="glass-panel" style={{ maxWidth: '450px', width: '100%', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', justifyContent: 'center', cursor: 'pointer' }} onClick={() => setViewLanding(true)}>
            <Shield size={32} color="var(--mint)" />
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }} className="gradient-text">SojournShield</h1>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px', fontSize: '0.95rem' }}>
            Enter your credentials to manage, monitor, and recover your journeys proactively.
          </p>

          {authError && (
            <div style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid var(--coral)', color: 'var(--coral)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuth}>
            {isRegistering && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} required placeholder="Alex Mercer" />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} required placeholder="alex@sojourn.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} required placeholder="••••••••" />
            </div>
            
            <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: '10px', padding: '12px' }}>
              {isRegistering ? 'Initialize Account' : 'Authenticate Credentials'}
            </button>
          </form>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              {isRegistering ? 'Already registered?' : 'Need proactive journey cover?'}
            </span>{' '}
            <button 
              style={{ background: 'none', border: 'none', color: 'var(--mint)', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {isRegistering ? 'Sign In Instead' : 'Register Account'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Onboarding wizard render if user exists but has not onboarded yet
  const handleOnboardingSubmit = async () => {
    setOnboardingLoading(true);
    const payload = {
      travelPreferences: {
        travellerType: onboardType,
        budgetPreference: onboardBudget,
        speedPreference: onboardPriority,
        transferPreference: onboardTransfer,
        transportPreferences: onboardTransports,
        sustainabilityPreference: onboardPriority === 'eco_friendly' ? 'eco_friendly' : 'neutral'
      },
      notificationPreferences: onboardNotifications,
      accessibilityPreferences: onboardAccessibility
    };

    try {
      const res = await fetch(`${API_BASE}/users/onboard`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem('ss_user', JSON.stringify(data.user));
        setActiveTab('home');
      } else {
        alert(data.error || 'Failed to submit onboarding profile');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure connecting to onboarding endpoint.');
    } finally {
      setOnboardingLoading(false);
    }
  };

  if (token && user && !user.onboarded) {
    return (
      <div className="onboarding-container">
        <div className="onboarding-box">
          <div className="progress-track">
            <div className="progress-bar-fill" style={{ width: `${(onboardStep / 9) * 100}%` }}></div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>SOJOURNSHIELD ONBOARDING</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--mint)', fontWeight: 800 }}>Step {onboardStep} of 9</span>
          </div>

          {onboardStep === 1 && (
            <div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '16px', color: '#fff' }} className="gradient-text">Welcome to SojournShield</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                Your autonomous travel protection nodes are initialized. Let's calibrate your travel profile to help our AI risk assessment engines customize rebooking priorities.
              </p>
              <div style={{ background: 'rgba(59, 130, 246, 0.04)', border: '1px solid rgba(59, 130, 246, 0.12)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '30px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Shield size={24} color="var(--blue)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>You can skip optional questions and modify any preferences later in your Profile panel.</span>
              </div>
              <button className="btn btn-primary" onClick={() => setOnboardStep(2)} style={{ width: '100%', padding: '12px' }}>
                Begin Calibrations
              </button>
            </div>
          )}

          {onboardStep === 2 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>What type of traveler are you?</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select your primary travel profile archetype.</p>
              
              <div className="select-card-grid">
                {[
                  { id: 'solo', label: 'Solo', icon: '👤' },
                  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
                  { id: 'student', label: 'Student', icon: '🎓' },
                  { id: 'business', label: 'Business', icon: '💼' },
                  { id: 'budget', label: 'Budget', icon: '🪙' },
                  { id: 'comfort', label: 'Comfort', icon: '🛌' },
                  { id: 'frequent', label: 'Frequent Flyer', icon: '✈️' }
                ].map(item => (
                  <div 
                    key={item.id} 
                    className={`select-card ${onboardType === item.id ? 'selected' : ''}`}
                    onClick={() => setOnboardType(item.id)}
                  >
                    <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{item.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(1)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(3)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 3 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Select your travel priority</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>This directly influences alternative routing and rebooking scoring.</p>
              
              <div className="select-card-grid">
                {[
                  { id: 'cheapest', label: 'Cheapest', icon: '💰' },
                  { id: 'fastest', label: 'Fastest', icon: '⚡' },
                  { id: 'reliable', label: 'Most Reliable', icon: '🛡️' },
                  { id: 'comfortable', label: 'Most Comfortable', icon: '🛋️' },
                  { id: 'fewest_transfers', label: 'Direct Only', icon: '✈️' },
                  { id: 'eco_friendly', label: 'Eco-Friendly', icon: '🌱' },
                  { id: 'balanced', label: 'Balanced', icon: '⚖️' }
                ].map(item => (
                  <div 
                    key={item.id} 
                    className={`select-card ${onboardPriority === item.id ? 'selected' : ''}`}
                    onClick={() => setOnboardPriority(item.id)}
                  >
                    <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{item.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(2)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(4)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 4 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Budget Preference</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select your default budget range preference.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                {[
                  { id: 'budget', title: 'Economical (Budget)', desc: 'Prioritize low fares. Standard economy and regional options.' },
                  { id: 'mid', title: 'Standard (Mid-range)', desc: 'Balanced cost and comfort buffers.' },
                  { id: 'luxury', title: 'Luxury (Premium)', desc: 'Business class seats, top-rated lounges, fast-track recovery.' }
                ].map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => setOnboardBudget(item.id)}
                    style={{
                      background: onboardBudget === item.id ? 'rgba(16, 185, 129, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${onboardBudget === item.id ? 'var(--mint)' : 'var(--border-color)'}`,
                      borderRadius: 'var(--radius-md)', padding: '16px 20px', cursor: 'pointer', transition: 'all var(--transition-fast)'
                    }}
                  >
                    <h3 style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 700 }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '4px' }}>{item.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(3)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(5)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 5 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Transit Preferences</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select your preferred transport modes for connection recovery.</p>
              
              <div className="select-card-grid">
                {[
                  { id: 'flight', label: 'Flight', icon: '✈️' },
                  { id: 'train', label: 'Train', icon: '🚂' },
                  { id: 'bus', label: 'Bus', icon: '🚌' },
                  { id: 'metro', label: 'Metro', icon: '🚇' },
                  { id: 'taxi', label: 'Taxi', icon: '🚕' },
                  { id: 'walking', label: 'Walking', icon: '🚶' }
                ].map(item => {
                  const isSel = onboardTransports.includes(item.id);
                  return (
                    <div 
                      key={item.id} 
                      className={`select-card ${isSel ? 'selected' : ''}`}
                      onClick={() => {
                        if (isSel) {
                          setOnboardTransports(prev => prev.filter(t => t !== item.id));
                        } else {
                          setOnboardTransports(prev => [...prev, item.id]);
                        }
                      }}
                    >
                      <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{item.label}</span>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(4)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(6)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 6 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Connection & Transfer Tolerance</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>How do you prefer to handle layovers and transfers?</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                {[
                  { id: 'direct', title: 'Direct Only', desc: 'Avoid layovers entirely. Never suggest multi-leg recovery.' },
                  { id: 'flexible', title: 'Standard Connection Layovers', desc: 'Standard transfer windows (60–120 minutes) allowed.' },
                  { id: 'slow_ok', title: 'Extended Layovers Fine', desc: 'Willing to accept overnight stays or longer breaks if cost is lower.' }
                ].map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => setOnboardTransfer(item.id)}
                    style={{
                      background: onboardTransfer === item.id ? 'rgba(16, 185, 129, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${onboardTransfer === item.id ? 'var(--mint)' : 'var(--border-color)'}`,
                      borderRadius: 'var(--radius-md)', padding: '16px 20px', cursor: 'pointer', transition: 'all var(--transition-fast)'
                    }}
                  >
                    <h3 style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 700 }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '4px' }}>{item.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(5)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(7)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 7 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Notification Preferences</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Enable alerts for flight delay warnings and recovery plans.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                {[
                  { key: 'email', label: 'Email Notifications', desc: 'Disruption alerts and copy of PNR rebooking ticket vouchers.' },
                  { key: 'push', label: 'App Push Alerts', desc: 'Immediate live alerts about gate changes and runway locks.' },
                  { key: 'sms', label: 'SMS / Text Warnings', desc: 'Crucial offline notification warnings when data is unlinked.' }
                ].map(item => (
                  <div 
                    key={item.key} 
                    onClick={() => setOnboardNotifications(prev => ({ ...prev, [item.key]: !((prev as any)[item.key]) }))}
                    style={{
                      display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px 20px', cursor: 'pointer'
                    }}
                  >
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '4px', border: `1px solid ${(onboardNotifications as any)[item.key] ? 'var(--mint)' : 'var(--text-muted)'}`,
                      background: (onboardNotifications as any)[item.key] ? 'rgba(16, 185, 129, 0.1)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {(onboardNotifications as any)[item.key] && <Check size={14} color="var(--mint)" />}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>{item.label}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(6)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(8)} style={{ flex: 2 }}>Next Step</button>
              </div>
            </div>
          )}

          {onboardStep === 8 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Accessibility Preferences (Optional)</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure assistance requirements (can skip).</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                {[
                  { id: 'wheelchair', label: 'Wheelchair access', desc: 'Ensure recovery transits support mobility ramps and priority boarding.' },
                  { id: 'visual', label: 'Visual assist', desc: 'Enhanced screen-reader compatibility & terminal audio guides.' },
                  { id: 'auditory', label: 'Auditory assist', desc: 'Visual gate ticker logs and SMS status alerts.' }
                ].map(item => {
                  const isSel = onboardAccessibility.includes(item.id);
                  return (
                    <div 
                      key={item.id} 
                      onClick={() => {
                        if (isSel) {
                          setOnboardAccessibility(prev => prev.filter(a => a !== item.id));
                        } else {
                          setOnboardAccessibility(prev => [...prev, item.id]);
                        }
                      }}
                      style={{
                        display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(255,255,255,0.01)',
                        border: `1px solid ${isSel ? 'var(--mint)' : 'var(--border-color)'}`, borderRadius: 'var(--radius-md)', padding: '16px 20px', cursor: 'pointer'
                      }}
                    >
                      <div style={{
                        width: '20px', height: '20px', borderRadius: '4px', border: `1px solid ${isSel ? 'var(--mint)' : 'var(--text-muted)'}`,
                        background: isSel ? 'rgba(16, 185, 129, 0.1)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {isSel && <Check size={14} color="var(--mint)" />}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>{item.label}</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(7)} style={{ flex: 1 }}>Back</button>
                <button className="btn btn-primary" onClick={() => setOnboardStep(9)} style={{ flex: 2 }}>Skip / Next</button>
              </div>
            </div>
          )}

          {onboardStep === 9 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#fff' }}>Review & Confirm</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Calibrations ready. Review profile before deployment.</p>
              
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Traveler Archetype:</span>
                  <span style={{ fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{onboardType}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Travel Priority:</span>
                  <span style={{ fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{onboardPriority}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Budget Tier:</span>
                  <span style={{ fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{onboardBudget}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Preferred Transports:</span>
                  <span style={{ fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{onboardTransports.join(', ')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Connection Tolerance:</span>
                  <span style={{ fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{onboardTransfer}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Active Alerts:</span>
                  <span style={{ fontWeight: 700, color: '#fff' }}>
                    {Object.keys(onboardNotifications).filter(k => (onboardNotifications as any)[k]).join(', ')}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                <button className="btn btn-secondary" onClick={() => setOnboardStep(8)} style={{ flex: 1 }}>Back</button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleOnboardingSubmit} 
                  disabled={onboardingLoading} 
                  style={{ flex: 2, padding: '12px' }}
                >
                  {onboardingLoading ? 'Configuring Nodes...' : 'Initialize Protection Companion'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderRoutingMap = () => {
    if (!activeJourney || !activeJourney.legs || activeJourney.legs.length === 0) return null;
    
    const getCode = (locStr: string) => {
      if (!locStr) return 'DEL';
      const clean = locStr.replace(/[()]/g, '').trim();
      const parts = clean.split(/\s+/);
      for (const p of parts) {
        if (p.length === 3 && p === p.toUpperCase()) return p;
      }
      return parts[0].toUpperCase().substring(0, 3);
    };

    const nodeCoordinates: { [key: string]: { x: number, y: number, name: string } } = {
      'DEL': { x: 120, y: 70, name: 'New Delhi (DEL)' },
      'CCU': { x: 480, y: 110, name: 'Kolkata (CCU)' },
      'CSMT': { x: 100, y: 180, name: 'Mumbai (CSMT)' },
      'PUNE': { x: 180, y: 190, name: 'Pune (PUNE)' },
      'GOA': { x: 160, y: 220, name: 'Goa (GOI)' },
      'BOM': { x: 100, y: 180, name: 'Mumbai (BOM)' },
      'BLR': { x: 280, y: 200, name: 'Bengaluru (BLR)' },
      'MAA': { x: 320, y: 210, name: 'Chennai (MAA)' }
    };

    const getCoords = (code: string, isDest = false) => {
      if (nodeCoordinates[code]) return nodeCoordinates[code];
      return isDest ? { x: 450, y: 150, name: code } : { x: 150, y: 100, name: code };
    };

    const origLeg = activeJourney.legs[0];
    const origFromCode = getCode(origLeg.origin);
    const origToCode = getCode(origLeg.destination);
    
    const origFrom = getCoords(origFromCode, false);
    const origTo = getCoords(origToCode, true);

    return (
      <div className="glass-panel" style={{ marginBottom: '24px', background: 'rgba(10, 13, 29, 0.6)' }}>
        <h3 style={{ fontSize: '1.05rem', color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={18} color="var(--mint)" />
          <span>Interactive Route Recovery Visualizer</span>
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '16px' }}>
          Hover over nodes to inspect hubs. Click dotted transit paths to trigger rebooking options.
        </p>

        <div style={{ position: 'relative', width: '100%', height: '240px' }}>
          <svg width="100%" height="100%" viewBox="0 0 600 240" style={{ background: '#05070e', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <defs>
              <filter id="glow-mint" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glow-coral" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Render Disrupted Original Path */}
            <line 
              x1={origFrom.x} y1={origFrom.y} 
              x2={origTo.x} y2={origTo.y} 
              stroke="var(--coral)" 
              strokeWidth="3" 
              strokeDasharray="6,4"
              className="svg-route-line"
              style={{ filter: 'drop-shadow(0 0 3px var(--coral))' }}
            />

            {/* Disrupted Warning overlay */}
            <circle cx={(origFrom.x + origTo.x)/2} cy={(origFrom.y + origTo.y)/2} r="14" fill="var(--bg-dark)" stroke="var(--coral)" strokeWidth="2" />
            <text x={(origFrom.x + origTo.x)/2} y={(origFrom.y + origTo.y)/2 + 4} fill="var(--coral)" fontSize="10" textAnchor="middle" fontWeight="bold">⚠️</text>

            {/* Render Alternative Recovery Paths */}
            {alternatives.map((alt, idx) => {
              const altLeg = alt.legs[0];
              const altFromCode = getCode(altLeg.origin);
              const altToCode = getCode(altLeg.destination);
              const altFrom = getCoords(altFromCode, false);
              const altTo = getCoords(altToCode, true);
              const isRec = alt.status === 'recommended';

              const midX = (altFrom.x + altTo.x) / 2;
              const midY = (altFrom.y + altTo.y) / 2 + (idx + 1) * 25;
              const pathD = `M ${altFrom.x} ${altFrom.y} Q ${midX} ${midY} ${altTo.x} ${altTo.y}`;

              return (
                <g key={alt._id} style={{ cursor: 'pointer' }} onClick={() => acceptAlternative(alt._id)}>
                  <path 
                    d={pathD}
                    fill="none" 
                    stroke={isRec ? 'var(--mint)' : 'var(--blue)'} 
                    strokeWidth={isRec ? '2.5' : '2'} 
                    strokeDasharray="4,4"
                    className="svg-route-line"
                    style={{ filter: isRec ? 'drop-shadow(0 0 3px var(--mint-glow))' : 'none' }}
                  />
                  <rect 
                    x={midX - 35} y={midY - 10} 
                    width="70" height="20" 
                    rx="4" 
                    fill="var(--bg-dark)" 
                    stroke={isRec ? 'var(--mint)' : 'var(--blue)'} 
                    strokeWidth="1" 
                  />
                  <text 
                    x={midX} y={midY + 4} 
                    fill="#fff" 
                    fontSize="9" 
                    textAnchor="middle" 
                    fontWeight="bold"
                  >
                    ₹{alt.price.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Render Hub Nodes */}
            {[origFrom, origTo, ...alternatives.flatMap(alt => {
              const altLeg = alt.legs[0];
              return [
                getCoords(getCode(altLeg.origin), false),
                getCoords(getCode(altLeg.destination), true)
              ];
            })].filter((val, index, self) => 
              self.findIndex(t => t.name === val.name) === index
            ).map((node, nIdx) => {
              const isDisruptedNode = node.name.includes(origFromCode) || node.name.includes(origToCode);
              return (
                <g key={nIdx} className="map-node">
                  <circle 
                    cx={node.x} cy={node.y} 
                    r="8" 
                    fill="var(--bg-dark)" 
                    stroke={isDisruptedNode ? 'var(--coral)' : 'var(--mint)'} 
                    strokeWidth="3"
                    style={{ filter: isDisruptedNode ? 'drop-shadow(0 0 6px var(--coral-glow))' : 'drop-shadow(0 0 6px var(--mint-glow))' }}
                  />
                  <circle 
                    cx={node.x} cy={node.y} 
                    r="3" 
                    fill={isDisruptedNode ? 'var(--coral)' : 'var(--mint)'} 
                  />
                  <text 
                    x={node.x} y={node.y - 14} 
                    fill="#fff" 
                    fontSize="10" 
                    textAnchor="middle" 
                    fontWeight="800"
                    style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
                  >
                    {node.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Premium Header */}
      <header style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(7, 9, 19, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="responsive-header-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield size={28} color="var(--mint)" />
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, lineHeight: 1 }} className="gradient-text">SojournShield</h1>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Lifecycle Control Hub</span>
            </div>
          </div>

          {/* Active Trip Fast Info */}
          {activeJourney && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.03)', padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Monitored Trip:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{activeJourney.name}</span>
              <span className={`badge ${activeJourney.status === 'disrupted' ? 'badge-coral' : 'badge-mint'}`} style={{ fontSize: '0.65rem' }}>
                {activeJourney.status}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              className="btn btn-secondary" 
              onClick={loadDemoScenarios} 
              style={{ 
                padding: '6px 12px', 
                fontSize: '0.8rem', 
                display: 'flex', 
                gap: '6px', 
                alignItems: 'center',
                borderColor: 'var(--mint)', 
                color: 'var(--mint)',
                background: 'rgba(16, 185, 129, 0.05)'
              }}
            >
              <Sparkles size={14} />
              <span>Load Demo</span>
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => setIsSandboxOpen(true)} 
              style={{ 
                padding: '6px 12px', 
                fontSize: '0.8rem', 
                display: 'flex', 
                gap: '6px', 
                alignItems: 'center',
                borderColor: 'var(--amber)', 
                color: 'var(--amber)',
                background: 'rgba(245, 158, 11, 0.05)'
              }}
            >
              <AlertTriangle size={14} />
              <span>Sandbox Controls</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} color="var(--text-secondary)" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{user?.name}</span>
            </div>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', gap: '6px' }}>
              <LogOut size={14} />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Global Lifecycle Navigation Bar */}
      <nav style={{ background: '#0a0d1d', borderBottom: '1px solid var(--border-color)', overflowX: 'auto' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', gap: '8px' }}>
          {[
            { id: 'home', label: 'HOME', icon: Shield },
            { id: 'plan', label: 'PLAN TRIP', icon: Plus },
            { id: 'prepare', label: 'PREPARE', icon: Compass },
            { id: 'travel', label: 'JOURNEYS', icon: Plane },
            { id: 'rescue', label: 'RESCUE', icon: AlertTriangle, alert: activeJourney?.status === 'disrupted' },
            { id: 'claims', label: 'CLAIMS', icon: FileText },
            { id: 'assistant', label: 'ASSISTANT', icon: Sparkles },
            { id: 'profile', label: 'PROFILE', icon: User },
            { id: 'status', label: 'STATUS', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const unreadCount = notifications.filter(n => !n.read).length;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  background: isActive ? 'rgba(16, 185, 129, 0.08)' : 'none',
                  border: 'none',
                  borderBottom: isActive ? '3px solid var(--mint)' : '3px solid transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <Icon size={16} color={tab.alert ? 'var(--coral)' : isActive ? 'var(--mint)' : 'var(--text-muted)'} className={tab.alert ? 'pulse-element' : ''} />
                <span>{tab.label}</span>
                {tab.id === 'travel' && unreadCount > 0 && (
                  <span style={{ 
                    background: 'var(--coral)', 
                    color: '#fff', 
                    borderRadius: '50%', 
                    padding: '2px 6px', 
                    fontSize: '0.65rem', 
                    fontWeight: 'bold',
                    marginLeft: '4px',
                    minWidth: '16px',
                    height: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse-rescue-btn 1.5s infinite'
                  }}>
                    {unreadCount}
                  </span>
                )}
                {tab.alert && tab.id !== 'travel' && (
                  <span style={{ width: '8px', height: '8px', background: 'var(--coral)', borderRadius: '50%' }} />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Page Area */}
      <main className="responsive-page-container" style={{ flexGrow: 1 }}>
        
        {/* Disruption Alert Warning Banner if disrupted */}
        {activeJourney?.status === 'disrupted' && activeTab !== 'rescue' && (
          <div className="glass-panel" style={{ borderLeft: '4px solid var(--coral)', background: 'rgba(244, 63, 94, 0.08)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <AlertTriangle size={24} color="var(--coral)" className="pulse-element" />
              <div>
                <h3 style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 600 }}>Active Disruption Detected</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{activeDisruption?.description || 'Your active travel segment has been cancelled. Recovery is ready.'}</p>
              </div>
            </div>
            <button className="btn btn-alert" onClick={() => setActiveTab('rescue')} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Open Rescue Center
            </button>
          </div>
        )}

        {/* LOADING INDICATOR */}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div className="spinner" />
          </div>
        )}

        {/* SEARCH PROGRESS CHECKLIST SCREEN */}
        {isSearching && (
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', gap: '20px', maxWidth: '600px', margin: '40px auto' }}>
            <h2 style={{ fontSize: '1.4rem' }}>Proactive Agent Running</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Searching and analyzing optimal alternative routes...</p>
            
            <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
              <div style={{ background: 'var(--mint)', height: '100%', width: `${searchProgress}%`, transition: 'width 0.3s ease' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '10px', marginTop: '10px', textAlign: 'left' }}>
              {searchLogs.map((log, index) => (
                <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.85rem', color: index === searchLogs.length - 1 ? 'var(--mint)' : 'var(--text-secondary)' }}>
                  {index === searchLogs.length - 1 && searchProgress < 100 ? (
                    <div className="spinner" style={{ width: '12px', height: '12px' }} />
                  ) : (
                    <CheckCircle size={14} color="var(--mint)" />
                  )}
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isSearching && !loading && (
          <div>
            {/* HOME DASHBOARD TAB */}
            {activeTab === 'home' && (
              <div>
                {journeys.length === 0 ? (
                  /* Beautiful Empty State */
                  <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 40px', maxWidth: '650px', margin: '40px auto', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                    <Shield size={64} color="var(--text-muted)" style={{ marginBottom: '24px', margin: '0 auto' }} />
                    <h2 style={{ fontSize: '1.6rem', marginBottom: '12px', color: '#fff' }} className="gradient-text">Welcome to SojournShield</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '30px' }}>
                      You don't have a journey yet. Configure a travel campaign or import an existing ticket booking reference to enable proactive recovery monitoring.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button className="btn btn-primary" onClick={() => setActiveTab('plan')} style={{ padding: '12px 24px' }}>
                        Plan your first journey
                      </button>
                      <button className="btn btn-secondary" onClick={loadDemoScenarios} style={{ padding: '12px 24px', borderColor: 'var(--mint)', color: 'var(--mint)' }}>
                        <Sparkles size={16} />
                        <span>Load Demo Scenarios</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Personalized Companion Dashboard */
                  <div className="dashboard-grid">
                    {/* Left Column: Next Journey Card & Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      {/* Next Journey Companion Panel */}
                      {(() => {
                        // Find next chronological journey
                        const nextJourneyObj = [...journeys]
                          .filter(j => j.status !== 'archived')
                          .sort((a, b) => new Date(a.departure || a.legs[0]?.departureTime).getTime() - new Date(b.departure || b.legs[0]?.departureTime).getTime())[0] || journeys[0];
                        
                        if (!nextJourneyObj) return null;

                        const firstLeg = nextJourneyObj.legs && nextJourneyObj.legs[0];
                        const score = nextJourneyObj.journeyScore ?? (nextJourneyObj.status === 'disrupted' ? 45 : 98);
                        const isDisrupted = nextJourneyObj.status === 'disrupted';

                        return (
                          <div className="next-trip-panel" style={{ borderLeft: `4px solid ${isDisrupted ? 'var(--coral)' : 'var(--mint)'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                              <div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>NEXT MONITORED TRANSIT LIFELINE</span>
                                <h2 style={{ fontSize: '1.6rem', color: '#fff', marginTop: '4px' }}>{nextJourneyObj.name}</h2>
                              </div>
                              <span className={`badge ${isDisrupted ? 'badge-coral pulse-element' : 'badge-mint'}`} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                                {nextJourneyObj.status.toUpperCase()}
                              </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                              <div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DEPARTURE</span>
                                <h4 style={{ fontSize: '1.1rem', color: '#fff', marginTop: '2px' }}>{nextJourneyObj.origin.split(' ')[0]}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                  {firstLeg ? formatTime(firstLeg.departureTime) : 'TBD'}
                                </p>
                              </div>
                              <div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DESTINATION</span>
                                <h4 style={{ fontSize: '1.1rem', color: '#fff', marginTop: '2px' }}>{nextJourneyObj.destination.split(' ')[0]}</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                  {firstLeg ? formatTime(firstLeg.arrivalTime) : 'TBD'}
                                </p>
                              </div>
                            </div>

                            {/* Scoring gauge and Segment detail */}
                            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                              <div className="metric-gauge-wrapper">
                                <div style={{
                                  width: '50px', height: '50px', borderRadius: '50%',
                                  border: `4px solid ${score > 70 ? 'var(--mint)' : score > 40 ? 'var(--amber)' : 'var(--coral)'}`,
                                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                                }}>
                                  <span style={{ fontSize: '1rem', fontWeight: 800 }}>{score}</span>
                                </div>
                                <div>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>ITINERARY HEALTH</span>
                                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                                    {score > 70 ? 'Optimal Stability' : score > 40 ? 'Vulnerable Buffer' : 'Connection Failure'}
                                  </span>
                                </div>
                              </div>

                              <div style={{ textRendering: 'optimizeLegibility', textAlign: 'right' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>CURRENT SEGMENT</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>
                                  {firstLeg ? `${firstLeg.carrier} ${firstLeg.id}` : 'No active segment'}
                                </span>
                                <p style={{ fontSize: '0.75rem', color: firstLeg?.status === 'cancelled' ? 'var(--coral)' : 'var(--text-muted)' }}>
                                  Gate: {firstLeg?.gate || 'TBD'} | Status: {firstLeg?.status || 'Scheduled'}
                                </p>
                              </div>
                            </div>

                            {/* Next Action Box */}
                            <div style={{ background: isDisrupted ? 'rgba(244, 63, 94, 0.05)' : 'rgba(16, 185, 129, 0.04)', border: `1px solid ${isDisrupted ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)'}`, borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <AlertCircle size={20} color={isDisrupted ? 'var(--coral)' : 'var(--mint)'} />
                              <div style={{ flexGrow: 1 }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>RECOMMENDED NEXT ACTION:</span>
                                <p style={{ fontSize: '0.85rem', color: '#fff', marginTop: '2px' }}>
                                  {isDisrupted 
                                    ? 'Active cancel alert detected. Open the Rescue Center immediately to confirm alternative transit options.' 
                                    : 'Telemetry feeds stable. No gate delays or weather closures detected at coordinates.'}
                                </p>
                              </div>
                              {isDisrupted && (
                                <button className="btn btn-alert" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => { setActiveJourney(nextJourneyObj); setActiveTab('rescue'); }}>
                                  Resolve Now
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Quick Actions Grid */}
                      <div className="glass-panel">
                        <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '16px' }}>Quick Actions</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px' }}>
                          <button className="select-card" onClick={() => setActiveTab('plan')} style={{ padding: '16px 10px', height: '100px' }}>
                            <span style={{ fontSize: '1.4rem' }}>➕</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Plan Journey</span>
                          </button>
                          <button className="select-card" onClick={() => { setActiveTab('plan'); setTimeout(() => { const el = document.getElementById('newJourneyName'); el?.focus(); }, 100); }} style={{ padding: '16px 10px', height: '100px' }}>
                            <span style={{ fontSize: '1.4rem' }}>🎫</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Add Booking</span>
                          </button>
                          <button className="select-card" onClick={() => setActiveTab('travel')} style={{ padding: '16px 10px', height: '100px' }}>
                            <span style={{ fontSize: '1.4rem' }}>✈️</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>View Journey</span>
                          </button>
                          <button className="select-card" onClick={() => setActiveTab('assistant')} style={{ padding: '16px 10px', height: '100px' }}>
                            <span style={{ fontSize: '1.4rem' }}>💬</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Get Assistance</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Upcoming Journeys, Important Alerts & Insights */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      {/* Personalized AI Insights */}
                      <div className="glass-panel" style={{ border: '1px solid rgba(59, 130, 246, 0.2)', background: 'rgba(7,9,19,0.3)' }}>
                        <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Sparkles size={16} color="var(--blue)" />
                          <span>Personalized Insights</span>
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div className="insight-item" style={{ margin: 0 }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                              ✈️ Since you are travelling as a <strong>{user?.travelPreferences?.travellerType || 'solo'}</strong> traveler, SojournShield adapts checklist priorities and rebooking options accordingly.
                            </p>
                          </div>
                          <div className="insight-item" style={{ margin: 0, background: 'rgba(16, 185, 129, 0.02)', borderColor: 'rgba(16, 185, 129, 0.1)' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                              ⚖️ Priorities set to <strong>{user?.travelPreferences?.speedPreference || 'balanced'}</strong>. Alternate recovery routes will prioritize paths optimized for this calibration index.
                            </p>
                          </div>
                          {user?.travelPreferences?.sustainabilityPreference === 'eco_friendly' && (
                            <div className="insight-item" style={{ margin: 0, background: 'rgba(16, 185, 129, 0.03)', borderColor: 'rgba(16, 185, 129, 0.12)' }}>
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                                🌱 Sustainability calibration active. Low-emission transits (railways/bus lines) receive score bonuses.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Important Alerts */}
                      <div className="glass-panel">
                        <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Important Alerts</h3>
                        {(() => {
                          const activeDisruptions = journeys.filter(j => j.status === 'disrupted');
                          if (activeDisruptions.length === 0) {
                            return <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No active delay alerts. Runway operations normal.</p>;
                          }
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {activeDisruptions.map(j => (
                                <div key={j._id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: 'rgba(244, 63, 94, 0.04)', border: '1px solid rgba(244, 63, 94, 0.1)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                                  <AlertTriangle size={16} color="var(--coral)" style={{ flexShrink: 0, marginTop: '2px' }} />
                                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    Campaign <strong>{j.name}</strong> has a disrupted segment. Direct rebooking choices are waiting.
                                  </span>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Upcoming Journeys List */}
                      <div className="glass-panel">
                        <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Upcoming Journeys</h3>
                        {journeys.length <= 1 ? (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No other travel campaigns scheduled.</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {journeys.slice(1).map(j => (
                              <div 
                                key={j._id} 
                                onClick={() => { setActiveJourney(j); setActiveTab('travel'); }}
                                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                              >
                                <div>
                                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{j.name}</span>
                                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{j.origin.split(' ')[0]} ➔ {j.destination.split(' ')[0]}</p>
                                </div>
                                <ArrowRight size={14} color="var(--text-muted)" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI ASSISTANT CHAT TAB */}
            {activeTab === 'assistant' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={20} color="var(--mint)" />
                      <span>Gemini AI Travel Copilot</span>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '2px' }}>
                      Ask questions, verify delay reasons, or request rebooking recommendations.
                    </p>
                  </div>
                  {activeJourney && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Assisting with:</span>
                        <select
                          value={activeJourney._id}
                          onChange={(e) => {
                            const j = journeys.find(j => j._id === e.target.value);
                            if (j) setActiveJourney(j);
                          }}
                          style={{ background: 'var(--bg-dark)', color: '#fff', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem' }}
                        >
                          {journeys.map(j => (
                            <option key={j._id} value={j._id}>{j.name}</option>
                          ))}
                        </select>
                      </div>
                      <button 
                        className="btn btn-secondary" 
                        onClick={clearConversation} 
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        Clear Chat
                      </button>
                    </div>
                  )}
                </div>

                {!activeJourney ? (
                  <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
                    <Sparkles size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Active Journey Selected</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                      You need an active journey context to chat with your travel copilot.
                    </p>
                    <button className="btn btn-primary" onClick={() => setActiveTab('plan')}>
                      Create a Journey
                    </button>
                  </div>
                ) : (
                  <div className="chat-container">
                    <div className="chat-messages">
                      {chatLoading && chatMessages.length === 0 ? (
                        <div style={{ textAlign: 'center', margin: 'auto' }}>
                          <RotateCw className="spinner" style={{ margin: '0 auto 12px' }} />
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Synchronizing AI telemetry log...</p>
                        </div>
                      ) : (
                        chatMessages.map((msg, idx) => (
                          <div 
                            key={idx} 
                            className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'assistant'}`}
                          >
                            <div style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{renderMessageContent(msg.content)}</div>
                            <span style={{ fontSize: '0.65rem', color: msg.sender === 'user' ? 'rgba(7, 9, 19, 0.6)' : 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                              {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <form onSubmit={sendChatMessage} className="chat-input-bar">
                      <input 
                        type="text" 
                        className="form-input" 
                        value={chatInput} 
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={`Ask your copilot about your trip to ${activeJourney.destination}...`}
                        style={{ flexGrow: 1, marginBottom: 0, background: '#05070e' }}
                        disabled={chatLoading}
                      />
                      <button className="btn btn-primary" type="submit" disabled={chatLoading || !chatInput.trim()}>
                        Send
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* PROFILE & PREFERENCES EDIT TAB */}
            {activeTab === 'profile' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {/* Profile Edit Card */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h2 style={{ fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={18} color="var(--mint)" />
                    <span>Traveler Information</span>
                  </h2>

                  {profileSuccess && <p style={{ color: 'var(--mint)', fontSize: '0.85rem', marginBottom: '8px' }}>{profileSuccess}</p>}

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Full Name</label>
                    <input className="form-input" type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Full Name" />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Email (Locked)</label>
                    <input className="form-input" type="email" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="+1 (555) 019-2834" />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Travel Bio</label>
                    <textarea 
                      className="form-input" 
                      value={profileBio} 
                      onChange={(e) => setProfileBio(e.target.value)} 
                      style={{ minHeight: '80px', resize: 'none' }} 
                      placeholder="Frequent business traveler with tight transfer window tolerances..."
                    />
                  </div>

                  <button 
                    className="btn btn-primary" 
                    onClick={async () => {
                      setProfileSuccess('');
                      try {
                        const res = await fetch(`${API_BASE}/users/profile`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                          },
                          body: JSON.stringify({
                            name: profileName,
                            profile: { phone: profilePhone, bio: profileBio }
                          })
                        });
                        const data = await res.json();
                        if (res.ok) {
                          setProfileSuccess('Profile details saved successfully.');
                          const updatedUser = { ...user, name: data.name, profile: data.profile };
                          setUser(updatedUser);
                          localStorage.setItem('ss_user', JSON.stringify(updatedUser));
                        }
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    style={{ marginTop: '10px' }}
                  >
                    Save Profile Details
                  </button>
                </div>

                {/* Preference Toggles Card */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h2 style={{ fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Compass size={18} color="var(--mint)" />
                    <span>Travel Preference Settings</span>
                  </h2>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Traveler Type Archetype</label>
                    <select
                      className="form-input"
                      value={user?.travelPreferences?.travellerType || 'solo'}
                      onChange={async (e) => {
                        const val = e.target.value;
                        try {
                          const res = await fetch(`${API_BASE}/users/preferences`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                            body: JSON.stringify({ travellerType: val })
                          });
                          const data = await res.json();
                          if (res.ok) {
                            const updatedUser = { ...user, travelPreferences: data };
                            setUser(updatedUser);
                            localStorage.setItem('ss_user', JSON.stringify(updatedUser));
                          }
                        } catch (err) { console.error(err); }
                      }}
                      style={{ background: 'var(--bg-dark)', color: '#fff', border: '1px solid var(--border-color)' }}
                    >
                      <option value="solo">Solo Traveler</option>
                      <option value="family">Family/Group Traveler</option>
                      <option value="student">Student/Young Traveler</option>
                      <option value="business">Business Traveler</option>
                      <option value="budget">Backpacker/Budget Traveler</option>
                      <option value="comfort">Premium Comfort Traveler</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Primary Routing Priority</label>
                    <select
                      className="form-input"
                      value={user?.travelPreferences?.speedPreference || 'balanced'}
                      onChange={async (e) => {
                        const val = e.target.value;
                        try {
                          const res = await fetch(`${API_BASE}/users/preferences`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                            body: JSON.stringify({ 
                              speedPreference: val,
                              sustainabilityPreference: val === 'eco_friendly' ? 'eco_friendly' : 'neutral'
                            })
                          });
                          const data = await res.json();
                          if (res.ok) {
                            const updatedUser = { ...user, travelPreferences: data };
                            setUser(updatedUser);
                            localStorage.setItem('ss_user', JSON.stringify(updatedUser));
                          }
                        } catch (err) { console.error(err); }
                      }}
                      style={{ background: 'var(--bg-dark)', color: '#fff', border: '1px solid var(--border-color)' }}
                    >
                      <option value="balanced">⚖️ Balanced Stability</option>
                      <option value="cheapest">💰 Prioritize Lowest Cost</option>
                      <option value="fastest">⚡ Prioritize Minimum Duration</option>
                      <option value="reliable">🛡️ Prioritize Maximum Reliability</option>
                      <option value="eco_friendly">🌱 Prioritize Sustainability (Rail/Bus)</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Accessibility Assist</label>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {['wheelchair', 'visual', 'auditory'].map(assist => {
                        const activePrefs = user?.accessibilityPreferences || [];
                        const isSel = activePrefs.includes(assist);
                        return (
                          <button
                            key={assist}
                            type="button"
                            className={`btn ${isSel ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                            onClick={async () => {
                              const updatedList = isSel 
                                ? activePrefs.filter((p: string) => p !== assist) 
                                : [...activePrefs, assist];
                              try {
                                const res = await fetch(`${API_BASE}/users/profile`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                  body: JSON.stringify({ accessibilityPreferences: updatedList })
                                });
                                const data = await res.json();
                                if (res.ok) {
                                  const updatedUser = { ...user, accessibilityPreferences: data.accessibilityPreferences };
                                  setUser(updatedUser);
                                  localStorage.setItem('ss_user', JSON.stringify(updatedUser));
                                }
                              } catch (err) { console.error(err); }
                            }}
                          >
                            {assist === 'wheelchair' ? '♿ Wheelchair' : assist === 'visual' ? '👁️ Visual' : '👂 Audio'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STATUS DASHBOARD */}
            {activeTab === 'status' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                      <Activity size={24} color="var(--mint)" className="pulse-element" />
                      <span>Live Provider Health & Telemetry</span>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px', marginBottom: 0 }}>
                      Monitor external APIs, simulated endpoints, real-time connectivity states, and request latencies.
                    </p>
                  </div>
                  
                  <button 
                    className="btn btn-secondary" 
                    onClick={fetchProviderHealth} 
                    disabled={healthLoading}
                    style={{ padding: '10px 20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', borderColor: 'var(--mint)', color: 'var(--mint)', background: 'rgba(16, 185, 129, 0.05)' }}
                  >
                    <RotateCw size={14} className={healthLoading ? 'spinner' : ''} />
                    <span>{healthLoading ? 'Querying APIs...' : 'Refresh Status'}</span>
                  </button>
                </div>

                <div className="provider-grid">
                  {providerHealth.length === 0 ? (
                    <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                      <Server size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                      <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Telemetry Logged</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                        No provider requests have been made in this session yet. Interact with the planner or refresh status to initialize metrics.
                      </p>
                      <button className="btn btn-primary" onClick={fetchProviderHealth}>
                        Initialize Diagnostics
                      </button>
                    </div>
                  ) : (
                    providerHealth.map((prov: any, idx: number) => {
                      const isAvailable = prov.health === 'AVAILABLE';
                      const isConfigError = prov.health === 'CONFIGURATION_ERROR';
                      const badgeClass = isAvailable ? 'badge-mint' : isConfigError ? 'badge-amber' : 'badge-coral';
                      const dotClass = isAvailable ? 'status-dot-available' : isConfigError ? 'status-dot-config_error' : 'status-dot-unavailable';
                      
                      let latencyClass = 'latency-fast';
                      if (prov.latencyMs) {
                        if (prov.latencyMs > 400) latencyClass = 'latency-slow';
                        else if (prov.latencyMs > 150) latencyClass = 'latency-med';
                      }

                      return (
                        <div key={idx} className="provider-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <Server size={18} color="var(--text-muted)" />
                              <strong style={{ fontSize: '1rem', color: '#fff' }}>{prov.name}</strong>
                            </div>
                            <span className={`status-indicator-dot ${dotClass}`} />
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status:</span>
                            <span className={`badge ${badgeClass}`} style={{ fontSize: '0.7rem' }}>
                              {prov.health}
                            </span>
                          </div>

                          {prov.latencyMs !== undefined && prov.latencyMs !== null && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Latency:</span>
                              <span className={`latency-pill ${latencyClass}`}>
                                {prov.latencyMs} ms
                              </span>
                            </div>
                          )}

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last Check:</span>
                            <span style={{ fontSize: '0.75rem', color: '#fff' }}>
                              {new Date(prov.lastChecked).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>

                          {prov.errorMessage && (
                            <div style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.15)', borderRadius: '4px', padding: '8px 10px', fontSize: '0.75rem', color: 'var(--coral)', marginTop: '8px', wordBreak: 'break-all' }}>
                              ⚠️ <strong>Error:</strong> {prov.errorMessage}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* PLAN PHASE */}
            {activeTab === 'plan' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Multimodal Planning Wizard Form */}
                <div className="glass-panel" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
                      <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                        <Plus size={18} color="var(--mint)" />
                        <span>Assemble Multimodal Journey</span>
                      </h2>
                      {wizardStep > 1 && (
                        <button 
                          className="btn btn-secondary" 
                          onClick={() => {
                            if (wizardStep === 4) setWizardStep(3);
                            else setWizardStep(prev => prev - 1);
                          }} 
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          ⬅️ Back to Step {wizardStep === 4 ? 3 : wizardStep - 1}
                        </button>
                      )}
                    </div>

                    {searchError && (
                      <div className="glass-panel" style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid var(--coral)', color: 'var(--coral)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.85rem' }}>
                        ⚠️ {searchError}
                      </div>
                    )}

                    {/* STEP 1: LOCATIONS */}
                    {wizardStep === 1 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'end', gap: '12px' }}>
                          <div className="form-group autocomplete-wrapper" style={{ marginBottom: 0 }}>
                            <label className="form-label">Origin Location</label>
                            <input 
                              className="form-input" 
                              type="text" 
                              value={newOrigin} 
                              onChange={(e) => fetchOriginSuggestions(e.target.value)} 
                              onFocus={() => setShowOriginSuggestions(true)}
                              placeholder="City or Airport (e.g. Delhi)"
                              style={{ marginBottom: 0 }}
                            />
                            {showOriginSuggestions && originSuggestions.length > 0 && (
                              <div className="autocomplete-dropdown">
                                {originSuggestions.map((loc, idx) => (
                                  <div key={idx} className="autocomplete-item" onClick={() => selectOrigin(loc)}>
                                    <span>{loc.name}</span>
                                    <span className="autocomplete-code">{loc.code}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <button 
                            type="button"
                            className="btn btn-secondary" 
                            onClick={swapLocations} 
                            style={{ height: '42px', padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="Swap origin & destination"
                          >
                            🔄
                          </button>

                          <div className="form-group autocomplete-wrapper" style={{ marginBottom: 0 }}>
                            <label className="form-label">Destination Location</label>
                            <input 
                              className="form-input" 
                              type="text" 
                              value={newDestination} 
                              onChange={(e) => fetchDestSuggestions(e.target.value)} 
                              onFocus={() => setShowDestSuggestions(true)}
                              placeholder="City or Airport (e.g. Kolkata)"
                              style={{ marginBottom: 0 }}
                            />
                            {showDestSuggestions && destSuggestions.length > 0 && (
                              <div className="autocomplete-dropdown">
                                {destSuggestions.map((loc, idx) => (
                                  <div key={idx} className="autocomplete-item" onClick={() => selectDest(loc)}>
                                    <span>{loc.name}</span>
                                    <span className="autocomplete-code">{loc.code}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Recent Locations & Suggestions */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '10px' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>RECENT ORIGINS:</span>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              {recentOrigins.map((o, idx) => (
                                <button key={idx} type="button" className="btn btn-secondary" onClick={() => setNewOrigin(o)} style={{ fontSize: '0.7rem', padding: '4px 8px' }}>{o.split(' ')[0]}</button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>SUGGESTIONS:</span>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              {['New Delhi (DEL)', 'Kolkata (CCU)', 'Mumbai (BOM)', 'Goa (GOI)', 'Bengaluru (BLR)'].map((c, idx) => (
                                <button key={idx} type="button" className="btn btn-secondary" onClick={() => setNewDestination(c)} style={{ fontSize: '0.7rem', padding: '4px 8px' }}>{c.split(' ')[0]}</button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button className="btn btn-primary" onClick={() => {
                          if (!newOrigin || !newDestination) {
                            setSearchError('Please fill in both origin and destination.');
                          } else {
                            setSearchError('');
                            setWizardStep(2);
                          }
                        }} style={{ width: '100%', marginTop: '20px', padding: '12px' }}>
                          Continue to Date & Passengers
                        </button>
                      </div>
                    )}

                    {/* STEP 2: DATES & PASSENGERS */}
                    {wizardStep === 2 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Departure Date & Time</label>
                            <input 
                              className="form-input" 
                              type="datetime-local" 
                              value={newDepTime} 
                              onChange={(e) => setNewDepTime(e.target.value)} 
                            />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Number of Travellers</label>
                            <input 
                              className="form-input" 
                              type="number" 
                              min="1" 
                              max="10" 
                              value={newPassengers} 
                              onChange={(e) => setNewPassengers(Number(e.target.value))} 
                            />
                          </div>
                        </div>

                        <button className="btn btn-primary" onClick={() => {
                          if (!newDepTime) {
                            setSearchError('Please specify a departure date.');
                          } else {
                            setSearchError('');
                            setWizardStep(3);
                          }
                        }} style={{ width: '100%', marginTop: '20px', padding: '12px' }}>
                          Continue to Preferences & Constraints
                        </button>
                      </div>
                    )}

                    {/* STEP 3: PREFERENCES & CONSTRAINTS */}
                    {wizardStep === 3 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Max Price Budget Constraint (INR)</label>
                            <input 
                              className="form-input" 
                              type="number" 
                              step="500" 
                              value={newBudget} 
                              onChange={(e) => setNewBudget(Number(e.target.value))} 
                            />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Allowed Transit Modes</label>
                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '10px' }}>
                              {['flight', 'train', 'bus'].map(mode => {
                                const active = selectedModes.includes(mode);
                                return (
                                  <button
                                    key={mode}
                                    type="button"
                                    className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ fontSize: '0.75rem', padding: '6px 12px', textTransform: 'capitalize' }}
                                    onClick={() => {
                                      if (active) {
                                        setSelectedModes(prev => prev.filter(m => m !== mode));
                                      } else {
                                        setSelectedModes(prev => [...prev, mode]);
                                      }
                                    }}
                                  >
                                    {mode === 'flight' ? '✈️ Flight' : mode === 'train' ? '🚂 Train' : '🚌 Bus'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Journey Campaign Name (Optional)</label>
                          <input 
                            className="form-input" 
                            type="text" 
                            value={newJourneyName} 
                            onChange={(e) => setNewJourneyName(e.target.value)} 
                            placeholder="e.g. Q4 Business Summit / Family Holiday"
                          />
                        </div>

                        <button 
                          className="btn btn-primary" 
                          onClick={triggerMultimodalSearch} 
                          disabled={searchLoading || selectedModes.length === 0} 
                          style={{ width: '100%', marginTop: '20px', padding: '12px', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center' }}
                        >
                          {searchLoading && <div className="spinner" style={{ width: '14px', height: '14px' }} />}
                          <span>Search Multimodal Itineraries</span>
                        </button>
                      </div>
                    )}

                    {/* STEP 4: SEARCH RESULTS & COMPARISONS */}
                    {wizardStep === 4 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        {/* Header mode label */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Showing {searchResults.length} multimodal itineraries found
                          </span>
                          <span className={`mode-badge ${searchMetadataMode === 'LIVE' ? 'mode-badge-live' : 'mode-badge-demo'}`}>
                            {searchMetadataMode}
                          </span>
                        </div>

                        {/* Search Results Grid with Filter/Sort header bar */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '20px' }}>
                          {/* Sidebar Filters */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: 'var(--radius-md)', height: 'fit-content' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>Itinerary Filters</span>
                            
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Max Cost: ₹{filterMaxPrice.toLocaleString()}</label>
                              <input 
                                type="range" 
                                min="2000" 
                                max="40000" 
                                step="1000" 
                                value={filterMaxPrice} 
                                onChange={(e) => setFilterMaxPrice(Number(e.target.value))} 
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Min Reliability: {filterMinReliability}%</label>
                              <input 
                                type="range" 
                                min="50" 
                                max="98" 
                                step="5" 
                                value={filterMinReliability} 
                                onChange={(e) => setFilterMinReliability(Number(e.target.value))} 
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Max Segment Risk: {filterMaxRisk}%</label>
                              <input 
                                type="range" 
                                min="10" 
                                max="100" 
                                step="5" 
                                value={filterMaxRisk} 
                                onChange={(e) => setFilterMaxRisk(Number(e.target.value))} 
                                style={{ width: '100%' }}
                              />
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Sort Itineraries</label>
                              <select 
                                className="form-input" 
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value as any)}
                                style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', height: '36px', padding: '4px 8px', fontSize: '0.8rem' }}
                              >
                                <option value="score">Recommended (Score)</option>
                                <option value="price">Price (Lowest First)</option>
                                <option value="duration">Duration (Shortest First)</option>
                                <option value="reliability">Reliability (Highest First)</option>
                              </select>
                            </div>
                          </div>

                          {/* Results List */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {(() => {
                              // Apply filters
                              const filteredResults = searchResults
                                .filter(i => i.price <= filterMaxPrice)
                                .filter(i => i.reliability >= filterMinReliability)
                                .filter(i => i.risk <= filterMaxRisk);

                              // Apply sorting
                              const sortedResults = [...filteredResults].sort((a, b) => {
                                if (sortBy === 'score') return b.score - a.score;
                                if (sortBy === 'price') return a.price - b.price;
                                if (sortBy === 'duration') return a.duration - b.duration;
                                return b.reliability - a.reliability;
                              });

                              if (sortedResults.length === 0) {
                                return (
                                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', border: '1px dotted var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                                    No itineraries match the specified filter parameters. Try loosening budget or reliability bounds.
                                  </div>
                                );
                              }

                              return sortedResults.map((item, idx) => {
                                const isBest = item.recommendationTags?.includes('BEST OVERALL');
                                const isSelectedForCompare = compareIds.includes(item.id);

                                return (
                                  <div 
                                    key={idx} 
                                    className="glass-panel" 
                                    style={{ 
                                      border: isBest ? '1px solid var(--mint)' : isSelectedForCompare ? '1px solid var(--blue)' : '1px solid var(--border-color)',
                                      background: isBest ? 'rgba(16, 185, 129, 0.01)' : 'rgba(255,255,255,0.01)',
                                      padding: '20px'
                                    }}
                                  >
                                    {/* Recommendation Tags Header */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                                      <div style={{ display: 'flex', gap: '6px' }}>
                                        {item.recommendationTags?.map((tag: string, tIdx: number) => (
                                          <span 
                                            key={tIdx} 
                                            className={`rec-tag ${tag === 'BEST OVERALL' ? 'rec-tag-best' : tag === 'CHEAPEST' ? 'rec-tag-cheap' : 'rec-tag-fast'}`}
                                          >
                                            {tag}
                                          </span>
                                        ))}
                                      </div>
                                      
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <input 
                                          type="checkbox" 
                                          checked={isSelectedForCompare} 
                                          onChange={() => {
                                            if (isSelectedForCompare) {
                                              setCompareIds(prev => prev.filter(id => id !== item.id));
                                            } else {
                                              if (compareIds.length >= 3) {
                                                alert('You can compare a maximum of 3 itineraries at once.');
                                              } else {
                                                setCompareIds(prev => [...prev, item.id]);
                                              }
                                            }
                                          }}
                                          style={{ cursor: 'pointer' }}
                                        />
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Compare</span>
                                      </div>
                                    </div>

                                    {/* Segment Transit flow */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                      {item.segments.map((seg: any, sIdx: number) => (
                                        <div key={sIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                                          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.75rem' }}>
                                            <span style={{ marginRight: '6px' }}>
                                              {seg.type === 'taxi' ? '🚗' : seg.type === 'flight' ? '✈️' : seg.type === 'train' ? '🚂' : seg.type === 'bus' ? '🚌' : '🏨'}
                                            </span>
                                            <strong>{seg.provider}</strong>
                                          </div>
                                          {sIdx < item.segments.length - 1 && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>➔</span>}
                                        </div>
                                      ))}
                                    </div>

                                    {/* Metric breakdown row */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>TOTAL PRICE</span>
                                        <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--mint)' }}>₹{item.price.toLocaleString()}</span>
                                      </div>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>DURATION</span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{Math.round(item.duration / 60)} hrs {item.duration % 60} mins</span>
                                      </div>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>RELIABILITY</span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{item.reliability}%</span>
                                      </div>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>SAFETY INDEX</span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: item.risk < 20 ? 'var(--mint)' : 'var(--coral)' }}>{100 - item.risk}/100</span>
                                      </div>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>COMFORT</span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{item.comfort}</span>
                                      </div>
                                      <div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>SCORE</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--blue)' }}>{item.score}%</span>
                                      </div>
                                    </div>

                                    {/* AI Explanation block */}
                                    {item.explanation && (
                                      <div style={{ background: 'rgba(59, 130, 246, 0.03)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: '14px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        💡 <strong>Advisory Explanation:</strong> {item.explanation}
                                      </div>
                                    )}

                                    {/* Book Action */}
                                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                      <button className="btn btn-primary" onClick={() => saveSelectedJourneyItinerary(item)} style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                                        Book & Monitor Campaign
                                      </button>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                      </div>
                    )}
                  </div>

                  {/* List of itineraries */}
                  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Compass size={18} color="var(--mint)" />
                      <span>Existing Journeys</span>
                    </h2>

                    {journeys.length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)' }}>No travel campaigns configured.</p>
                    ) : (
                      journeys.map((j) => (
                        <div 
                          key={j._id} 
                          onClick={() => setActiveJourney(j)}
                          style={{
                            background: activeJourney?._id === j._id ? 'var(--bg-panel-light)' : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${activeJourney?._id === j._id ? 'var(--mint)' : 'var(--border-color)'}`,
                            padding: '16px',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <h3 style={{ fontSize: '1rem', color: '#fff' }}>{j.name}</h3>
                            <span className={`badge ${j.status === 'disrupted' ? 'badge-coral' : 'badge-mint'}`}>
                              {j.status}
                            </span>
                          </div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', gap: '12px' }}>
                            <span>Budget: ₹{j.budgetLimit.toLocaleString()}</span>
                            <span>Passengers: {j.passengers}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Compare Sticky Panel at the bottom */}
                  {compareIds.length >= 2 && (
                    <div style={{
                      position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
                      background: '#0a0d1d', border: '1px solid var(--blue)', borderRadius: 'var(--radius-lg)',
                      padding: '12px 24px', display: 'flex', gap: '20px', alignItems: 'center', zIndex: 1000,
                      boxShadow: '0 10px 30px rgba(0,0,0,0.8)'
                    }}>
                      <span style={{ fontSize: '0.85rem', color: '#fff' }}>
                        ⚖️ Selected <strong>{compareIds.length}</strong> itineraries to compare.
                      </span>
                      <button className="btn btn-primary" onClick={() => setIsCompareOpen(true)} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                        Compare Now
                      </button>
                      <button className="btn btn-secondary" onClick={() => setCompareIds([])} style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                        Clear
                      </button>
                    </div>
                  )}

                  {/* Compare Dialog Modal */}
                  {isCompareOpen && (
                    <div style={{
                      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                      background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex',
                      alignItems: 'center', justifyContent: 'center', padding: '20px'
                    }}>
                      <div className="glass-panel" style={{ maxWidth: '900px', width: '100%', padding: '30px', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                          <h2 style={{ fontSize: '1.4rem', color: '#fff' }}>Itinerary Side-by-Side Comparison</h2>
                          <button className="btn btn-secondary" onClick={() => setIsCompareOpen(false)} style={{ padding: '4px 10px' }}>Close ✖</button>
                        </div>

                        <div className="compare-matrix-container">
                          {compareIds.map(id => {
                            const item = searchResults.find(i => i.id === id);
                            if (!item) return null;
                            const isBest = item.recommendationTags?.includes('BEST OVERALL');

                            return (
                              <div key={id} className={`compare-column ${isBest ? 'highlight' : ''}`}>
                                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px', textAlign: 'center' }}>
                                  <span className={`rec-tag ${isBest ? 'rec-tag-best' : 'rec-tag-cheap'}`} style={{ display: 'inline-block', marginBottom: '8px' }}>
                                    {item.segments[1]?.type.toUpperCase()} TRANSIT
                                  </span>
                                  <h4 style={{ color: '#fff', fontSize: '1rem', margin: 0 }}>{item.segments[1]?.provider}</h4>
                                </div>

                                <div className="compare-row">
                                  <span className="compare-label">Total Cost</span>
                                  <span className="compare-value" style={{ color: 'var(--mint)' }}>₹{item.price.toLocaleString()}</span>
                                </div>
                                <div className="compare-row">
                                  <span className="compare-label">Duration</span>
                                  <span className="compare-value">{Math.round(item.duration / 60)}h {item.duration % 60}m</span>
                                </div>
                                <div className="compare-row">
                                  <span className="compare-label">Reliability</span>
                                  <span className="compare-value">{item.reliability}%</span>
                                </div>
                                <div className="compare-row">
                                  <span className="compare-label">Risk Rating</span>
                                  <span className="compare-value" style={{ color: item.risk < 20 ? 'var(--mint)' : 'var(--coral)' }}>{item.risk}%</span>
                                </div>
                                <div className="compare-row">
                                  <span className="compare-label">Comfort</span>
                                  <span className="compare-value">{item.comfort}</span>
                                </div>
                                <div className="compare-row">
                                  <span className="compare-label">Suitability Score</span>
                                  <span className="compare-value" style={{ color: 'var(--blue)' }}>{item.score}%</span>
                                </div>
                                <div className="compare-row" style={{ border: 'none', padding: 0 }}>
                                  <span className="compare-label">Transfers</span>
                                  <span className="compare-value">{item.transfers} connections</span>
                                </div>

                                <button 
                                  className="btn btn-primary" 
                                  onClick={() => {
                                    setIsCompareOpen(false);
                                    saveSelectedJourneyItinerary(item);
                                  }} 
                                  style={{ width: '100%', marginTop: '10px' }}
                                >
                                  Book This Option
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

            {/* PREPARE PHASE */}
            {activeTab === 'prepare' && (
              !activeJourney ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', maxWidth: '600px', margin: '40px auto' }}>
                  <Compass size={48} color="var(--text-muted)" style={{ marginBottom: '16px', margin: '0 auto' }} />
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No Active Journey Selected</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                    Configure and select a travel campaign in the <strong>PLAN</strong> tab first to access departure checklists and advisories.
                  </p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('plan')}>
                    Go to Plan Tab
                  </button>
                </div>
              ) : (
                <div className="responsive-grid-auto-fit-300">
                  
                  {/* Packing List Checklists */}
                  <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                        <CheckCircle size={18} color="var(--mint)" />
                        <span>Departure Checklist</span>
                      </h2>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => fetchSmartChecklist(activeJourney)}
                        disabled={checklistLoading}
                        style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--mint)', color: 'var(--mint)', background: 'rgba(16, 185, 129, 0.05)' }}
                      >
                        {checklistLoading ? 'Regenerating...' : 'Regenerate'}
                      </button>
                    </div>

                    {checklistLoading ? (
                      <div style={{ textAlign: 'center', padding: '30px' }}>
                        <RotateCw className="spinner" style={{ margin: '0 auto 12px' }} />
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Constructing packing checklist...</p>
                      </div>
                    ) : checklist.length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No dynamic checklist generated. Click regenerate above to query AI advisory.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {checklist.map((todo, idx) => {
                          const catIcons: { [key: string]: string } = {
                            documents: '📄',
                            clothing: '👕',
                            electronics: '🔌',
                            health: '💊'
                          };
                          const urgencyBadge = todo.urgency === 'required' ? 'badge-coral' : todo.urgency === 'recommended' ? 'badge-blue' : 'badge-mint';
                          return (
                            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <div 
                                style={{
                                  width: '18px', height: '18px', borderRadius: '4px', 
                                  border: `1px solid ${todo.checked ? 'var(--mint)' : 'var(--text-muted)'}`,
                                  background: todo.checked ? 'rgba(16, 185, 129, 0.1)' : 'none',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                                }}
                                onClick={() => {
                                  setChecklist(prev => prev.map((item, i) => i === idx ? { ...item, checked: !item.checked } : item));
                                }}
                              >
                                {todo.checked && <Check size={12} color="var(--mint)" />}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                                <span style={{ fontSize: '0.9rem', color: todo.checked ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: todo.checked ? 'line-through' : 'none' }}>
                                  {catIcons[todo.category] || '🎒'} {todo.task}
                                </span>
                              </div>
                              <span className={`badge ${urgencyBadge}`} style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>
                                {todo.urgency}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Pre-Trip Advisories */}
                  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={18} color="var(--mint)" />
                      <span>AI Pre-Trip Advisory</span>
                    </h2>
                    
                    {checklistLoading ? (
                      <div style={{ textAlign: 'center', padding: '30px' }}>
                        <RotateCw className="spinner" style={{ margin: '0 auto 12px' }} />
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Analyzing weather forecast & destination metrics...</p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                          <h3 style={{ fontSize: '0.95rem', marginBottom: '8px', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>🌦️ Destination Advisor</span>
                          </h3>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                            {checklistAdvisory || `No weather warnings active. Ensure digital backups of travel itinerary are kept offline.`}
                          </p>
                        </div>
                        
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                          <h3 style={{ fontSize: '0.95rem', marginBottom: '8px', color: '#fff' }}>🛡️ Standard Regulatory Cover</h3>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                            Always keep delay logs on hand. Under DGCA Passenger Charter or EU261 regulations, compensation claims require formal carrier disruption confirmations.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Travel Documents Manager Card */}
                  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                      <FileText size={18} color="var(--mint)" />
                      <span>Travel Documents</span>
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', lineHeight: 1.4, margin: 0 }}>
                      Safeguard digital copies of passports, visas, insurance, and tickets connected to this journey. Sensitive reference credentials are masked by default.
                    </p>

                    {/* Document List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                      {documents.filter(d => d.journey === activeJourney._id).length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', margin: '20px 0' }}>
                          No travel documents uploaded for this journey.
                        </p>
                      ) : (
                        documents.filter(d => d.journey === activeJourney._id).map((doc) => {
                          const isRevealed = !!revealedDocs[doc._id];
                          const referenceVal = doc.reference || '';
                          const maskedRef = referenceVal.length > 4 
                            ? '*'.repeat(referenceVal.length - 4) + referenceVal.slice(-4)
                            : '****';
                          
                          return (
                            <div key={doc._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                              <div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--mint)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>{doc.type}</span>
                                <strong style={{ fontSize: '0.85rem', color: '#fff', display: 'block', margin: '2px 0' }}>{doc.title}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  Ref: {isRevealed ? referenceVal : maskedRef}
                                  <button 
                                    onClick={() => setRevealedDocs(prev => ({ ...prev, [doc._id]: !isRevealed }))}
                                    style={{ background: 'none', border: 'none', color: 'var(--mint)', cursor: 'pointer', padding: 0 }}
                                    title="Toggle show/hide sensitive info"
                                  >
                                    {isRevealed ? <EyeOff size={12} /> : <Eye size={12} />}
                                  </button>
                                </span>
                              </div>
                              <button 
                                onClick={() => handleDeleteDocument(doc._id)}
                                style={{ background: 'none', border: 'none', color: 'var(--coral)', cursor: 'pointer', fontSize: '0.75rem' }}
                              >
                                Delete
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Document Addition Form */}
                    <form onSubmit={handleAddDocument} style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '14px', marginTop: 'auto' }}>
                      <span style={{ fontSize: '0.75rem', color: '#fff', fontWeight: 600 }}>Store New Document</span>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '8px' }}>
                        <select 
                          value={docType} 
                          onChange={(e) => setDocType(e.target.value)}
                          style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '6px' }}
                        >
                          <option value="passport">Passport</option>
                          <option value="visa">Visa</option>
                          <option value="ticket">Ticket</option>
                          <option value="insurance">Insurance</option>
                          <option value="other">Other</option>
                        </select>
                        
                        <input 
                          type="text" 
                          placeholder="Title (e.g. US Visa)" 
                          value={docTitle} 
                          onChange={(e) => setDocTitle(e.target.value)}
                          required
                          style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '6px' }}
                        />
                      </div>

                      <input 
                        type="text" 
                        placeholder="Sensitive Reference ID (e.g. P120492)" 
                        value={docRef} 
                        onChange={(e) => setDocRef(e.target.value)}
                        style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '6px' }}
                      />

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <input 
                          type="text" 
                          placeholder="Meta Key (e.g. Expiry)" 
                          value={docMetaKey} 
                          onChange={(e) => setDocMetaKey(e.target.value)}
                          style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '6px' }}
                        />
                        <input 
                          type="text" 
                          placeholder="Meta Value (e.g. 2030)" 
                          value={docMetaValue} 
                          onChange={(e) => setDocMetaValue(e.target.value)}
                          style={{ background: '#0a0d1d', color: '#fff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '6px' }}
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary" 
                        style={{ padding: '8px', fontSize: '0.75rem', width: '100%', marginTop: '4px' }}
                      >
                        Add Document
                      </button>
                    </form>
                  </div>

                </div>
              )
            )}

            {/* TRAVEL PHASE - JOURNEY DETAILS & DYNAMIC TIMELINE */}
            {activeTab === 'travel' && (
              !activeJourney ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', maxWidth: '600px', margin: '40px auto' }}>
                  <Plane size={48} color="var(--text-muted)" style={{ marginBottom: '16px', margin: '0 auto' }} />
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No Active Journey Selected</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                    Configure and select a travel campaign in the <strong>PLAN</strong> tab first to monitor journey score, health, and dynamic timelines.
                  </p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('plan')}>
                    Go to Plan Tab
                  </button>
                </div>
              ) : (
                <div className="responsive-layout-grid-2-1">
                  
                  {/* LEFT COLUMN: TIMELINE & SEGMENTS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {renderContextualWidget()}

                    {/* Dynamic Timeline Card */}
                    <div className="glass-panel">
                      <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Compass size={18} color="var(--mint)" />
                        <span>Dynamic Journey Timeline</span>
                      </h2>

                      <div className="timeline-container">
                        <div className="timeline-line" />
                        {activeJourney.timeline && activeJourney.timeline.map((event: any, idx: number) => {
                          const isCompleted = event.status === 'completed';
                          const isCurrent = event.status === 'current';
                          const isDisrupted = activeJourney.status === 'disrupted' && event.risk > 0;
                          
                          // Determine appropriate icon based on instruction text
                          let transitIcon = '📍';
                          const instructionLower = event.instruction.toLowerCase();
                          if (instructionLower.includes('flight') || instructionLower.includes('board your flight') || instructionLower.includes('fly')) {
                            transitIcon = '✈️';
                          } else if (instructionLower.includes('train') || instructionLower.includes('board your train')) {
                            transitIcon = '🚂';
                          } else if (instructionLower.includes('bus') || instructionLower.includes('board your bus')) {
                            transitIcon = '🚌';
                          } else if (instructionLower.includes('cab') || instructionLower.includes('taxi') || instructionLower.includes('drive')) {
                            transitIcon = '🚗';
                          } else if (instructionLower.includes('hotel') || instructionLower.includes('check in') || instructionLower.includes('stay')) {
                            transitIcon = '🏨';
                          }

                          // Buffer warnings
                          let bufferBadge = null;
                          if (event.buffer !== null && event.buffer !== undefined) {
                            if (event.buffer < 15) {
                              bufferBadge = (
                                <span className="buffer-critical-pill">
                                  ⚠️ Critical Connection: {event.buffer}m buffer
                                </span>
                              );
                            } else if (event.buffer < 45) {
                              bufferBadge = (
                                <span className="buffer-warning-pill">
                                  ⚠️ Tight Connection: {event.buffer}m buffer
                                </span>
                              );
                            } else {
                              bufferBadge = (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  ({event.buffer}m connection window)
                                </span>
                              );
                            }
                          }

                          return (
                            <div key={idx} style={{ display: 'flex', flexDirection: 'column' }}>
                              <div className="timeline-event-item">
                                <div className={`timeline-marker ${isCompleted ? 'timeline-marker-completed' : isCurrent ? 'timeline-marker-current' : ''}`} style={{ borderColor: isDisrupted ? 'var(--coral)' : undefined }}>
                                  {isCompleted && <Check size={10} color="#0f132a" style={{ strokeWidth: 4 }} />}
                                </div>

                                <div 
                                  className="timeline-content-card timeline-event-card-interactive"
                                  style={{ 
                                    borderLeft: isDisrupted ? '4px solid var(--coral)' : isCurrent ? '4px solid var(--blue)' : undefined
                                  }}
                                  onClick={() => {
                                    if (isDisrupted) {
                                      setActiveTab('rescue');
                                    }
                                  }}
                                >
                                  <div className="timeline-time-col">
                                    {new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                      {new Date(event.time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                    </div>
                                  </div>

                                  <div style={{ flexGrow: 1 }}>
                                    <h4 style={{ fontSize: '0.9rem', color: '#fff', margin: '0 0 4px 0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span>{transitIcon}</span>
                                      <span>{event.instruction}</span>
                                    </h4>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                      📍 {event.location}
                                    </span>
                                    {bufferBadge && <div style={{ marginTop: '8px' }}>{bufferBadge}</div>}
                                    <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '6px' }}>
                                      {event.notes}
                                    </p>
                                    {isDisrupted && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px', color: 'var(--coral)', fontSize: '0.75rem', fontWeight: 600 }}>
                                        <AlertTriangle size={12} />
                                        <span>Segment disrupted! Click to view alternative plans.</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {/* Connection transfer line bridge */}
                              {event.buffer !== null && event.buffer !== undefined && (
                                <div className="timeline-connecting-gap">
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span>🔄</span>
                                    <span>Layover transfer connection gap ({event.buffer} min layover)</span>
                                  </div>
                                  {event.buffer < 30 && (
                                    <span style={{ color: 'var(--amber)', fontSize: '0.7rem', fontWeight: 600 }}>
                                      ⚠️ Risky Transfer Window: Ensure immediate transit setup upon arrival.
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="glass-panel">
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Plane size={18} color="var(--mint)" />
                        <span>Transit Segments breakdown</span>
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {activeJourney.legs && activeJourney.legs.map((leg: any, idx: number) => (
                          <div key={idx} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>LEG {idx + 1}: {leg.type.toUpperCase()}</span>
                              <span className={`badge ${leg.status === 'cancelled' ? 'badge-coral' : leg.status === 'delayed' ? 'badge-blue' : 'badge-mint'}`}>
                                {leg.status}
                              </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                              <div>
                                <h4 style={{ fontSize: '1rem', color: '#fff', margin: 0 }}>{leg.origin.split(' ')[0]}</h4>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(leg.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                ➔
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <h4 style={{ fontSize: '1rem', color: '#fff', margin: 0 }}>{leg.destination.split(' ')[0]}</h4>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(leg.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                              <div>
                                <span style={{ color: 'var(--text-muted)', display: 'block' }}>PROVIDER</span>
                                <strong style={{ color: '#fff' }}>{leg.provider}</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', display: 'block' }}>SEAT/GATE</span>
                                <strong style={{ color: '#fff' }}>{leg.gate || 'TBD'}</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', display: 'block' }}>DURATION</span>
                                <strong style={{ color: '#fff' }}>{leg.duration} mins</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', display: 'block' }}>RISK</span>
                                <strong style={{ color: leg.riskScore < 20 ? 'var(--mint)' : 'var(--coral)' }}>{leg.riskScore}%</strong>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* RIGHT COLUMN: SCORE, HEALTH & ACTIONS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Header summary info card */}
                    <div className="glass-panel" style={{ borderLeft: '4px solid var(--blue)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', letterSpacing: '0.05em' }}>CURRENT ACTIVE CAMPAIGN</span>
                      <h2 style={{ fontSize: '1.2rem', margin: '4px 0 10px 0', color: '#fff' }}>{activeJourney.name}</h2>
                      <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span>Budget Cap: <strong>₹{activeJourney.budgetLimit?.toLocaleString()}</strong></span>
                        <span>Travellers: <strong>{activeJourney.passengers}</strong></span>
                      </div>
                    </div>

                    {/* Safe Journey Sharing Card */}
                    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h3 style={{ fontSize: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                        <Share2 size={16} color="var(--mint)" />
                        <span>Safe Itinerary Sharing</span>
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', lineHeight: 1.4, margin: 0 }}>
                        Share your itinerary safely with family or colleagues. Sensitive booking details, seats, prices, and travel preferences are hidden automatically.
                      </p>
                      {shareToken ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--mint)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                              {`${window.location.origin}/?share=${shareToken}`}
                            </span>
                            <button 
                              className="btn btn-secondary" 
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/?share=${shareToken}`);
                                showToast('Link Copied', 'Journey sharing URL copied to clipboard.', 'info');
                              }}
                              style={{ padding: '3px 8px', fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: '#fff', flexShrink: 0 }}
                            >
                              Copy
                            </button>
                          </div>
                          <button 
                            className="btn btn-secondary" 
                            onClick={unshareJourney} 
                            disabled={shareLoading}
                            style={{ padding: '8px', fontSize: '0.8rem', borderColor: 'var(--coral)', color: 'var(--coral)' }}
                          >
                            Disable Sharing Link
                          </button>
                        </div>
                      ) : (
                        <button 
                          className="btn btn-primary" 
                          onClick={shareJourney} 
                          disabled={shareLoading}
                          style={{ padding: '10px', fontSize: '0.8rem', width: '100%', marginTop: '6px' }}
                        >
                          {shareLoading ? 'Generating Link...' : 'Create Secure Share Link'}
                        </button>
                      )}
                    </div>

                    {/* Score SVG Gauge */}
                    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '24px 16px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '14px', letterSpacing: '0.05em' }}>HEALTH SUITABILITY SCORE</span>
                      
                      <div className="radial-score-container">
                        <svg className="radial-score-svg" viewBox="0 0 100 100">
                          {/* Background Track */}
                          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                          {/* Active score indicator */}
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="40" 
                            fill="none" 
                            stroke={activeJourney.journeyScore >= 80 ? 'var(--mint)' : activeJourney.journeyScore >= 50 ? 'var(--blue)' : 'var(--coral)'}
                            strokeWidth="8" 
                            strokeDasharray={`${2 * Math.PI * 40}`}
                            strokeDashoffset={`${2 * Math.PI * 40 * (1 - (activeJourney.journeyScore || 90) / 100)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="radial-score-value">{activeJourney.journeyScore}%</span>
                      </div>

                      <div style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.03)', marginTop: '16px', paddingTop: '12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Connection layover safety:</span>
                          <span style={{ color: '#fff', fontWeight: 600 }}>Normal</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Historical reliability:</span>
                          <span style={{ color: '#fff', fontWeight: 600 }}>Satisfactory</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Access accommodations:</span>
                          <span style={{ color: '#fff', fontWeight: 600 }}>Verified</span>
                        </div>
                      </div>
                    </div>

                    {/* Health Status & Recalculate */}
                    <div className="glass-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>HEALTH TELEMETRY</span>
                        <button 
                          onClick={handleRecalculateTelemetry}
                          className="btn btn-secondary" 
                          style={{ padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Recalculate Telemetry"
                        >
                          <RotateCw size={14} color="var(--mint)" />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        {(() => {
                          const state = activeJourney.journeyHealth || 'HEALTHY';
                          let badgeClass = 'badge-mint';
                          if (state === 'WATCH') badgeClass = 'badge-blue';
                          if (state === 'AT_RISK') badgeClass = 'badge-coral';
                          if (state === 'CRITICAL' || state === 'DISRUPTED') badgeClass = 'badge-coral pulse-element';
                          if (state === 'RECOVERING') badgeClass = 'badge-blue';
                          if (state === 'COMPLETED') badgeClass = 'badge-secondary';

                          return (
                            <span className={`badge ${badgeClass}`} style={{ fontSize: '0.8rem', padding: '6px 12px', fontWeight: 'bold' }}>
                              {state}
                            </span>
                          );
                        })()}
                      </div>

                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4, margin: 0 }}>
                        {activeJourney.healthExplanation || 'All flight buffer metrics are operating within normal tolerances.'}
                      </p>
                    </div>

                    {/* Contextual Action Button */}
                    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>RECOMMENDED NEXT ACTION</span>
                      {(() => {
                        const state = activeJourney.journeyHealth || 'HEALTHY';
                        if (state === 'HEALTHY' || state === 'WATCH') {
                          return (
                            <button 
                              className="btn btn-primary" 
                              onClick={() => setActiveTab('prepare')}
                              style={{ width: '100%', padding: '12px' }}
                            >
                              🎒 Review Packing Checklist
                            </button>
                          );
                        } else if (state === 'AT_RISK' || state === 'CRITICAL') {
                          return (
                            <button 
                              className="btn btn-secondary" 
                              onClick={handleRecalculateTelemetry}
                              style={{ width: '100%', padding: '12px', borderColor: 'var(--coral)', color: 'var(--coral)' }}
                            >
                              🛡️ Inspect Telemetry Risks
                            </button>
                          );
                        } else if (state === 'DISRUPTED') {
                          return (
                            <button 
                              className="btn btn-pulse-rescue" 
                              onClick={() => setActiveTab('rescue')}
                              style={{ width: '100%', padding: '14px', fontWeight: 'bold' }}
                            >
                              🚨 Rebook & Rescue Alternate
                            </button>
                          );
                        } else if (state === 'RECOVERING') {
                          return (
                            <button 
                              className="btn btn-secondary" 
                              onClick={() => setActiveTab('rescue')}
                              style={{ width: '100%', padding: '12px' }}
                            >
                              ⏳ View Recovery Status
                            </button>
                          );
                        } else {
                          return (
                            <button 
                              className="btn btn-primary" 
                              onClick={() => setActiveTab('claims')}
                              style={{ width: '100%', padding: '12px' }}
                            >
                              💰 File Delay Reimbursement Claim
                            </button>
                          );
                        }
                      })()}
                    </div>

                    {/* Telemetry Alerts Hub */}
                    <div className="glass-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '0.9rem', margin: 0, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                          <Bell size={14} color="var(--mint)" />
                          <span>TELEMETRY ALERTS HUB</span>
                        </h3>
                        {notifications.some(n => !n.read) && (
                          <button 
                            onClick={markAllNotificationsRead} 
                            style={{ background: 'none', border: 'none', color: 'var(--mint)', fontSize: '0.75rem', cursor: 'pointer', padding: 0 }}
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                        {notifications.length === 0 ? (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0, textAlign: 'center', padding: '10px' }}>
                            No active telemetry warnings logged.
                          </p>
                        ) : (
                          notifications.map((notif: any) => {
                            const isUnread = !notif.read;
                            const isCritical = notif.severity === 'critical';
                            const isWarning = notif.severity === 'warning';
                            
                            let borderColor = 'rgba(255,255,255,0.05)';
                            let bgColor = 'rgba(255,255,255,0.01)';
                            if (isCritical) {
                              borderColor = 'rgba(244, 63, 94, 0.25)';
                              bgColor = 'rgba(244, 63, 94, 0.03)';
                            } else if (isWarning) {
                              borderColor = 'rgba(245, 158, 11, 0.25)';
                              bgColor = 'rgba(245, 158, 11, 0.03)';
                            }

                            return (
                              <div 
                                key={notif._id} 
                                onClick={() => !notif.read && markNotificationRead(notif._id)}
                                style={{ 
                                  border: `1px solid ${borderColor}`, 
                                  background: bgColor,
                                  borderRadius: 'var(--radius-sm)', 
                                  padding: '10px',
                                  position: 'relative',
                                  cursor: notif.read ? 'default' : 'pointer'
                                }}
                                title={notif.read ? undefined : "Mark as read"}
                              >
                                {isUnread && (
                                  <div style={{ 
                                    position: 'absolute', top: '10px', right: '10px', 
                                    width: '6px', height: '6px', borderRadius: '50%', 
                                    background: isCritical ? 'var(--coral)' : isWarning ? 'var(--amber)' : 'var(--blue)' 
                                  }} />
                                )}
                                <h4 style={{ 
                                  margin: '0 0 4px 0', fontSize: '0.8rem', 
                                  color: isCritical ? 'var(--coral)' : isWarning ? 'var(--amber)' : '#fff',
                                  fontWeight: 600 
                                }}>
                                  {notif.title}
                                </h4>
                                <p style={{ margin: '0 0 6px 0', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                                  {notif.message}
                                </p>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Disruption Simulator Sandbox Panel */}
                    <div className="glass-panel" style={{ background: 'rgba(244, 63, 94, 0.03)', border: '1px solid rgba(244, 63, 94, 0.1)' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--coral)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>DISRUPTION SANDBOX</span>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.4, margin: '0 0 12px 0' }}>
                        Simulate a disruption (e.g. flight cancellation) on your active leg to test how health drops and rebooking alternatives score.
                      </p>
                      {activeJourney.status !== 'disrupted' && (
                        <button className="btn btn-alert" onClick={simulateDisruption} style={{ width: '100%', padding: '10px' }}>
                          Simulate Cancel Active Leg
                        </button>
                      )}
                    </div>

                  </div>

                </div>
              )
            )}

            {/* RESCUE / RECOVERY CENTER */}
            {activeTab === 'rescue' && (() => {
              const filteredAlternatives = alternatives.filter(alt => {
                // 1. Budget compliance
                if (alt.price > rescueMaxBudget) return false;
                // 2. Transfer compliance
                if (!rescueAllowTransfers && alt.transfers > 0) return false;
                // 3. Deadline compliance
                if (!rescueRelaxDeadline && !alt.deadlineCompliance) return false;
                return true;
              });

              return !activeJourney ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', maxWidth: '600px', margin: '40px auto' }}>
                  <AlertTriangle size={48} color="var(--text-muted)" style={{ marginBottom: '16px', margin: '0 auto' }} />
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No Active Journey Selected</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                    Configure and select a travel campaign in the <strong>PLAN</strong> tab first to access the Rescue Center.
                  </p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('plan')}>
                    Go to Plan Tab
                  </button>
                </div>
              ) : (
                <div>
                  {!activeDisruption ? (
                    <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
                      <CheckCircle size={48} color="var(--mint)" style={{ marginBottom: '16px', margin: '0 auto' }} />
                      <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Itinerary Fully Secure</h2>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 20px' }}>
                        No disruptions or cancellations have been reported for your active travel plans.
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      
                      {/* Quiet Header banner */}
                      <div className="glass-panel" style={{ background: 'rgba(244,63,94,0.02)', border: '1px solid rgba(244,63,94,0.15)', padding: '20px 24px', borderRadius: 'var(--radius-md)' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--coral)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Alert Dispatcher</span>
                        <h2 style={{ fontSize: '1.6rem', color: '#fff', fontWeight: 700, marginTop: '4px', marginBottom: '8px' }}>
                          Your journey has been disrupted.
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '600px', margin: 0, lineHeight: 1.4 }}>
                          We have detected a disruption affecting your active itinerary. Review the details below and select a recovery plan to protect your journey.
                        </p>
                      </div>

                      {/* Main Layout Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2.5fr', gap: '24px' }}>
                        
                        {/* LEFT COLUMN: WHAT HAPPENED & WHAT IT AFFECTS */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                          
                          {/* 1. WHAT HAPPENED */}
                          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--coral)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                              <AlertCircle size={18} />
                              <span>WHAT HAPPENED?</span>
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="badge badge-coral" style={{ textTransform: 'uppercase' }}>
                                  {activeDisruption.type || 'Disruption'}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  Source: {activeDisruption.source || 'telemetry'}
                                </span>
                              </div>
                              <h4 style={{ fontSize: '1.1rem', color: '#fff', fontWeight: 600, margin: '4px 0 0' }}>
                                Impacting segment: {activeJourney.legs?.[0]?.carrier || 'Active Segment'}
                              </h4>
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.4, margin: '8px 0 0' }}>
                                {activeDisruption.description}
                              </p>
                            </div>
                          </div>

                          {/* 2. WHAT IT AFFECTS */}
                          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffb020', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                              <Clock size={18} />
                              <span>WHAT IT AFFECTS?</span>
                            </h3>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
                              <div style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>AFFECTED SEGMENT</span>
                                <strong style={{ color: '#fff' }}>{activeJourney.legs?.[0]?.origin} ➔ {activeJourney.legs?.[0]?.destination}</strong>
                              </div>

                              <div style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>DOWNSTREAM IMPACT</span>
                                <strong style={{ color: '#fff' }}>
                                  {activeJourney.legs && activeJourney.legs.length > 1 
                                    ? `${activeJourney.legs.length - 1} downstream segment(s) compromised` 
                                    : 'No downstream segments'
                                  }
                                </strong>
                              </div>

                              <div style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>CONNECTION FEASIBILITY</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--coral)', fontWeight: 600 }}>
                                  <AlertCircle size={14} /> Broken (Buffer &lt; 15 mins)
                                </span>
                              </div>

                              <div>
                                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>ARRIVAL DEADLINE</span>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                                  <span style={{ color: 'var(--text-secondary)' }}>Target Arrival:</span>
                                  <span style={{ color: '#fff', fontWeight: 600 }}>{new Date(activeJourney.arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* RECOVERY PREFERENCES FILTER PANEL */}
                          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                              <Search size={16} color="var(--mint)" />
                              <span>Recovery Filter Matrices</span>
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                              
                              <div className="form-group" style={{ marginBottom: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                  <label className="form-label" style={{ fontSize: '0.75rem', margin: 0 }}>Cost Limit: ₹{rescueMaxBudget.toLocaleString()}</label>
                                </div>
                                <input 
                                  type="range" 
                                  min={2000} 
                                  max={50000} 
                                  step={1000}
                                  value={rescueMaxBudget} 
                                  onChange={(e) => setRescueMaxBudget(Number(e.target.value))} 
                                  style={{ width: '100%', accentColor: 'var(--mint)' }}
                                />
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }} htmlFor="allowTransfers">Allow Layover Connections</label>
                                <input 
                                  id="allowTransfers"
                                  type="checkbox" 
                                  checked={rescueAllowTransfers}
                                  onChange={(e) => setRescueAllowTransfers(e.target.checked)}
                                  style={{ accentColor: 'var(--mint)', width: '16px', height: '16px', cursor: 'pointer' }}
                                />
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }} htmlFor="relaxDeadline">Relax Target Deadline</label>
                                <input 
                                  id="relaxDeadline"
                                  type="checkbox" 
                                  checked={rescueRelaxDeadline}
                                  onChange={(e) => setRescueRelaxDeadline(e.target.checked)}
                                  style={{ accentColor: 'var(--mint)', width: '16px', height: '16px', cursor: 'pointer' }}
                                />
                              </div>

                            </div>
                          </div>

                        </div>

                        {/* RIGHT COLUMN: SEARCH PROGRESS, SELECTOR, DETAIL & RECOMMENDATION */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                          
                          {/* 3. WHAT WE FOUND (SEARCH PROGRESS OR RESULTS) */}
                          {isLocalSearching ? (
                            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '40px 30px', justifyContent: 'center' }}>
                              <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                                <RotateCw className="glow-mint-dot" size={36} color="var(--mint)" style={{ animation: 'spin 2s linear infinite' }} />
                                <h3 style={{ fontSize: '1.2rem', marginTop: '16px', color: '#fff' }}>Scanning Recovery Corridor...</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Locating multimodal connections and assessing real-time capacity.</p>
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '320px', margin: '0 auto', width: '100%' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                                  <span style={{ color: localSearchStep >= 1 ? 'var(--mint)' : 'var(--text-muted)' }}>
                                    {localSearchStep >= 1 ? '✓' : '○'}
                                  </span>
                                  <span style={{ color: localSearchStep === 1 ? '#fff' : 'var(--text-secondary)' }}>Understanding disruption ✓</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                                  <span style={{ color: localSearchStep >= 2 ? 'var(--mint)' : localSearchStep === 1 ? '●' : 'var(--text-muted)' }}>
                                    {localSearchStep >= 2 ? '✓' : localSearchStep === 1 ? '●' : '○'}
                                  </span>
                                  <span style={{ color: localSearchStep === 2 ? '#fff' : 'var(--text-secondary)' }}>Checking connections {localSearchStep === 2 ? '●' : localSearchStep > 2 ? '✓' : '○'}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                                  <span style={{ color: localSearchStep >= 3 ? 'var(--mint)' : localSearchStep === 2 ? '●' : 'var(--text-muted)' }}>
                                    {localSearchStep >= 3 ? '✓' : localSearchStep === 2 ? '●' : '○'}
                                  </span>
                                  <span style={{ color: localSearchStep === 3 ? '#fff' : 'var(--text-secondary)' }}>Searching alternatives {localSearchStep === 3 ? '●' : localSearchStep > 3 ? '✓' : '○'}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                                  <span style={{ color: localSearchStep >= 4 ? 'var(--mint)' : localSearchStep === 3 ? '●' : 'var(--text-muted)' }}>
                                    {localSearchStep >= 4 ? '✓' : localSearchStep === 3 ? '●' : '○'}
                                  </span>
                                  <span style={{ color: localSearchStep === 4 ? '#fff' : 'var(--text-secondary)' }}>Comparing journeys {localSearchStep === 4 ? '●' : localSearchStep > 4 ? '✓' : '○'}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                                  <span style={{ color: localSearchStep >= 5 ? 'var(--mint)' : localSearchStep === 4 ? '●' : 'var(--text-muted)' }}>
                                    {localSearchStep >= 5 ? '✓' : localSearchStep === 4 ? '●' : '○'}
                                  </span>
                                  <span style={{ color: localSearchStep === 5 ? '#fff' : 'var(--text-secondary)' }}>Finding best recovery {localSearchStep === 5 ? '●' : localSearchStep > 5 ? '✓' : '○'}</span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              
                              {/* WHAT WE FOUND CONTAINER */}
                              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--mint)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                                    <Sparkles size={18} />
                                    <span>WHAT WE FOUND?</span>
                                  </h3>
                                  <span className={`badge ${searchMetadataMode === 'LIVE' ? 'badge-mint' : 'badge-blue'}`} style={{ fontSize: '0.7rem' }}>
                                    {searchMetadataMode}
                                  </span>
                                </div>

                                {/* No Recovery found state */}
                                {filteredAlternatives.length === 0 ? (
                                  <div style={{ padding: '24px 10px', textAlign: 'center' }}>
                                    <AlertTriangle size={36} color="var(--coral)" style={{ marginBottom: '12px', marginLeft: 'auto', marginRight: 'auto' }} />
                                    <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '8px' }}>No viable recovery journeys found</h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto 16px', lineHeight: 1.4 }}>
                                      All available routes were filtered out because they exceed your cost limit (₹{rescueMaxBudget}) or require connection layovers.
                                    </p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                                      <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setRescueMaxBudget(50000)}>
                                        Increase Budget Limit
                                      </button>
                                      <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setRescueAllowTransfers(true)}>
                                        Allow Transfers
                                      </button>
                                      <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }} onClick={() => setRescueRelaxDeadline(true)}>
                                        Relax Target Deadline
                                      </button>
                                      <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '6px 12px', width: '100%', marginTop: '8px' }} onClick={() => { setRescueMaxBudget(35000); setRescueAllowTransfers(true); setRescueRelaxDeadline(true); triggerRecoverySearch(); }}>
                                        Reset preferences &amp; Search again
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    {/* Category Grid list / Selector */}
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                                      CHOOSE RANKING DOMAIN
                                    </span>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
                                      {rescueCategories.map(cat => {
                                        const hasCat = alternatives.some(alt => alt.recommendationCategory === cat.id);
                                        const isSelected = selectedRescueCategory === cat.id;

                                        return (
                                          <button 
                                            key={cat.id}
                                            disabled={!hasCat}
                                            onClick={() => setSelectedRescueCategory(cat.id)}
                                            style={{ 
                                              background: isSelected ? 'var(--mint)' : 'rgba(255,255,255,0.02)',
                                              border: isSelected ? '1px solid var(--mint)' : '1px solid var(--border-color)',
                                              color: isSelected ? 'var(--bg-dark)' : '#fff',
                                              padding: '10px 4px',
                                              borderRadius: 'var(--radius-sm)',
                                              fontSize: '0.72rem',
                                              fontWeight: 600,
                                              cursor: 'pointer',
                                              transition: 'all 0.2s',
                                              opacity: hasCat ? 1 : 0.25
                                            }}
                                          >
                                            {cat.label.split(' ')[1]}
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {/* Current selected option details */}
                                    {(() => {
                                      const plan = filteredAlternatives.find((alt: any) => alt.recommendationCategory === selectedRescueCategory) || filteredAlternatives[0];
                                      if (!plan) return null;

                                      return (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                                          
                                          {/* Plan summary line */}
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                              <span className="badge badge-mint" style={{ background: 'var(--mint-glow)', color: 'var(--mint)', textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                                {plan.recommendationCategory.replace('_', ' ')}
                                              </span>
                                              <h4 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 700, margin: '4px 0 0' }}>
                                                {plan.transport}
                                              </h4>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RECOVERY FARE</span>
                                              <div style={{ color: '#fff', fontWeight: 800, fontSize: '1.3rem' }}>₹{plan.price.toLocaleString()}</div>
                                            </div>
                                          </div>

                                          {/* Scoring & Metadata grid */}
                                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                                            <div style={{ textAlign: 'center' }}>
                                              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>SCORE</span>
                                              <strong style={{ color: 'var(--mint)', fontSize: '0.95rem' }}>{plan.score}/100</strong>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>RISK</span>
                                              <strong style={{ color: plan.risk < 15 ? 'var(--mint)' : plan.risk < 30 ? '#ffb020' : 'var(--coral)', fontSize: '0.95rem' }}>
                                                {plan.risk < 15 ? 'LOW' : plan.risk < 30 ? 'MEDIUM' : 'HIGH'}
                                              </strong>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>COMFORT</span>
                                              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>{plan.comfort}</strong>
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>TRANSFERS</span>
                                              <strong style={{ color: '#fff', fontSize: '0.95rem' }}>{plan.transfers}</strong>
                                            </div>
                                          </div>

                                          {/* Why Recommended description */}
                                          <div style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.1)', padding: '12px 14px', borderRadius: 'var(--radius-sm)' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--mint)', display: 'block', marginBottom: '6px' }}>WHY WE RECOMMEND:</span>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 10px', lineHeight: 1.4 }}>
                                              {plan.recommendationExplanation || plan.reason}
                                            </p>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span style={{ color: plan.budgetCompliance ? 'var(--mint)' : 'var(--coral)' }}>{plan.budgetCompliance ? '✓' : '✗'}</span>
                                                <span>{plan.budgetCompliance ? 'Within budget' : 'Exceeds budget limit'}</span>
                                              </div>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span style={{ color: plan.deadlineCompliance ? 'var(--mint)' : 'var(--coral)' }}>{plan.deadlineCompliance ? '✓' : '✗'}</span>
                                                <span>{plan.deadlineCompliance ? 'Before deadline' : 'Arrives past deadline'}</span>
                                              </div>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span style={{ color: plan.risk < 20 ? 'var(--mint)' : 'var(--coral)' }}>{plan.risk < 20 ? '✓' : '✗'}</span>
                                                <span>{plan.risk < 20 ? 'Safe connection buffer' : 'Tight connection window'}</span>
                                              </div>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span style={{ color: plan.transfers < 2 ? 'var(--mint)' : 'var(--coral)' }}>{plan.transfers < 2 ? '✓' : '✗'}</span>
                                                <span>{plan.transfers < 2 ? 'Fewer transfers' : 'Multiple connection transits'}</span>
                                              </div>
                                            </div>
                                          </div>

                                          {/* Timeline Segments */}
                                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>PROPOSED RECOVERY PATHWAY</span>
                                            
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0px', paddingLeft: '8px', borderLeft: '2px solid rgba(255,255,255,0.05)' }}>
                                              {plan.legs && plan.legs.map((leg: any, idx: number) => {
                                                const dep = new Date(leg.departureTime || leg.departure);
                                                const arr = new Date(leg.arrivalTime || leg.arrival);
                                                
                                                return (
                                                  <div key={leg._id || idx} style={{ position: 'relative', paddingBottom: idx === plan.legs.length - 1 ? 0 : '16px', paddingLeft: '14px' }}>
                                                    {/* Node dot indicator */}
                                                    <span style={{ 
                                                      position: 'absolute', 
                                                      left: '-13px', 
                                                      top: '4px', 
                                                      width: '8px', 
                                                      height: '8px', 
                                                      borderRadius: '50%', 
                                                      background: leg.type === 'flight' ? 'var(--mint)' : leg.type === 'train' ? 'var(--blue)' : '#ffb020'
                                                    }} />
                                                    
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                      <div>
                                                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.85rem' }}>
                                                          {leg.type.toUpperCase()}: {leg.carrier || leg.provider} ({leg.id || 'N/A'})
                                                        </div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                                          {leg.origin} ➔ {leg.destination}
                                                        </div>
                                                      </div>
                                                      <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                        <div>Dep: {dep.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                                        <div>Arr: {arr.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                                      </div>
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>

                                          {/* MAP ROUTING VISUALIZER */}
                                          {renderRoutingMap()}

                                          {/* SELECT / REBOOK BUTTON */}
                                          <button 
                                            className="btn btn-primary" 
                                            onClick={() => acceptAlternative(plan._id)} 
                                            style={{ 
                                              width: '100%', 
                                              padding: '14px', 
                                              fontSize: '0.95rem', 
                                              background: 'var(--mint)', 
                                              color: 'var(--bg-dark)',
                                              boxShadow: '0 4px 12px var(--mint-glow)',
                                              fontWeight: 700
                                            }}
                                          >
                                            Protect My Journey
                                          </button>

                                        </div>
                                      );
                                    })()}
                                  </div>
                                )}

                              </div>

                            </div>
                          )}

                        </div>

                      </div>

                    </div>
                  )}
                </div>
              );
            })()}

            {/* CLAIMS CENTER PHASE */}
            {activeTab === 'claims' && (
              !activeJourney ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', maxWidth: '600px', margin: '40px auto' }}>
                  <FileText size={48} color="var(--text-muted)" style={{ marginBottom: '16px', margin: '0 auto' }} />
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No Active Journey Selected</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                    Configure and select a travel campaign in the <strong>PLAN</strong> tab first to draft claims and generate letters.
                  </p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('plan')}>
                    Go to Plan Tab
                  </button>
                </div>
              ) : (
                <div className="responsive-grid-auto-fit-300">
                  
                  {/* Form generator parameters */}
                  <div className="glass-panel">
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={18} color="var(--mint)" />
                      <span>Claims Assistant</span>
                    </h2>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: 1.4 }}>
                      If you experienced cancellations or connection failures on this travel campaign, our AI assistant drafts regulatory claims automatically.
                    </p>

                    <div className="form-group">
                      <label className="form-label">Compensation Protocol</label>
                      <select 
                        className="form-input" 
                        value={claimType} 
                        onChange={(e) => setClaimType(e.target.value)}
                        style={{ background: 'var(--bg-panel)', color: '#fff', border: '1px solid var(--border-color)' }}
                      >
                        <option value="EU261 Flight Cancellation Compensation">EU261 Flight Cancellation Compensation</option>
                        <option value="Corporate Travel Insurance Reimbursement">Corporate Travel Insurance Reimbursement</option>
                        <option value="DGCA Passenger Delay Compensation Letter">DGCA Passenger Delay Compensation Letter</option>
                      </select>
                    </div>

                    <button className="btn btn-primary" onClick={generateClaim} disabled={claimLoading} style={{ width: '100%', marginTop: '10px' }}>
                      {claimLoading ? 'Drafting claim...' : 'Generate Claim Letter'}
                    </button>
                  </div>

                  {/* Claim output letter display */}
                  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={18} color="var(--mint)" />
                      <span>Generated Claim Document</span>
                    </h2>

                    {claimLetter ? (
                      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <textarea
                          value={claimLetter}
                          onChange={(e) => setClaimLetter(e.target.value)}
                          style={{
                            width: '100%', minHeight: '300px', flexGrow: 1, 
                            background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)', padding: '16px', borderRadius: 'var(--radius-sm)',
                            fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.5, resize: 'none'
                          }}
                        />
                        <button className="btn btn-secondary" onClick={() => {
                          navigator.clipboard.writeText(claimLetter);
                          alert('Claim letter copied to clipboard!');
                        }} style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <Download size={14} />
                          <span>Copy Draft Letter</span>
                        </button>
                      </div>
                    ) : (
                      <div style={{ border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '40px', textAlign: 'center', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                        <FileText size={32} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No claim generated yet. Click generate on the left pane.</p>
                      </div>
                    )}
                  </div>

                </div>
              )
            )}

            {/* SHARED VIEW PHASE - PUBLIC GUEST DASHBOARD */}
            {activeTab === ('shared' as any) && sharedJourneyData && (
              <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
                <div className="glass-panel" style={{ borderLeft: '4px solid var(--mint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--mint)', display: 'block', letterSpacing: '0.05em', fontWeight: 600 }}>SHARED ITINERARY (READ-ONLY)</span>
                    <h2 style={{ fontSize: '1.4rem', margin: '4px 0 2px 0', color: '#fff' }}>{sharedJourneyData.name}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                      Campaign track: <strong>{sharedJourneyData.origin}</strong> ➔ <strong>{sharedJourneyData.destination}</strong>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>CAMPAIGN STATUS</span>
                    <span className={`badge ${sharedJourneyData.status === 'disrupted' ? 'badge-coral' : sharedJourneyData.status === 'recovering' ? 'badge-blue' : 'badge-mint'}`} style={{ fontSize: '0.85rem', textTransform: 'uppercase', padding: '6px 12px', marginTop: '4px', display: 'inline-block' }}>
                      {sharedJourneyData.status}
                    </span>
                  </div>
                </div>

                {/* Disruption Alert inside Shared View */}
                {sharedJourneyData.disruptions && sharedJourneyData.disruptions.length > 0 && (
                  <div className="glass-panel" style={{ borderLeft: '4px solid var(--coral)', background: 'rgba(244, 63, 94, 0.03)', padding: '20px' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--coral)', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertTriangle size={18} />
                      <span>Active Telemetry Disruption Warning</span>
                    </h3>
                    {sharedJourneyData.disruptions.map((d: any, idx: number) => (
                      <p key={idx} style={{ margin: '4px 0', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        <strong>{d.type.toUpperCase()}:</strong> {d.description} (Severity: <span style={{ color: 'var(--coral)' }}>{d.severity}</span>)
                      </p>
                    ))}
                  </div>
                )}

                {/* Shared Timeline list */}
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Compass size={18} color="var(--mint)" />
                    <span>Travel Legs & Timeline</span>
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {sharedJourneyData.segments && sharedJourneyData.segments.map((seg: any, idx: number) => (
                      <div key={idx} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>LEG {idx + 1}: {seg.type.toUpperCase()}</span>
                          <span className={`badge ${seg.status === 'cancelled' ? 'badge-coral' : seg.status === 'delayed' ? 'badge-blue' : 'badge-mint'}`}>
                            {seg.status}
                          </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.5fr', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                          <div>
                            <h4 style={{ fontSize: '1rem', color: '#fff', margin: 0 }}>{seg.origin}</h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(seg.departure).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>➔</div>
                          <div style={{ textAlign: 'right' }}>
                            <h4 style={{ fontSize: '1rem', color: '#fff', margin: 0 }}>{seg.destination}</h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(seg.arrival).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block' }}>PROVIDER</span>
                            <strong style={{ color: '#fff' }}>{seg.provider}</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block' }}>GATE/PLATFORM</span>
                            <strong style={{ color: '#fff' }}>{seg.platformOrGate || 'TBD'}</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '12px' }}>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => {
                      window.history.pushState({}, '', '/');
                      window.location.reload();
                    }}
                    style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                  >
                    Go to Login / Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Simulation Sandbox Drawer */}
      <div className={`sandbox-drawer ${isSandboxOpen ? 'open' : ''}`}>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
                <Sparkles size={20} color="var(--amber)" />
                <span>Simulation Sandbox</span>
              </h2>
              <button 
                onClick={() => setIsSandboxOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                ✕
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: 1.4 }}>
              Inject a simulated disruption scenario into your active journey. You can customize the status and the description.
            </p>

            <div className="form-group">
              <label className="form-label">Disruption Type</label>
              <select 
                className="form-input" 
                value={sandboxType} 
                onChange={(e) => {
                  const type = e.target.value as any;
                  setSandboxType(type);
                  if (type === 'cancellation') {
                    setSandboxDescription('Flight cancelled due to severe blizzard and whiteout warnings.');
                  } else if (type === 'delay') {
                    setSandboxDescription('Delayed by 240 minutes due to technical engine maintenance checks.');
                  } else if (type === 'gate_change') {
                    setSandboxDescription('Gate/Platform allocation changed due to terminal scheduling conflicts.');
                  } else if (type === 'weather_warning') {
                    setSandboxDescription('Severe weather warning alert active along routing sectors.');
                  } else if (type === 'boarding_reminder') {
                    setSandboxDescription('Simulated boarding announcement: boarding call now active.');
                  } else {
                    setSandboxDescription('Simulated departure reminder alert: pre-trip check-in open.');
                  }
                }}
                style={{ background: '#070913', color: '#fff', border: '1px solid var(--border-color)' }}
              >
                <option value="cancellation">❌ Cancellation</option>
                <option value="delay">⚠️ Delay</option>
                <option value="gate_change">🚪 Gate/Platform Change</option>
                <option value="weather_warning">⛈️ Weather Warning</option>
                <option value="boarding_reminder">📢 Boarding Reminder</option>
                <option value="departure_reminder">⏰ Departure Reminder</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preset Templates</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[
                  { label: 'Blizzard', type: 'cancellation', desc: 'Flight cancelled due to severe blizzard and whiteout warnings.' },
                  { label: 'Crew Strike', type: 'cancellation', desc: 'Inbound crew union strike has grounded all carrier departures.' },
                  { label: 'ATC Congestion', type: 'delay', desc: 'Heavy airport taxiway construction has forced a 180-minute ground delay program.' },
                  { label: 'Engine Malfunction', type: 'delay', desc: 'Mechanical inspection of hydraulic systems has delayed departure by 4 hours.' },
                  { label: 'Platform Swap', type: 'gate_change', desc: 'Transit scheduling swap requires incoming departures to relocate platforms.' },
                  { label: 'Blizzard Alert', type: 'weather_warning', desc: 'Severe blizzard warning advisory active along northern sectors.' }
                ].map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                    onClick={() => {
                      setSandboxType(tmpl.type as any);
                      setSandboxDescription(tmpl.desc);
                    }}
                  >
                    {tmpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Disruption Details</label>
              <textarea 
                className="form-input" 
                value={sandboxDescription} 
                onChange={(e) => setSandboxDescription(e.target.value)}
                style={{ minHeight: '120px', background: '#070913', color: '#fff', border: '1px solid var(--border-color)', resize: 'none', fontSize: '0.85rem' }}
                placeholder="Enter details about the disruption..."
              />
            </div>
          </div>

          <div>
            <button 
              className="btn btn-primary" 
              onClick={injectSandboxDisruption}
              style={{ width: '100%', padding: '12px' }}
              disabled={!activeJourney || (activeJourney.legs?.length ?? 0) === 0}
            >
              🚀 Inject Disruption
            </button>
            {!activeJourney && (
              <p style={{ color: 'var(--coral)', fontSize: '0.75rem', marginTop: '8px', textAlign: 'center' }}>
                Please select or create an active journey first.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Modern footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', background: 'rgba(7, 9, 19, 0.9)', padding: '20px 24px', textAlign: 'center', marginTop: 'auto' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          SojournShield Travel Protection Technologies Inc. | Proactive Recovery Node Active
        </p>
      </footer>

      {/* Toast Center Container */}
      <div 
        style={{ 
          position: 'fixed', 
          top: '24px', 
          right: '24px', 
          zIndex: 9999, 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '12px', 
          maxWidth: '360px', 
          width: '100%' 
        }}
      >
        {toasts.map(toast => {
          let accentColor = 'var(--mint)';
          if (toast.severity === 'critical') {
            accentColor = 'var(--coral)';
          } else if (toast.severity === 'warning') {
            accentColor = 'var(--amber)';
          }
          return (
            <div 
              key={toast.id} 
              className="glass-panel" 
              style={{ 
                margin: 0, 
                padding: '16px', 
                borderLeft: `4px solid ${accentColor}`, 
                background: 'rgba(10, 15, 30, 0.95)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
                animation: 'slide-in-right 0.3s ease-out',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}
            >
              <div style={{ flexGrow: 1 }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: '#fff', fontWeight: 600 }}>{toast.title}</h4>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{toast.message}</p>
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
}
