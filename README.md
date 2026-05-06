# 🌊 ReefWatch: Citizen Science for Coastal Stewardship

**ReefWatch** is a high-contrast, mobile-first geospatial portal designed to bridge the gap between coastal communities and marine conservation researchers. 

Inspired by the coastal community of **Thinker's Village, Liberia**, this platform empowers local citizens to log marine life sightings, track endangered species migration, and report ecological hazards in real-time.

---

## 📖 The Vision
In many West African coastal communities, there is a disconnect between local knowledge and formal marine data. ReefWatch was born from a personal mission to ensure that information saves lives—both marine and human. By turning every beachgoer into a citizen scientist, we can prevent ecological tragedies and foster informed stewardship of our oceans.

## ✨ Key Features
- **📍 Real-Time Mapping:** Interactive satellite visualization using Leaflet and Esri reference layers.
- **📸 Evidence Documentation:** Native mobile camera integration for uploading field photos of sightings.
- **📡 Intelligent Geolocation:** Automatic GPS coordinate fetching with human-readable reverse geocoding.
- **🌗 Field-Optimized UI:** High-contrast "Maritime Dark Mode" designed for high-glare, outdoor environments.
- **🔐 Secure Data Pipeline:** Verified observer authentication and real-time database updates via Firebase.

## 🛠️ Tech Stack
- **Frontend:** Next.js 14 (App Router), Tailwind CSS
- **Mapping:** Leaflet.js, Esri ArcGIS Imagery
- **Backend/Database:** Firebase Auth, Firestore, Cloud Storage
- **Deployment:** Vercel

## 🚀 Future Roadmap
- [ ] **AI Species ID:** Integrate computer vision to help users identify marine species from photos.
- [ ] **EXIF Metadata Extraction:** Automatically pull GPS data from image headers for deferred uploads.
- [ ] **Offline Sync:** Allow users to save reports locally when out of cellular range and sync once back on Wi-Fi.

## ⚙️ Setup & Installation

1. **Clone the repo:**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/reefwatch.git](https://github.com/missmartinnn/reefwatch.git)

2. **Install dependencies:**
   ```bash
   npm install

3. **Configure Environment Variables:**
  Create a .env.local file in the root directory and add your Firebase configuration:
  NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
  NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
  NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

4. **Run the development server:**
  ```bash
  npm run dev

Created with 💙.