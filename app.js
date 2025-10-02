// Enhanced Lagna Calculator Application with Location Search API

class LocationService {
  constructor() {
    this.baseURL = 'https://nominatim.openstreetmap.org';
    this.cache = new Map();
    this.searchTimeout = null;
  }

  async searchLocations(query) {
    if (this.cache.has(query)) {
      return this.cache.get(query);
    }

    try {
      const response = await fetch(
        `${this.baseURL}/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1&countrycodes=`
      );
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }
      
      const data = await response.json();
      this.cache.set(query, data);
      return data;
    } catch (error) {
      console.error('Location search error:', error);
      throw error;
    }
  }

  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const locationData = await this.reverseGeocode(latitude, longitude);
            resolve({
              lat: latitude,
              lon: longitude,
              ...locationData
            });
          } catch (error) {
            reject(error);
          }
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 }
      );
    });
  }

  async reverseGeocode(lat, lon) {
    try {
      const response = await fetch(
        `${this.baseURL}/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error(`Reverse geocoding failed: ${response.status}`);
      }
      
      const data = await response.json();
      return this.formatLocationData(data);
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      throw error;
    }
  }

  formatLocationData(data) {
    const address = data.address || {};
    const city = address.city || address.town || address.village || address.municipality || '';
    const state = address.state || address.region || '';
    const country = address.country || '';
    
    return {
      name: data.display_name || 'Unknown Location',
      city,
      state,
      country,
      lat: parseFloat(data.lat).toFixed(2),
      lon: parseFloat(data.lon).toFixed(2),
      timezone: this.getTimezone(country, state, city)
    };
  }

  getTimezone(country, state, city) {
    // Simple timezone mapping based on country
    const timezoneMap = {
      'India': 'Asia/Kolkata',
      'United States': 'America/New_York',
      'United Kingdom': 'Europe/London',
      'Japan': 'Asia/Tokyo',
      'Australia': 'Australia/Sydney',
      'France': 'Europe/Paris',
      'United Arab Emirates': 'Asia/Dubai',
      'Singapore': 'Asia/Singapore',
      'China': 'Asia/Shanghai',
      'Germany': 'Europe/Berlin',
      'Canada': 'America/Toronto',
      'Brazil': 'America/Sao_Paulo'
    };
    
    return timezoneMap[country] || 'Asia/Kolkata';
  }

  debounceSearch(func, delay) {
    return (...args) => {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => func.apply(this, args), delay);
    };
  }
}

class LagnaCalculator {
  constructor() {
    this.locationService = new LocationService();
    
    // Default location
    this.selectedLocation = {
      name: 'Mumbai, Maharashtra, India',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      lat: 19.08,
      lon: 72.88,
      timezone: 'Asia/Kolkata'
    };

    this.lagnaData = {
      "2025-10-03": {
        "Mumbai": [
          {"rashi": "Leo", "rashiSanskrit": "सिंह", "startTime": "04:41", "endTime": "07:22", "duration": 161.00, "pushkarNavamsa": [7, 9], "element": "fire"},
          {"rashi": "Virgo", "rashiSanskrit": "कन्या", "startTime": "07:22", "endTime": "10:01", "duration": 159.00, "pushkarNavamsa": [3, 5], "element": "earth"},
          {"rashi": "Libra", "rashiSanskrit": "तुला", "startTime": "10:01", "endTime": "12:41", "duration": 160.00, "pushkarNavamsa": [6, 8], "element": "air"},
          {"rashi": "Scorpio", "rashiSanskrit": "वृश्चिक", "startTime": "12:41", "endTime": "15:11", "duration": 150.00, "pushkarNavamsa": [1, 3], "element": "water"},
          {"rashi": "Sagittarius", "rashiSanskrit": "धनु", "startTime": "15:11", "endTime": "17:09", "duration": 118.00, "pushkarNavamsa": [7, 9], "element": "fire"},
          {"rashi": "Capricorn", "rashiSanskrit": "मकर", "startTime": "17:09", "endTime": "18:32", "duration": 83.00, "pushkarNavamsa": [3, 5], "element": "earth"},
          {"rashi": "Aquarius", "rashiSanskrit": "कुम्भ", "startTime": "18:32", "endTime": "19:37", "duration": 65.00, "pushkarNavamsa": [6, 8], "element": "air"},
          {"rashi": "Pisces", "rashiSanskrit": "मीन", "startTime": "19:37", "endTime": "20:39", "duration": 62.00, "pushkarNavamsa": [1, 3], "element": "water"},
          {"rashi": "Aries", "rashiSanskrit": "मेष", "startTime": "20:39", "endTime": "21:53", "duration": 74.00, "pushkarNavamsa": [7, 9], "element": "fire"},
          {"rashi": "Taurus", "rashiSanskrit": "वृष", "startTime": "21:53", "endTime": "23:37", "duration": 104.00, "pushkarNavamsa": [3, 5], "element": "earth"},
          {"rashi": "Gemini", "rashiSanskrit": "मिथुन", "startTime": "23:37", "endTime": "01:57", "duration": 140.00, "pushkarNavamsa": [6, 8], "element": "air"},
          {"rashi": "Cancer", "rashiSanskrit": "कर्क", "startTime": "01:57", "endTime": "04:36", "duration": 159.00, "pushkarNavamsa": [1, 3], "element": "water"}
        ]
      }
    };

    this.rashiInfo = {
      "Virgo": {
        "sanskrit": "कन्या",
        "element": "Earth", 
        "rulingPlanet": "Mercury (Budha)",
        "favorableColors": ["Green", "Earth tones", "Brown"],
        "nakshatras": ["Uttara Phalguni (2,3,4 padas)", "Hasta", "Chitra (1,2 padas)"],
        "characteristics": ["Practical", "Analytical", "Meticulous", "Organized", "Detail-oriented", "Service-minded"],
        "auspiciousActivities": ["Education", "Health matters", "Research", "Analysis", "Planning", "Organization"],
        "pushkarNavamsa": [3, 5],
        "remedies": ["Worship Lord Ganesha on Wednesdays", "Chant 'Om Budhaya Namaha' 108 times daily"]
      },
      "Leo": {
        "sanskrit": "सिंह",
        "element": "Fire",
        "rulingPlanet": "Sun (Surya)",
        "favorableColors": ["Gold", "Orange", "Red", "Yellow"],
        "characteristics": ["Leadership", "Confidence", "Creativity", "Generosity", "Dramatic"],
        "auspiciousActivities": ["Leadership roles", "Creative pursuits", "Public speaking", "Entertainment"],
        "pushkarNavamsa": [7, 9],
        "remedies": ["Worship Sun God (Surya) daily", "Chant 'Om Suryaya Namaha' 108 times"]
      }
    };

    this.allRashiData = {
      "Aries": {sanskrit: "मेष", element: "fire", lord: "Mars", pushkarNavamsa: [7, 9]},
      "Taurus": {sanskrit: "वृष", element: "earth", lord: "Venus", pushkarNavamsa: [3, 5]},
      "Gemini": {sanskrit: "मिथुन", element: "air", lord: "Mercury", pushkarNavamsa: [6, 8]},
      "Cancer": {sanskrit: "कर्क", element: "water", lord: "Moon", pushkarNavamsa: [1, 3]},
      "Leo": {sanskrit: "सिंह", element: "fire", lord: "Sun", pushkarNavamsa: [7, 9]},
      "Virgo": {sanskrit: "कन्या", element: "earth", lord: "Mercury", pushkarNavamsa: [3, 5]},
      "Libra": {sanskrit: "तुला", element: "air", lord: "Venus", pushkarNavamsa: [6, 8]},
      "Scorpio": {sanskrit: "वृश्चिक", element: "water", lord: "Mars", pushkarNavamsa: [1, 3]},
      "Sagittarius": {sanskrit: "धनु", element: "fire", lord: "Jupiter", pushkarNavamsa: [7, 9]},
      "Capricorn": {sanskrit: "मकर", element: "earth", lord: "Saturn", pushkarNavamsa: [3, 5]},
      "Aquarius": {sanskrit: "कुम्भ", element: "air", lord: "Saturn", pushkarNavamsa: [6, 8]},
      "Pisces": {sanskrit: "मीन", element: "water", lord: "Jupiter", pushkarNavamsa: [1, 3]}
    };

    this.navamsaRashis = {
      "fire": ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius"],
      "earth": ["Capricorn", "Aquarius", "Pisces", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo"], 
      "air": ["Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces", "Aries", "Taurus", "Gemini"],
      "water": ["Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
    };

    this.currentData = {
      currentLagna: null,
      lagnaSchedule: [],
      selectedDate: null,
      selectedCity: null
    };

    this.intervals = {
      clock: null,
      countdown: null
    };

    this.debouncedSearch = this.locationService.debounceSearch(
      this.performLocationSearch.bind(this), 
      300
    );

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.startLiveClock();
    this.updateCurrentDateTime();
    this.updateLocationDisplay();
    this.loadTodaySchedule();
  }

  setupEventListeners() {
    // Location search
    const locationInput = document.getElementById('locationSearch');
    locationInput.addEventListener('input', (e) => this.handleLocationInput(e));
    locationInput.addEventListener('focus', () => this.showRecentLocations());
    
    // Current location button
    document.getElementById('currentLocationBtn').addEventListener('click', () => this.getCurrentLocation());

    // Main actions
    document.getElementById('getLagnaBtn').addEventListener('click', () => this.showLagnaSchedule());
    document.getElementById('getCurrentLagnaBtn').addEventListener('click', () => this.getCurrentLagna());

    // Search
    document.getElementById('searchBtn').addEventListener('click', () => this.searchRashi());
    document.getElementById('clearSearchBtn').addEventListener('click', () => this.clearSearch());
    document.getElementById('rashiSearchInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.searchRashi();
    });

    // Date change
    document.getElementById('dateInput').addEventListener('change', () => {
      this.loadSelectedDateSchedule();
    });

    // Export functions
    document.getElementById('exportPdfBtn').addEventListener('click', () => this.exportSchedule());
    document.getElementById('printBtn').addEventListener('click', () => this.printSchedule());
    document.getElementById('shareBtn').addEventListener('click', () => this.shareData());
    document.getElementById('copyBtn').addEventListener('click', () => this.copyData());

    // Modal
    document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
    document.getElementById('navamsaModal').addEventListener('click', (e) => {
      if (e.target.id === 'navamsaModal') this.closeModal();
    });

    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.location-search-container')) {
        this.hideSuggestions();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
        this.hideSuggestions();
      }
    });
  }

  handleLocationInput(e) {
    const query = e.target.value.trim();
    if (query.length > 2) {
      this.setSearchStatus('Searching...', 'loading');
      this.debouncedSearch(query);
    } else {
      this.hideSuggestions();
      this.setSearchStatus('');
    }
  }

  async performLocationSearch(query) {
    try {
      const results = await this.locationService.searchLocations(query);
      this.displaySearchSuggestions(results);
      this.setSearchStatus(`Found ${results.length} locations`, 'success');
    } catch (error) {
      this.setSearchStatus('Search failed. Please try again.', 'error');
      this.hideSuggestions();
      console.error('Location search error:', error);
    }
  }

  displaySearchSuggestions(results) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (results.length === 0) {
      suggestionsContainer.innerHTML = '<div class="suggestion-item">No locations found</div>';
      suggestionsContainer.classList.remove('hidden');
      return;
    }

    const suggestionsHTML = results.map(location => {
      const address = location.address || {};
      const city = address.city || address.town || address.village || '';
      const state = address.state || '';
      const country = address.country || '';
      
      const displayName = location.display_name;
      const shortName = [city, state, country].filter(Boolean).join(', ');

      return `
        <div class="suggestion-item" onclick="lagnaCalculator.selectLocation(${JSON.stringify(location).replace(/"/g, '&quot;')})">
          <div class="suggestion-name">${shortName || displayName}</div>
          <div class="suggestion-details">${displayName}</div>
        </div>
      `;
    }).join('');

    suggestionsContainer.innerHTML = suggestionsHTML;
    suggestionsContainer.classList.remove('hidden');
  }

  selectLocation(locationData) {
    const formattedLocation = this.locationService.formatLocationData(locationData);
    this.selectedLocation = formattedLocation;
    
    // Update input field
    const locationInput = document.getElementById('locationSearch');
    const shortName = [formattedLocation.city, formattedLocation.state, formattedLocation.country]
      .filter(Boolean).join(', ');
    locationInput.value = shortName || formattedLocation.name;
    
    // Update display
    this.updateLocationDisplay();
    this.hideSuggestions();
    this.setSearchStatus('Location selected!', 'success');
    
    // Reload schedule for new location
    this.loadSelectedDateSchedule();
  }

  async getCurrentLocation() {
    this.setSearchStatus('Getting your location...', 'loading');
    
    try {
      const location = await this.locationService.getCurrentLocation();
      this.selectLocation(location);
      this.setSearchStatus('Current location detected!', 'success');
    } catch (error) {
      this.setSearchStatus('Unable to get location. Please search manually.', 'error');
      console.error('Geolocation error:', error);
    }
  }

  showRecentLocations() {
    // For now, just show popular locations as suggestions
    const popularLocations = [
      {display_name: 'Mumbai, Maharashtra, India', address: {city: 'Mumbai', state: 'Maharashtra', country: 'India'}, lat: '19.08', lon: '72.88'},
      {display_name: 'New Delhi, Delhi, India', address: {city: 'New Delhi', state: 'Delhi', country: 'India'}, lat: '28.64', lon: '77.22'},
      {display_name: 'New York, NY, USA', address: {city: 'New York', state: 'NY', country: 'USA'}, lat: '40.71', lon: '-74.01'},
      {display_name: 'London, England, UK', address: {city: 'London', state: 'England', country: 'UK'}, lat: '51.51', lon: '-0.13'}
    ];
    
    this.displaySearchSuggestions(popularLocations);
  }

  hideSuggestions() {
    document.getElementById('searchSuggestions').classList.add('hidden');
  }

  setSearchStatus(message, type = '') {
    const statusElement = document.getElementById('searchStatus');
    statusElement.textContent = message;
    statusElement.className = `search-status ${type}`;
  }

  updateLocationDisplay() {
    const display = document.getElementById('coordinatesDisplay');
    const location = this.selectedLocation;
    
    display.innerHTML = `
      <div class="location-name">${location.name}</div>
      <div class="coordinates">${parseFloat(location.lat).toFixed(2)}°N, ${parseFloat(location.lon).toFixed(2)}°E</div>
      <div class="timezone">${location.timezone} (GMT${this.getTimezoneOffset(location.timezone)})</div>
    `;
  }

  getTimezoneOffset(timezone) {
    // Simple timezone offset mapping
    const offsets = {
      'Asia/Kolkata': '+5:30',
      'America/New_York': '-5:00',
      'Europe/London': '+0:00',
      'Asia/Tokyo': '+9:00',
      'Australia/Sydney': '+11:00',
      'Europe/Paris': '+1:00',
      'Asia/Dubai': '+4:00'
    };
    return offsets[timezone] || '+0:00';
  }

  loadTodaySchedule() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateInput').value = today;
    this.loadSelectedDateSchedule();
  }

  loadSelectedDateSchedule() {
    const date = document.getElementById('dateInput').value;
    const locationName = this.selectedLocation.city || this.selectedLocation.name;
    
    this.currentData.selectedDate = date;
    this.currentData.selectedCity = locationName;

    // Use provided data if available, otherwise generate sample data
    let schedule = [];
    if (this.lagnaData[date] && this.lagnaData[date][locationName]) {
      schedule = this.lagnaData[date][locationName];
    } else {
      schedule = this.generateScheduleForLocation(date, locationName);
    }

    this.currentData.lagnaSchedule = schedule;
    this.displayLagnaTimeline(schedule, date, locationName);
    this.updateCurrentLagnaIfToday();
  }

  generateScheduleForLocation(date, locationName) {
    const rashiNames = Object.keys(this.allRashiData);
    const schedule = [];

    // Start from sunrise (approximate based on location)
    let currentMinutes = 6 * 60; // 6:00 AM base
    
    // Adjust for latitude (rough approximation)
    const latAdjustment = (parseFloat(this.selectedLocation.lat) - 20) * 2;
    currentMinutes += latAdjustment;

    for (let i = 0; i < 12; i++) {
      const rashi = rashiNames[i];
      const baseTime = 120; // 2 hours base
      const variation = Math.sin((i * Math.PI) / 6) * 40; // Realistic variation
      const duration = Math.max(60, Math.min(180, baseTime + variation));
      
      const startHour = Math.floor(currentMinutes / 60) % 24;
      const startMin = Math.floor(currentMinutes % 60);
      const endMinutes = currentMinutes + duration;
      const endHour = Math.floor(endMinutes / 60) % 24;
      const endMin = Math.floor(endMinutes % 60);

      const rashiData = this.allRashiData[rashi];
      schedule.push({
        rashi,
        rashiSanskrit: rashiData.sanskrit,
        startTime: this.formatTime(startHour, startMin),
        endTime: this.formatTime(endHour, endMin),
        duration: parseFloat(duration.toFixed(2)), // Format to 2 decimal places
        pushkarNavamsa: rashiData.pushkarNavamsa,
        element: rashiData.element
      });

      currentMinutes += duration;
    }

    return schedule;
  }

  showLagnaSchedule() {
    this.loadSelectedDateSchedule();
    document.getElementById('lagnaTimelineSection').scrollIntoView({ behavior: 'smooth' });
  }

  getCurrentLagna() {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const todaySchedule = this.currentData.lagnaSchedule;
    let currentLagna = null;

    for (const lagna of todaySchedule) {
      const startTime = this.timeToMinutes(lagna.startTime);
      let endTime = this.timeToMinutes(lagna.endTime);
      
      // Handle midnight crossing
      if (endTime < startTime) {
        endTime += 24 * 60;
      }
      
      if (currentTime >= startTime && currentTime <= endTime) {
        const remainingMinutes = endTime - currentTime;
        currentLagna = {
          ...lagna,
          remainingMinutes: Math.max(0, remainingMinutes)
        };
        break;
      }
    }

    if (currentLagna) {
      this.currentData.currentLagna = currentLagna;
      this.displayCurrentLagna(currentLagna);
      this.startCountdown(currentLagna);
    } else {
      alert('Unable to determine current lagna. Please check if today\'s data is loaded.');
    }
  }

  displayCurrentLagna(lagna) {
    const section = document.getElementById('currentLagnaSection');
    const details = document.getElementById('currentLagnaDetails');

    const pushkarNavamsa = lagna.pushkarNavamsa;
    const pushkarStatus = this.isPushkarTimeNow(lagna);
    
    details.innerHTML = `
      <div class="lagna-detail-item">
        <h4>Current Rashi</h4>
        <div class="lagna-detail-value">${lagna.rashi}</div>
        <div class="sanskrit-text">${lagna.rashiSanskrit}</div>
      </div>
      <div class="lagna-detail-item">
        <h4>Element</h4>
        <div class="lagna-detail-value">${lagna.element}</div>
      </div>
      <div class="lagna-detail-item">
        <h4>Time Period</h4>
        <div class="lagna-detail-value">${lagna.startTime} - ${lagna.endTime}</div>
      </div>
      <div class="lagna-detail-item">
        <h4>Duration</h4>
        <div class="lagna-detail-value">${lagna.duration.toFixed(2)} min</div>
      </div>
      <div class="lagna-detail-item">
        <h4>Pushkar Navamsa</h4>
        <div class="lagna-detail-value">${pushkarNavamsa.join(' & ')}</div>
      </div>
      <div class="lagna-detail-item">
        <h4>Pushkar Status</h4>
        <div class="lagna-detail-value" style="color: ${pushkarStatus ? 'var(--color-orange-500)' : 'var(--color-success)'};">
          ${pushkarStatus ? '✨ Pushkar Active!' : '🌅 Lagna Active'}
        </div>
      </div>
    `;

    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth' });
  }

  displayLagnaTimeline(schedule, date, locationName) {
    const dateElement = document.getElementById('timelineDate');
    const timeline = document.getElementById('lagnaTimeline');

    dateElement.textContent = `Lagna Schedule for ${locationName} - ${this.formatDate(date)}`;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const isToday = date === now.toISOString().split('T')[0];

    const timelineHTML = schedule.map((item, index) => {
      const isCurrent = isToday && this.isCurrentTime(item.startTime, item.endTime, currentTime);
      const isPushkarActive = isToday && this.isPushkarTimeNow(item);
      
      let cssClass = 'timeline-item';
      if (isCurrent) cssClass += ' current';
      if (isPushkarActive) cssClass += ' pushkar-active';

      return `
        <div class="${cssClass}" onclick="lagnaCalculator.showNavamsaModal('${item.rashi}', '${item.startTime}', '${item.endTime}', ${item.duration})">
          <div>
            <div class="timeline-rashi">${item.rashi}</div>
            <div class="timeline-sanskrit">${item.rashiSanskrit}</div>
          </div>
          <div class="timeline-time">${item.startTime}</div>
          <div class="timeline-time">${item.endTime}</div>
          <div class="timeline-duration">${item.duration.toFixed(2)}m</div>
          <div>
            <span class="element-badge element-${item.element}">${item.element}</span>
          </div>
          <div>
            ${isCurrent ? '<span class="status-indicator">🌅 Current</span>' : ''}
            ${isPushkarActive ? '<span class="pushkar-indicator">✨ Pushkar</span>' : ''}
          </div>
        </div>
      `;
    }).join('');

    timeline.innerHTML = timelineHTML;
  }

  updateCurrentLagnaIfToday() {
    const selectedDate = document.getElementById('dateInput').value;
    const today = new Date().toISOString().split('T')[0];
    
    if (selectedDate === today) {
      this.getCurrentLagna();
    }
  }

  searchRashi() {
    const searchTerm = document.getElementById('rashiSearchInput').value.trim();
    if (!searchTerm) {
      this.clearSearch();
      return;
    }

    const matchedRashi = this.findRashiByName(searchTerm);
    if (matchedRashi) {
      this.displayRashiDetails(matchedRashi);
    } else {
      alert('Rashi not found. Try names like "Leo", "Virgo", "Kanya", or "कन्या"');
    }
  }

  findRashiByName(searchTerm) {
    const term = searchTerm.toLowerCase();
    
    // Check direct matches
    for (const [rashi, data] of Object.entries(this.allRashiData)) {
      if (rashi.toLowerCase() === term || 
          data.sanskrit === searchTerm) {
        return rashi;
      }
    }

    // Check alternative names
    const alternatives = {
      'simha': 'Leo', 'singh': 'Leo', 'sinha': 'Leo',
      'kanya': 'Virgo', 'kanyaa': 'Virgo',
      'mesha': 'Aries', 'mesh': 'Aries',
      'vrishabha': 'Taurus', 'vrish': 'Taurus',
      'mithuna': 'Gemini', 'mithun': 'Gemini',
      'karka': 'Cancer', 'kark': 'Cancer',
      'tula': 'Libra', 'tul': 'Libra',
      'vrischika': 'Scorpio', 'vrischik': 'Scorpio',
      'dhanu': 'Sagittarius', 'dhanush': 'Sagittarius',
      'makara': 'Capricorn', 'makar': 'Capricorn',
      'kumbha': 'Aquarius', 'kumbh': 'Aquarius',
      'meena': 'Pisces', 'meen': 'Pisces'
    };

    return alternatives[term] || null;
  }

  displayRashiDetails(rashi) {
    const section = document.getElementById('rashiDetailsSection');
    const title = document.getElementById('rashiDetailsTitle');
    const content = document.getElementById('rashiDetailsContent');

    const rashiData = this.allRashiData[rashi];
    const detailedInfo = this.rashiInfo[rashi] || {};

    title.innerHTML = `${rashi} Rashi (${rashiData.sanskrit}) Details`;

    const todayTiming = this.getTodayTimingForRashi(rashi);
    const characteristics = detailedInfo.characteristics || this.getDefaultCharacteristics(rashiData.element);
    const activities = detailedInfo.auspiciousActivities || this.getDefaultActivities(rashiData.element);
    const remedies = detailedInfo.remedies || this.getDefaultRemedies(rashiData.element);

    content.innerHTML = `
      <div class="chart-grid">
        <div class="chart-item">
          <h4>🏛️ Basic Information</h4>
          <div class="chart-info">
            <strong>Element:</strong> ${rashiData.element}<br>
            <strong>Ruling Planet:</strong> ${rashiData.lord}<br>
            <strong>Sanskrit Name:</strong> ${rashiData.sanskrit}<br>
            <strong>Pushkar Navamsa:</strong> ${rashiData.pushkarNavamsa.join(' & ')}
          </div>
        </div>
        <div class="chart-item">
          <h4>✨ Characteristics</h4>
          <div class="chart-info">
            ${characteristics.map(char => `• ${char}`).join('<br>')}
          </div>
        </div>
        <div class="chart-item">
          <h4>🕐 Today's Timing</h4>
          <div class="chart-info">
            ${todayTiming}
          </div>
        </div>
        <div class="chart-item">
          <h4>🎯 Auspicious Activities</h4>
          <div class="chart-info">
            ${activities.map(activity => `• ${activity}`).join('<br>')}
          </div>
        </div>
        <div class="chart-item">
          <h4>🔮 Remedies</h4>
          <div class="chart-info">
            ${remedies.map(remedy => `• ${remedy}`).join('<br>')}
          </div>
        </div>
        <div class="chart-item">
          <h4>🌈 Favorable Colors</h4>
          <div class="chart-info">
            ${(detailedInfo.favorableColors || this.getDefaultColors(rashiData.element)).join(', ')}
          </div>
        </div>
      </div>
    `;

    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth' });
  }

  getTodayTimingForRashi(rashi) {
    const todaySchedule = this.currentData.lagnaSchedule;
    const rashiData = todaySchedule.find(item => item.rashi === rashi);
    
    if (!rashiData) {
      return `Not available for selected date. Please select today's date to see current timing.`;
    }

    const navamsaDuration = parseFloat((rashiData.duration / 9).toFixed(2));
    const pushkarTimes = rashiData.pushkarNavamsa.map(navamsa => {
      const startMinutes = this.timeToMinutes(rashiData.startTime) + ((navamsa - 1) * navamsaDuration);
      const endMinutes = startMinutes + navamsaDuration;
      return `${this.minutesToTime(Math.floor(startMinutes))} - ${this.minutesToTime(Math.floor(endMinutes))}`;
    });

    return `
      <strong>Lagna Period:</strong> ${rashiData.startTime} - ${rashiData.endTime}<br>
      <strong>Duration:</strong> ${rashiData.duration.toFixed(2)} minutes<br>
      <strong>Pushkar Navamsa Times:</strong><br>
      • ${pushkarTimes[0]} (${rashiData.pushkarNavamsa[0]}${this.getOrdinal(rashiData.pushkarNavamsa[0])} Navamsa)<br>
      • ${pushkarTimes[1]} (${rashiData.pushkarNavamsa[1]}${this.getOrdinal(rashiData.pushkarNavamsa[1])} Navamsa)
    `;
  }

  getDefaultCharacteristics(element) {
    const characteristics = {
      fire: ["Dynamic", "Leadership-oriented", "Energetic", "Courageous", "Independent"],
      earth: ["Practical", "Stable", "Reliable", "Patient", "Material-focused"],
      air: ["Communicative", "Intellectual", "Social", "Adaptable", "Curious"],
      water: ["Emotional", "Intuitive", "Nurturing", "Compassionate", "Psychic"]
    };
    return characteristics[element] || [];
  }

  getDefaultActivities(element) {
    const activities = {
      fire: ["Leadership roles", "Sports", "Creative projects", "Public speaking", "Starting new ventures"],
      earth: ["Business matters", "Real estate", "Health procedures", "Financial planning", "Agriculture"],
      air: ["Communication", "Travel", "Education", "Networking", "Writing"],
      water: ["Healing practices", "Family matters", "Spiritual activities", "Artistic pursuits", "Charity"]
    };
    return activities[element] || [];
  }

  getDefaultRemedies(element) {
    const remedies = {
      fire: ["Worship Sun God", "Chant Gayatri Mantra", "Wear red/orange colors", "Donate food"],
      earth: ["Worship Mercury/Venus", "Practice grounding meditation", "Wear green/white", "Plant trees"],
      air: ["Practice pranayama", "Worship Mercury", "Wear blue/gray", "Study scriptures"],
      water: ["Worship Moon/Jupiter", "Practice water meditation", "Wear white/silver", "Help others"]
    };
    return remedies[element] || [];
  }

  getDefaultColors(element) {
    const colors = {
      fire: ["Red", "Orange", "Gold", "Yellow"],
      earth: ["Green", "Brown", "Yellow", "White"],
      air: ["Blue", "Gray", "White", "Silver"],
      water: ["White", "Silver", "Blue", "Sea-green"]
    };
    return colors[element] || [];
  }

  clearSearch() {
    document.getElementById('rashiSearchInput').value = '';
    document.getElementById('rashiDetailsSection').classList.add('hidden');
  }

  showNavamsaModal(rashi, startTime, endTime, duration) {
    const modal = document.getElementById('navamsaModal');
    const title = document.getElementById('navamsaModalTitle');
    const content = document.getElementById('navamsaModalContent');

    const rashiData = this.allRashiData[rashi];
    title.textContent = `${rashi} (${rashiData.sanskrit}) - Navamsa Analysis`;

    const navamsaDivisions = this.calculateNavamsaDivisions(rashi, startTime, duration);
    const pushkarNavamsa = rashiData.pushkarNavamsa;

    let modalHTML = `
      <div style="background: var(--color-bg-1); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <h4>Lagna Period: ${startTime} - ${endTime} (${duration.toFixed(2)} minutes)</h4>
        <p><strong>Element:</strong> ${rashiData.element} | <strong>Lord:</strong> ${rashiData.lord}</p>
        <p><strong>Pushkar Navamsa:</strong> ${pushkarNavamsa.join(' & ')} are most auspicious</p>
      </div>
      <div class="navamsa-grid">
    `;

    navamsaDivisions.forEach((division, index) => {
      const isPushkar = pushkarNavamsa.includes(index + 1);
      
      modalHTML += `
        <div class="navamsa-division ${isPushkar ? 'pushkar' : ''}">
          <div class="navamsa-number ${isPushkar ? 'pushkar' : ''}">${index + 1}</div>
          <div class="navamsa-time">${division.startTime} - ${division.endTime}</div>
          <div class="navamsa-duration">${division.duration.toFixed(2)}m</div>
          <div class="navamsa-rashi">
            ${division.rashi}
            ${isPushkar ? '<span class="pushkar-tag">PUSHKAR</span>' : ''}
          </div>
        </div>
      `;
    });

    modalHTML += `
      </div>
      <div style="background: var(--color-bg-3); padding: 16px; border-radius: 8px; border-left: 4px solid var(--color-success); margin-top: 20px;">
        <h4 style="color: var(--color-success); margin-bottom: 8px;">About Pushkar Navamsa for ${rashi}</h4>
        <p>For <strong>${rashiData.element}</strong> signs like ${rashi}, the ${pushkarNavamsa.join(' and ')} navamsa divisions are considered highly favorable periods. These are the most auspicious times within this lagna for:</p>
        <ul style="margin: 8px 0; padding-left: 20px;">
          <li>Starting important new ventures or projects</li>
          <li>Performing religious ceremonies and pujas</li>
          <li>Signing important documents or contracts</li>
          <li>Making significant life decisions</li>
          <li>Beginning spiritual practices or meditation</li>
        </ul>
      </div>
    `;

    content.innerHTML = modalHTML;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    document.getElementById('navamsaModal').classList.add('hidden');
    document.body.style.overflow = 'auto';
  }

  calculateNavamsaDivisions(rashi, startTime, totalDuration) {
    const divisions = [];
    const navamsaDuration = parseFloat((totalDuration / 9).toFixed(2));
    const navamsaSequence = this.getNavamsaSequence(rashi);

    for (let i = 0; i < 9; i++) {
      const startMinutes = this.timeToMinutes(startTime) + (i * navamsaDuration);
      const endMinutes = startMinutes + navamsaDuration;
      
      divisions.push({
        number: i + 1,
        startTime: this.minutesToTime(Math.floor(startMinutes)),
        endTime: this.minutesToTime(Math.floor(endMinutes)),
        duration: navamsaDuration,
        rashi: navamsaSequence[i]
      });
    }

    return divisions;
  }

  getNavamsaSequence(rashi) {
    const element = this.allRashiData[rashi]?.element;
    return this.navamsaRashis[element] || this.navamsaRashis.fire;
  }

  startLiveClock() {
    const updateClock = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-IN', {
        timeZone: this.selectedLocation.timezone,
        hour12: false
      });
      document.getElementById('liveTime').textContent = timeString;
      
      // Update timezone info
      const tzOffset = this.getTimezoneOffset(this.selectedLocation.timezone);
      document.getElementById('timezoneInfo').textContent = 
        `${this.selectedLocation.timezone} (GMT${tzOffset})`;
    };

    updateClock();
    this.intervals.clock = setInterval(updateClock, 1000);
  }

  startCountdown(lagna) {
    if (this.intervals.countdown) {
      clearInterval(this.intervals.countdown);
    }

    const updateCountdown = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const endMinutes = this.timeToMinutes(lagna.endTime);
      let remaining = endMinutes - currentMinutes;
      
      if (remaining < 0) {
        remaining += 24 * 60; // Handle day boundary
      }
      
      if (remaining > 0 && remaining < 24 * 60) {
        const hours = Math.floor(remaining / 60);
        const minutes = remaining % 60;
        const seconds = 60 - now.getSeconds();
        
        document.getElementById('lagnaCountdown').textContent = 
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        document.getElementById('lagnaCountdown').textContent = '--:--:--';
        if (this.intervals.countdown) {
          clearInterval(this.intervals.countdown);
        }
      }
    };

    updateCountdown();
    this.intervals.countdown = setInterval(updateCountdown, 1000);
  }

  updateCurrentDateTime() {
    const now = new Date();
    const dateTimeString = now.toLocaleString('en-IN', {
      timeZone: this.selectedLocation.timezone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    document.getElementById('currentDateTime').textContent = `Current Time: ${dateTimeString}`;
    document.getElementById('lastUpdate').textContent = now.toLocaleString();
  }

  // Utility functions
  formatTime(hours, minutes) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  timeToMinutes(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60) % 24;
    const mins = Math.floor(minutes % 60);
    return this.formatTime(hours, mins);
  }

  isCurrentTime(startTime, endTime, currentTime) {
    const startMinutes = this.timeToMinutes(startTime);
    let endMinutes = this.timeToMinutes(endTime);
    
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60;
    }
    
    return currentTime >= startMinutes && currentTime <= endMinutes;
  }

  isPushkarTimeNow(lagnaItem) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const lagnaStartMinutes = this.timeToMinutes(lagnaItem.startTime);
    const navamsaDuration = parseFloat((lagnaItem.duration / 9).toFixed(2));
    
    for (const navamsa of lagnaItem.pushkarNavamsa) {
      const pushkarStart = lagnaStartMinutes + ((navamsa - 1) * navamsaDuration);
      const pushkarEnd = pushkarStart + navamsaDuration;
      
      if (currentMinutes >= pushkarStart && currentMinutes <= pushkarEnd) {
        return true;
      }
    }
    
    return false;
  }

  getOrdinal(num) {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const remainder = num % 100;
    return suffixes[(remainder - 20) % 10] || suffixes[remainder] || suffixes[0];
  }

  // Export functions
  exportSchedule() {
    const data = {
      date: this.currentData.selectedDate,
      location: this.selectedLocation,
      schedule: this.currentData.lagnaSchedule,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lagna-schedule-${this.currentData.selectedDate}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('Schedule exported! In a full application, this would generate a PDF with detailed timing information.');
  }

  printSchedule() {
    window.print();
  }

  shareData() {
    const currentLagna = this.currentData.currentLagna;
    const shareText = currentLagna 
      ? `Current Lagna: ${currentLagna.rashi} (${currentLagna.rashiSanskrit}) at ${this.selectedLocation.name}. Check your auspicious timings!`
      : `Lagna schedule for ${this.selectedLocation.name} on ${this.currentData.selectedDate}. Find your auspicious timings!`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Lagna & Pushkar Navamsa Calculator',
        text: shareText,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(shareText + '\n' + window.location.href)
        .then(() => alert('Lagna information copied to clipboard!'))
        .catch(() => alert('Could not copy to clipboard'));
    }
  }

  copyData() {
    const schedule = this.currentData.lagnaSchedule;
    const scheduleText = schedule.map(item => 
      `${item.rashi} (${item.rashiSanskrit}): ${item.startTime} - ${item.endTime} (${item.duration.toFixed(2)}m)`
    ).join('\n');
    
    const fullText = `Lagna Schedule for ${this.selectedLocation.name} - ${this.formatDate(this.currentData.selectedDate)}\n\n${scheduleText}`;
    
    navigator.clipboard.writeText(fullText)
      .then(() => alert('Schedule copied to clipboard!'))
      .catch(() => alert('Could not copy to clipboard'));
  }

  // Cleanup
  destroy() {
    Object.values(this.intervals).forEach(interval => {
      if (interval) clearInterval(interval);
    });
  }
}

// Initialize the application
let lagnaCalculator;
document.addEventListener('DOMContentLoaded', function() {
  lagnaCalculator = new LagnaCalculator();
  
  // Update date-time every minute
  setInterval(() => {
    lagnaCalculator.updateCurrentDateTime();
  }, 60000);
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
  if (lagnaCalculator) {
    lagnaCalculator.destroy();
  }
});