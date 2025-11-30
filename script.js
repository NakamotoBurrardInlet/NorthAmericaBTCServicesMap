// --- 1. CONFIGURATION AND DATA SIMULATION ---

// GeoJSON for a simulated North American Bitcoin Service Network
const btcServicesData = {
    "type": "FeatureCollection",
    "features": [
        { "type": "Feature", "geometry": { "type": "Point", "coordinates": [-74.0060, 40.7128] }, "properties": { "name": "NY Quantum Node 01", "type": "ATM/Exchange", "hours": "24/7", "phone": "(212) 555-0101", "email": "node01@bitnyc.com" }},
        { "type": "Feature", "geometry": { "type": "Point", "coordinates": [-118.2437, 34.0522] }, "properties": { "name": "LA Satoshi Hub", "type": "ATM/OTC", "hours": "09:00 - 18:00 PST", "phone": "(323) 555-0202", "email": "satoshi@la.net" }},
        { "type": "Feature", "geometry": { "type": "Point", "coordinates": [-79.3832, 43.6532] }, "properties": { "name": "Toronto Cyber Vault", "type": "Consultation", "hours": "10:00 - 20:00 EST", "phone": "(416) 555-0303", "email": "vault@torontobit.ca" }},
        { "type": "Feature", "geometry": { "type": "Point", "coordinates": [-99.1332, 19.4326] }, "properties": { "name": "Mexico City Hashpoint", "type": "ATM", "hours": "24/7", "phone": "(55) 5555-0404", "email": "hash@cdmx.mx" }},
        { "type": "Feature", "geometry": { "type": "Point", "coordinates": [-123.1207, 49.2827] }, "properties": { "name": "Vancouver Protocol Depot", "type": "Mining/Hosting", "hours": "By Appointment", "phone": "(604) 555-0505", "email": "protocol@van.ca" }},
    ]
};

// --- 2. BACKGROUND DIGITAL NOISE (THE PIXELATION AND HUE CYCLE) ---
const initBackgroundCanvas = () => {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const chars = "01BTC$$#%&";
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    const drawNoise = () => {
        // Creates the trail effect
        ctx.fillStyle = 'rgba(5, 0, 16, 0.05)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = fontSize + 'px monospace';
        
        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            
            // The CSS hue-rotate handles the color change, here we just set base neon
            ctx.fillStyle = '#00ff66'; 
            
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
        requestAnimationFrame(drawNoise);
    };
    drawNoise();
};

// --- 3. INTERACTIVE MAP INITIALIZATION ---
const initMap = () => {
    // Initialize the map, centered on North America (approx center)
    const map = L.map('map-container', {
        center: [40, -100],
        zoom: 3,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: false, // Remove default controls
        attributionControl: false, // Remove leaflet text
        scrollWheelZoom: true
    });

    // Custom dark tile layer (no map names, only grid/lines for "Grid Graph" look)
    // You would need a custom dark map style URL here. Using a standard dark one for demonstration.
    L.tileLayer('https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png', {
        maxZoom: 20,
        // Apply a hue filter to the map tiles for the consistent colour scheme
        className: 'map-flicker-style' 
    }).addTo(map);

    // Add a CSS rule to Leaflet's primary map pane to apply the flickering style to the base tiles
    document.querySelector('.leaflet-container').style.filter = 'saturate(1.5) contrast(1.2)';

    // Custom Marker Icon: Flickering Neon Dot
    const neonIcon = L.divIcon({
        className: 'neon-dot-marker',
        html: `<div style="background-color: var(--flicker-accent); 
                    box-shadow: 0 0 15px var(--flicker-accent); 
                    border-radius: 50%; width: 15px; height: 15px;
                    animation: flicker 0.5s infinite alternate;
                    filter: drop-shadow(0 0 10px var(--flicker-neon));"></div>`,
        iconSize: [15, 15]
    });

    // Process GeoJSON Data
    L.geoJSON(btcServicesData, {
        pointToLayer: (feature, latlng) => {
            return L.marker(latlng, { icon: neonIcon });
        },
        onEachFeature: (feature, layer) => {
            // Build the Pop-up Detail Page (Popup Numeral Page)
            const props = feature.properties;
            const popupContent = `
                <div class="popup-title">**${props.name}**</div>
                <div class="popup-detail"><span class="detail-label">Service Type:</span> ${props.type}</div>
                <div class="popup-detail"><span class="detail-label">Hours:</span> ${props.hours}</div>
                <div class="popup-detail"><span class="detail-label">Phone:</span> ${props.phone}</div>
                <div class="popup-detail"><span class="detail-label">Email:</span> ${props.email}</div>
                <button class="close-btn" onclick="this.closest('.leaflet-popup').remove()">X-Terminate</button>
            `;
            layer.bindPopup(popupContent, {
                maxWidth: 400,
                closeButton: false // Controlled by the X-Terminate button in the content
            });
        }
    }).addTo(map);

    // Optional: Zoom to North America boundaries for a starting "Grid Graph" look
    const northAmericaBounds = L.latLngBounds([
        [85, -180], // North West
        [5, -50]    // South East
    ]);
    map.fitBounds(northAmericaBounds);
};

// --- 4. EXECUTION ---
document.addEventListener('DOMContentLoaded', () => {
    initBackgroundCanvas();
    initMap();
});