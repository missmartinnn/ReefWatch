'use client';

import { useEffect, useState } from 'react';
import { auth, db, storage } from '../../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('../../components/Map'), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-800 animate-pulse rounded-xl flex items-center justify-center text-yellow-400 font-bold">Loading Satellite Uplink...</div>
});

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sightings, setSightings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  // Form State
  const [species, setSpecies] = useState('Leatherback Turtle');
  const [status, setStatus] = useState('Healthy');
  const [locationName, setLocationName] = useState(''); // Human readable address
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSighting, setActiveSighting] = useState(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setLoading(false);
      } else {
        router.push('/login');
      }
    });

    const q = query(collection(db, 'sightings'), orderBy('createdAt', 'desc'));
    const unsubscribeDB = onSnapshot(q, (querySnapshot) => {
      const sightingsData = [];
      querySnapshot.forEach((doc) => {
        sightingsData.push({ id: doc.id, ...doc.data() });
      });
      setSightings(sightingsData);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeDB();
    };
  }, [router]);

  // NEW: Reverse Geocoding via Nominatim
  const getGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setLat(latitude);
        setLng(longitude);

        // Fetch Human-Readable Address
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          setLocationName(data.display_name.split(',').slice(0, 3).join(',')); // Just the first few parts of the address
        } catch (error) {
          setLocationName('GPS Coordinates Fetched');
        }
      }, () => alert("Could not get location."));
    }
  };

 const handleSightingSubmit = async (e) => {
    e.preventDefault();
    
    // NEW LOGIC: Require AT LEAST a text description OR GPS
    if (!locationName && (!lat || !lng)) {
      alert("⚠️ Please provide a location description or use the Auto-GPS.");
      return;
    }

    setIsSubmitting(true);
    let imageUrl = '';
    
    try {
      if (imageFile) {
        const storageRef = ref(storage, `sightings/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      await addDoc(collection(db, 'sightings'), {
        species,
        status,
        locationName: locationName || 'Location not specified',
        // If they didn't use GPS, save as null so the map ignores it safely
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
        imageUrl,
        observerEmail: user.email,
        createdAt: serverTimestamp(),
      });

      setIsModalOpen(false);
      // Reset form
      setLat(''); setLng(''); setLocationName(''); setImageFile(null);
    } catch (error) {
      alert("Error: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate();
    return date.toLocaleDateString() + ' • ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-yellow-400 font-bold tracking-widest uppercase">Initializing...</div>;

  return (
    <main className="min-h-screen bg-slate-900 text-slate-200 flex flex-col font-sans relative">
      
      {/* Glassmorphism Header */}
      <header className="sticky top-0 z-40 flex justify-between items-center p-4 md:px-6 bg-slate-900/80 backdrop-blur-md border-b border-slate-700 shadow-sm">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200 tracking-tight">ReefWatch</h1>
          <p className="text-xs md:text-sm font-medium text-slate-400 truncate max-w-[150px] md:max-w-none">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-xs md:text-sm transition-all">
          Sign Out
        </button>
      </header>

      {/* Responsive Layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 md:p-6 lg:h-[calc(100vh-80px)]">
        
        {/* Left Sidebar */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4 lg:h-full order-last lg:order-first">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-extrabold py-4 rounded-xl uppercase tracking-wider text-sm md:text-base transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] flex-shrink-0"
          >
            + Log New Sighting
          </button>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 pb-10 lg:pb-0">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-700 pb-2 sticky top-0 bg-slate-900 z-10 pt-2">Recent Field Reports</h2>
            {sightings.map((s) => (
              <div 
                key={s.id} 
                // NEW: Click handler that sets the active sighting if coordinates exist
                onClick={() => {
                  if (s.lat && s.lng) {
                    setActiveSighting({ lat: s.lat, lng: s.lng });
                  }
                }}
                // NEW: Added cursor-pointer and hover background effect if it has GPS data
                className={`p-4 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 border-l-4 transition-all hover:-translate-y-1 ${s.lat ? 'cursor-pointer hover:bg-slate-700/80' : 'opacity-80'} ${s.status === 'Hazard' || s.status === 'Dead' ? 'border-l-red-500' : 'border-l-emerald-400'}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-white text-base md:text-lg">{s.species}</h3>
                  <span className="text-[10px] md:text-xs text-slate-400 font-mono mt-1">{formatTime(s.createdAt)}</span>
                </div>
                {s.imageUrl && <img src={s.imageUrl} className="w-full h-32 object-cover rounded-lg mb-2 border border-slate-600" />}
                <p className="text-xs text-slate-400 mb-2 truncate">
                  {s.lat ? '📍 ' : '📝 '} 
                  {s.locationName || 'Coastal Area'}
                </p>
                <span className={`inline-block px-2 py-1 text-[10px] md:text-xs font-bold rounded-md uppercase tracking-wider ${s.status === 'Hazard' || s.status === 'Dead' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  Status: {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Area: Map */}
        <div className="w-full lg:w-2/3 h-[400px] lg:h-[calc(100vh-120px)] min-h-[400px] bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-2xl relative order-first lg:order-last z-0">
          <MapComponent sightings={sightings} activeSighting={activeSighting} />
        </div>
      </div>

      {/* Sighting Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-700 p-6 md:p-8 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">✕</button>
            <h2 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200 mb-6 uppercase tracking-tight">New Observation</h2>
            
            <form onSubmit={handleSightingSubmit} className="space-y-5">
              
              {/* 1. Sleek Mobile-Native Image Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Upload Evidence</label>
                {/* We hide the actual input and style the label to act as the button */}
                <label className="cursor-pointer w-full flex flex-col items-center justify-center p-4 bg-slate-800/50 hover:bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl transition-all">
                  <span className="text-2xl mb-2">📸</span>
                  <span className="text-sm text-slate-300 font-bold">
                    {imageFile ? imageFile.name : 'Tap to open Camera or Gallery'}
                  </span>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={(e) => setImageFile(e.target.files[0])} 
                  />
                </label>
              </div>

              {/* Species & Status Dropdowns */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Species</label>
                  <select value={species} onChange={(e) => setSpecies(e.target.value)} className="w-full p-3 bg-slate-800 text-white rounded-xl border border-slate-600 focus:ring-2 focus:ring-blue-500 outline-none appearance-none text-sm">
                    <option>Leatherback Turtle</option>
                    <option>Dolphin</option>
                    <option>Beached Whale</option>
                    <option>Fishing Net</option>
                    <option>Plastic Debris</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full p-3 bg-slate-800 text-white rounded-xl border border-slate-600 focus:ring-2 focus:ring-blue-500 outline-none appearance-none text-sm">
                    <option>Healthy</option>
                    <option>Injured</option>
                    <option>Dead</option>
                    <option>Hazard</option>
                  </select>
                </div>
              </div>

              {/* Text Location (Required if no GPS) */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Location Description</label>
                <input 
                  type="text" 
                  value={locationName} 
                  onChange={(e) => setLocationName(e.target.value)} 
                  placeholder="e.g. Thinker's Village Beach" 
                  className="w-full p-3 bg-slate-800 text-white rounded-xl border border-slate-600 focus:ring-2 focus:ring-blue-500 placeholder-slate-500 text-sm" 
                />
              </div>

              {/* Optional GPS */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Precise Coordinates</label>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-slate-800 px-2 py-1 rounded">Optional</span>
                </div>
                <button 
                  type="button" 
                  onClick={getGPS} 
                  className={`w-full py-3 rounded-xl text-sm font-bold transition-all border flex items-center justify-center gap-2 ${lat ? 'bg-emerald-900/30 text-emerald-400 border-emerald-500/50' : 'bg-slate-800 hover:bg-slate-700 text-blue-400 border-blue-900/50'}`}
                >
                  {lat ? `📍 Coordinates Locked (${lat.toFixed(2)}, ${lng.toFixed(2)})` : '📍 Tap if currently at the location'}
                </button>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black py-4 rounded-xl uppercase tracking-wider mt-6 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all">
                {isSubmitting ? 'Transmitting...' : 'Submit Report'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}