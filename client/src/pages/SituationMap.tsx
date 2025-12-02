import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { MapView } from '@/components/Map';
import { sendMessageToChatbot } from '@/lib/chatbot';

interface MapMarker {
  id: string;
  type: 'crisis' | 'military' | 'diplomatic' | 'soviet' | 'intel';
  lat: number;
  lng: number;
  label: string;
  status?: string;
  intensity?: number; // 1-10 for crisis markers
  icon?: string;
}

interface DiplomaticChannel {
  id: string;
  from: { lat: number; lng: number; label: string };
  to: { lat: number; lng: number; label: string };
  status: 'active' | 'inactive' | 'pending';
  progress: 'low' | 'medium' | 'high';
}

interface MapIntelligence {
  day: number;
  crisis_intensity: number;
  hostages: {
    count: number;
    status: string;
  };
  markers: MapMarker[];
  diplomatic_channels: DiplomaticChannel[];
  threat_radius_km: number;
}

export function SituationMap() {
  const [, setLocation] = useLocation();
  const [mapReady, setMapReady] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [overlays, setOverlays] = useState<google.maps.Circle[]>([]);
  const [lines, setLines] = useState<google.maps.Polyline[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [loading, setLoading] = useState(false);

  // Default intelligence data (will be replaced by GEORGE's updates)
  const [intelligence, setIntelligence] = useState<MapIntelligence>({
    day: 167,
    crisis_intensity: 8,
    hostages: {
      count: 52,
      status: 'Held at US Embassy compound',
    },
    markers: [
      {
        id: 'tehran_embassy',
        type: 'crisis',
        lat: 35.7219,
        lng: 51.4244,
        label: 'US Embassy Tehran',
        status: '52 Hostages',
        intensity: 8,
      },
      {
        id: 'carrier_nimitz',
        type: 'military',
        lat: 25.3548,
        lng: 55.3923,
        label: 'USS Nimitz - Carrier Group Delta',
        status: 'Deployed - Persian Gulf',
      },
      {
        id: 'ramstein',
        type: 'military',
        lat: 49.4370,
        lng: 7.6003,
        label: 'Ramstein Air Base',
        status: 'Staging area - Ready',
      },
      {
        id: 'diego_garcia',
        type: 'military',
        lat: -7.3194,
        lng: 72.4236,
        label: 'Diego Garcia',
        status: 'Logistics hub',
      },
      {
        id: 'soviet_afghan',
        type: 'soviet',
        lat: 36.7069,
        lng: 67.7093,
        label: 'Soviet Forces - Afghanistan',
        status: 'Monitoring',
      },
    ],
    diplomatic_channels: [
      {
        id: 'algiers_channel',
        from: { lat: 38.9072, lng: -77.0369, label: 'Washington DC' },
        to: { lat: 36.7538, lng: 3.0588, label: 'Algiers' },
        status: 'active',
        progress: 'medium',
      },
    ],
    threat_radius_km: 500,
  });

  const handleMapReady = (googleMap: google.maps.Map) => {
    // Apply dark cinematic styling
    googleMap.setOptions({
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#0a1628' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#06b6d4' }] },
        {
          featureType: 'administrative.country',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#164e63' }, { weight: 1 }],
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#0c4a6e' }],
        },
        {
          featureType: 'landscape',
          elementType: 'geometry',
          stylers: [{ color: '#1e293b' }],
        },
      ],
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });
    
    setMap(googleMap);
    setMapReady(true);
  };

  // Query GEORGE for map intelligence
  const queryGeorgeForIntel = async () => {
    setLoading(true);
    try {
      const query = `[MAP INTELLIGENCE REQUEST]

Current situation: Day ${intelligence.day} of Iran Hostage Crisis

Please provide current tactical situation in the following JSON format:

{
  "day": ${intelligence.day},
  "crisis_intensity": 1-10,
  "hostages": {
    "count": 52,
    "status": "brief status"
  },
  "markers": [
    {"id": "unique_id", "type": "crisis|military|diplomatic|soviet|intel", "lat": 0.0, "lng": 0.0, "label": "Location name", "status": "current status", "intensity": 1-10}
  ],
  "diplomatic_channels": [
    {"id": "unique_id", "from": {"lat": 0.0, "lng": 0.0, "label": "City"}, "to": {"lat": 0.0, "lng": 0.0, "label": "City"}, "status": "active|inactive|pending", "progress": "low|medium|high"}
  ],
  "threat_radius_km": 500
}

[/MAP INTELLIGENCE REQUEST]

[ROUTE]
Vector: 5
Category: cat_map_intel
Sender: 999 (POTUS)
Recipient: 1 (GEORGE)
[/ROUTE]`;

      await sendMessageToChatbot(query);
      // In production, we'd listen for GEORGE's response via webhook
      // For now, we'll use the default intelligence data
    } catch (error) {
      console.error('Failed to query GEORGE for intel:', error);
    } finally {
      setLoading(false);
    }
  };

  // Render markers on map
  useEffect(() => {
    if (!map || !mapReady) return;

    // Clear existing markers
    markers.forEach(m => m.setMap(null));
    overlays.forEach(o => o.setMap(null));
    lines.forEach(l => l.setMap(null));

    const newMarkers: google.maps.Marker[] = [];
    const newOverlays: google.maps.Circle[] = [];
    const newLines: google.maps.Polyline[] = [];

    // Add markers
    intelligence.markers.forEach(markerData => {
      const markerColor = 
        markerData.type === 'crisis' ? '#ef4444' :
        markerData.type === 'military' ? '#3b82f6' :
        markerData.type === 'soviet' ? '#991b1b' :
        markerData.type === 'diplomatic' ? '#f59e0b' :
        '#06b6d4';

      const marker = new google.maps.Marker({
        position: { lat: markerData.lat, lng: markerData.lng },
        map,
        title: markerData.label,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: markerData.type === 'crisis' ? 12 : 8,
          fillColor: markerColor,
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });

      marker.addListener('click', () => {
        setSelectedMarker(markerData);
      });

      newMarkers.push(marker);

      // Add threat radius for crisis markers
      if (markerData.type === 'crisis') {
        const circle = new google.maps.Circle({
          strokeColor: '#ef4444',
          strokeOpacity: 0.4,
          strokeWeight: 2,
          fillColor: '#ef4444',
          fillOpacity: 0.1,
          map,
          center: { lat: markerData.lat, lng: markerData.lng },
          radius: intelligence.threat_radius_km * 1000, // Convert km to meters
        });
        newOverlays.push(circle);
      }
    });

    // Add diplomatic channels
    intelligence.diplomatic_channels.forEach(channel => {
      const lineColor = 
        channel.status === 'active' ? '#f59e0b' :
        channel.status === 'pending' ? '#eab308' :
        '#6b7280';

      const line = new google.maps.Polyline({
        path: [
          { lat: channel.from.lat, lng: channel.from.lng },
          { lat: channel.to.lat, lng: channel.to.lng },
        ],
        geodesic: true,
        strokeColor: lineColor,
        strokeOpacity: channel.status === 'active' ? 0.8 : 0.4,
        strokeWeight: 3,
        map,
      });
      newLines.push(line);
    });

    setMarkers(newMarkers);
    setOverlays(newOverlays);
    setLines(newLines);
  }, [map, mapReady, intelligence]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Animated wave background */}
      <div className="bg-animated-waves fixed inset-0 z-0" />

      {/* Top bar */}
      <div className="relative z-10 border-b border-cyan-500/30 bg-black/90 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLocation('/command-center')}
                className="text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                ← BACK TO COMMAND CENTER
              </button>
              <div className="h-6 w-px bg-cyan-500/30" />
              <h1 className="text-xl font-bold text-cyan-400 tracking-wider">
                SITUATION MAP
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs text-white/60 tracking-widest">
                DAY {intelligence.day} - CRISIS INTENSITY: {intelligence.crisis_intensity}/10
              </div>
              <button
                onClick={queryGeorgeForIntel}
                disabled={loading}
                className="bg-purple-600/80 hover:bg-purple-500 disabled:bg-gray-600 text-white text-xs font-bold py-2 px-4 rounded transition-all"
              >
                {loading ? 'QUERYING...' : 'REQUEST INTEL UPDATE'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 relative z-10">
        <div className="absolute inset-0">
          <MapView
            onMapReady={handleMapReady}
            initialCenter={{ lat: 32.4279, lng: 53.6880 }} // Center on Iran
            initialZoom={5}
            className="w-full h-full"
          />
        </div>

        {/* Intel popup */}
        {selectedMarker && (
          <div className="absolute top-4 right-4 w-80 bg-black/95 border-2 border-cyan-500/50 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between mb-3">
              <div className={`text-sm font-bold tracking-wider ${
                selectedMarker.type === 'crisis' ? 'text-red-400' :
                selectedMarker.type === 'military' ? 'text-blue-400' :
                selectedMarker.type === 'soviet' ? 'text-red-700' :
                'text-amber-400'
              }`}>
                {selectedMarker.type.toUpperCase()}
              </div>
              <button
                onClick={() => setSelectedMarker(null)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="text-cyan-400 font-bold mb-2">{selectedMarker.label}</div>
            {selectedMarker.status && (
              <div className="text-white/80 text-sm mb-2">{selectedMarker.status}</div>
            )}
            {selectedMarker.intensity && (
              <div className="text-xs text-white/60">
                Threat Level: {selectedMarker.intensity}/10
              </div>
            )}
            <div className="text-xs text-white/40 mt-3">
              Coordinates: {selectedMarker.lat.toFixed(4)}, {selectedMarker.lng.toFixed(4)}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-black/95 border-2 border-cyan-500/30 rounded-lg p-4 backdrop-blur-sm">
          <div className="text-cyan-400 text-xs font-bold tracking-wider mb-3">LEGEND</div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-white/80">Crisis / Hostile</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-white/80">US Military</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-white/80">Diplomatic</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-900" />
              <span className="text-white/80">Soviet Forces</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-amber-500" />
              <span className="text-white/80">Diplomatic Channel</span>
            </div>
          </div>
        </div>

        {/* Hostage info */}
        <div className="absolute top-4 left-4 bg-black/95 border-2 border-red-500/50 rounded-lg p-4 backdrop-blur-sm">
          <div className="text-red-400 text-xs font-bold tracking-wider mb-2">HOSTAGE SITUATION</div>
          <div className="text-white text-2xl font-bold mb-1">{intelligence.hostages.count}</div>
          <div className="text-white/60 text-xs">{intelligence.hostages.status}</div>
        </div>
      </div>
    </div>
  );
}
