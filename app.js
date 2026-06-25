// CliniCare Hub - Core Application Logic & Client-Side Database

// --- Database Service (LocalStorage Wrapper) ---
const DB = {
    init() {
        if (!localStorage.getItem('cc_complexes')) {
            const mockComplexes = [
                { id: 1, name: 'مجمع الشفاء الطبي التخصصي', type: 'complex', phone: '07701234567', lat: 33.3128, lng: 44.3615, rating: 4.8, reviewsCount: 24 },
                { id: 2, name: 'صيدلية الهلال المركزية', type: 'pharmacy', phone: '07801234567', lat: 33.3150, lng: 44.3650, rating: 4.5, reviewsCount: 18 },
                { id: 3, name: 'عيادة الدكتور أحمد البغدادي لطب الأطفال', type: 'clinic', phone: '07901234567', lat: 33.3100, lng: 44.3580, rating: 4.9, reviewsCount: 32 },
                { id: 4, name: 'مجمع النخبة الطبي التخصصي', type: 'complex', phone: '07501234567', lat: 33.3200, lng: 44.3700, rating: 4.7, reviewsCount: 15 }
            ];
            localStorage.setItem('cc_complexes', JSON.stringify(mockComplexes));
        }
        if (!localStorage.getItem('cc_patients')) {
            const mockPatients = [
                {
                    id: 1,
                    name: 'محمد علي حسين',
                    phone: '07712345678',
                    age: 34,
                    gender: 'ذكر',
                    bloodType: 'O+',
                    medicalHistory: [
                        { id: 101, date: '2026-06-10', diagnosis: 'إنفلونزا حادة وإرهاق عام مع ارتفاع طفيف في درجات الحرارة', prescription: 'Amoxicillin 500mg (3 times daily), Paracetamol 500mg (as needed)', doctorName: 'د. أحمد البغدادي' }
                    ]
                },
                {
                    id: 2,
                    name: 'فاطمة أحمد رضا',
                    phone: '07812345678',
                    age: 28,
                    gender: 'أنثى',
                    bloodType: 'A-',
                    medicalHistory: [
                        { id: 102, date: '2026-06-20', diagnosis: 'حساسية ربيعية حادة في جفون العينين وصداع خفيف', prescription: 'Tobradex eye drops (4 times daily), Loratadine 10mg (once daily)', doctorName: 'د. علي العيساوي' }
                    ]
                }
            ];
            localStorage.setItem('cc_patients', JSON.stringify(mockPatients));
        }
        if (!localStorage.getItem('cc_requests')) {
            const mockRequests = [
                { id: 1, title: 'مطلوب دواء Enoxaparin 4000 IU بشكل عاجل', desc: 'أبحث عن هذا الدواء لحالة مريض في المستشفى ولم أجده في الصيدليات القريبة بالكرخ.', patientName: 'ياسر محمود الكناني', patientPhone: '07722334455', date: '2026-06-24', status: 'pending' },
                { id: 2, title: 'حجز سونار وتصوير إيكو فوري', desc: 'طلب حجز في مجمع طبي يوفر تصوير إيكو للقلب اليوم في بغداد.', patientName: 'سعاد عبد الله العبيدي', patientPhone: '07809988776', date: '2026-06-23', status: 'fulfilled', fulfilledBy: 'مجمع الشفاء الطبي التخصصي' }
            ];
            localStorage.setItem('cc_requests', JSON.stringify(mockRequests));
        }
    },

    get(key) {
        return JSON.parse(localStorage.getItem('cc_' + key)) || [];
    },

    save(key, data) {
        localStorage.setItem('cc_' + key, JSON.stringify(data));
    },

    add(key, item) {
        const data = this.get(key);
        item.id = Date.now();
        data.push(item);
        this.save(key, data);
        return item;
    },

    update(key, id, updatedFields) {
        let data = this.get(key);
        data = data.map(item => item.id == id ? { ...item, ...updatedFields } : item);
        this.save(key, data);
    }
};

// --- App State ---
const State = {
    activeTab: 'dashboard',
    map: null,
    markers: [],
    currentPatientId: null,
    selectedRegCoords: null,
    mapSelectionMode: false
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    DB.init();
    setupNavigation();
    setupTheme();
    loadDashboardStats();
    initMap();
    renderComplexesList();
    renderPatientsTable();
    renderRequestsBoard();
    setupEventListeners();
});

// --- Theme Management ---
function setupTheme() {
    const savedTheme = localStorage.getItem('cc_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('cc_theme', newTheme);
        updateThemeIcon(newTheme);
        showToast(newTheme === 'dark' ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع المضيء', 'success');
    });
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle-btn i');
    if (theme === 'dark') {
        icon.className = 'lucide-sun';
        lucide.createIcons();
    } else {
        icon.className = 'lucide-moon';
        lucide.createIcons();
    }
}

// --- Navigation Controller ---
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item, .mobile-nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = item.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });
}

function switchTab(tabId) {
    State.activeTab = tabId;
    
    // Update active nav class
    const navItems = document.querySelectorAll('.nav-item, .mobile-nav-item');
    navItems.forEach(item => {
        if (item.getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Toggle Section Display
    const sections = document.querySelectorAll('.view-section');
    sections.forEach(sec => {
        if (sec.id === `${tabId}-section`) {
            sec.classList.add('active');
        } else {
            sec.classList.remove('active');
        }
    });

    // Header title update
    const headerTitle = document.getElementById('header-title');
    const titles = {
        dashboard: 'لوحة التحكم العامة',
        patients: 'إدارة المرضى والسجلات الطبية',
        requests: 'لوحة طلبات الأدوية والحجوزات العاجلة',
        'map-search': 'خريطة العيادات والمجمعات القريبة',
        register: 'تسجيل مجمع طبي / عيادة / صيدلية جديدة'
    };
    headerTitle.textContent = titles[tabId] || 'لوحة التحكم';

    // Map refresh fix on visibility change
    if (tabId === 'map-search' && State.map) {
        setTimeout(() => {
            State.map.invalidateSize();
        }, 200);
    }
}

// --- Dashboard Module ---
function loadDashboardStats() {
    const complexes = DB.get('complexes');
    const patients = DB.get('patients');
    const requests = DB.get('requests');

    document.getElementById('stat-clinics-count').textContent = complexes.filter(c => c.type === 'clinic').length;
    document.getElementById('stat-pharmacies-count').textContent = complexes.filter(c => c.type === 'pharmacy').length;
    document.getElementById('stat-patients-count').textContent = patients.length;
    document.getElementById('stat-requests-count').textContent = requests.filter(r => r.status === 'pending').length;

    // Load recent requests list in dashboard card
    const recentRequestsContainer = document.getElementById('recent-requests-list');
    recentRequestsContainer.innerHTML = '';
    const pendingRequests = requests.filter(r => r.status === 'pending').slice(-3).reverse();

    if (pendingRequests.length === 0) {
        recentRequestsContainer.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 12px; font-size: 13px;">لا توجد طلبات معلقة حالياً</div>';
    } else {
        pendingRequests.forEach(req => {
            const item = document.createElement('div');
            item.style.padding = '12px';
            item.style.borderBottom = '1px solid var(--border)';
            item.style.fontSize = '13px';
            item.innerHTML = `
                <div style="font-weight: 700; color: var(--text-main); margin-bottom: 4px;">${req.title}</div>
                <div style="color: var(--text-muted); font-size:12px;">المريض: ${req.patientName} | بتاريخ: ${req.date}</div>
            `;
            recentRequestsContainer.appendChild(item);
        });
    }
}

// --- Map Search Module ---
function initMap() {
    // Center of Baghdad
    const centerLat = 33.3128;
    const centerLng = 44.3615;

    State.map = L.map('map', {
        zoomControl: false
    }).setView([centerLat, centerLng], 13);

    // Modern OpenStreetMap tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(State.map);

    L.control.zoom({
        position: 'topright'
    }).addTo(State.map);

    // Event on map click (useful for location selection in registration)
    State.map.on('click', (e) => {
        if (State.mapSelectionMode || State.activeTab === 'register') {
            State.selectedRegCoords = e.latlng;
            document.getElementById('reg-lat').value = e.latlng.lat.toFixed(6);
            document.getElementById('reg-lng').value = e.latlng.lng.toFixed(6);
            showToast('تم تحديد الموقع الجغرافي من الخريطة بنجاح!', 'success');
            
            // Draw temporary marker
            if (State.tempRegMarker) {
                State.map.removeLayer(State.tempRegMarker);
            }
            State.tempRegMarker = L.marker(e.latlng, {
                icon: L.divIcon({
                    html: '<i class="lucide-map-pin" style="color: var(--danger); font-size: 32px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));"></i>',
                    className: 'custom-div-icon',
                    iconSize: [32, 32],
                    iconAnchor: [16, 32]
                })
            }).addTo(State.map);
            lucide.createIcons();
        }
    });

    loadMapMarkers();
}

function loadMapMarkers() {
    // Clear existing markers
    State.markers.forEach(m => State.map.removeLayer(m));
    State.markers = [];

    const complexes = DB.get('complexes');
    complexes.forEach(c => {
        let markerColor = 'var(--primary)';
        let markerIcon = 'lucide-stethoscope';

        if (c.type === 'pharmacy') {
            markerColor = 'var(--success)';
            markerIcon = 'lucide-pill';
        } else if (c.type === 'complex') {
            markerColor = 'var(--warning)';
            markerIcon = 'lucide-building-2';
        }

        const iconHtml = `<div class="map-custom-marker" style="background-color: ${markerColor}; color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: var(--shadow-md);">
            <i class="${markerIcon}" style="font-size: 16px;"></i>
        </div>`;

        const marker = L.marker([c.lat, c.lng], {
            icon: L.divIcon({
                html: iconHtml,
                className: 'custom-div-icon',
                iconSize: [38, 38],
                iconAnchor: [19, 38]
            })
        }).addTo(State.map);

        const stars = '★'.repeat(Math.round(c.rating)) + '☆'.repeat(5 - Math.round(c.rating));
        marker.bindPopup(`
            <div style="direction: rtl; text-align: right; font-family: 'Cairo'; width: 220px;">
                <h4 style="margin: 0 0 6px 0; font-size: 14px; font-weight: 700;">${c.name}</h4>
                <div style="font-size: 11px; color: ${markerColor}; font-weight: 700; margin-bottom: 6px;">
                    ${c.type === 'clinic' ? 'عيادة طبية' : c.type === 'pharmacy' ? 'صيدلية' : 'مجمع طبي متكامل'}
                </div>
                <div style="font-size: 12px; margin-bottom: 4px; color: var(--text-muted);">هاتف: ${c.phone}</div>
                <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--warning);">
                    <span>${stars}</span>
                    <span style="color: var(--text-light)">(${c.rating})</span>
                </div>
                <button onclick="window.requestCall('${c.name}', '${c.phone}')" style="margin-top: 8px; width: 100%; border: none; background: var(--primary); color: white; padding: 6px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer;">الاتصال الآن</button>
            </div>
        `);

        State.markers.push(marker);
        marker.complexId = c.id;
    });

    lucide.createIcons();
}

// Global hook for popups
window.requestCall = (name, phone) => {
    alert(`اتصال بـ ${name}:\nرقم الهاتف: ${phone}`);
};

function renderComplexesList(filterType = 'all', searchQuery = '') {
    const complexes = DB.get('complexes');
    const container = document.getElementById('map-complex-list');
    container.innerHTML = '';

    const filtered = complexes.filter(c => {
        const matchesType = filterType === 'all' || c.type === filterType;
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery);
        return matchesType && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 24px; font-size: 13px;">لا توجد نتائج مطابقة</div>';
        return;
    }

    filtered.forEach(c => {
        const starsHtml = '★'.repeat(Math.round(c.rating)) + '☆'.repeat(5 - Math.round(c.rating));
        const typeLabel = c.type === 'clinic' ? 'عيادة طبية' : c.type === 'pharmacy' ? 'صيدلية' : 'مجمع طبي';
        const typeBadgeClass = c.type === 'clinic' ? 'badge-clinic' : c.type === 'pharmacy' ? 'badge-pharmacy' : 'badge-complex';

        const item = document.createElement('div');
        item.className = 'complex-item';
        item.innerHTML = `
            <div class="complex-item-title">${c.name}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span class="badge ${typeBadgeClass}">${typeLabel}</span>
                <div class="rating-stars">${starsHtml} <span style="color: var(--text-light); font-size:11px;">(${c.rating})</span></div>
            </div>
            <div class="complex-item-details">
                <span><i class="lucide-phone" style="font-size:12px; vertical-align: middle;"></i> هاتف: ${c.phone}</span>
                <span style="color: var(--primary); font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; margin-top: 4px;" onclick="focusOnMarker(${c.lat}, ${c.lng}, ${c.id})">
                    <i class="lucide-map-pin" style="font-size: 12px;"></i> عرض على الخريطة
                </span>
            </div>
        `;
        container.appendChild(item);
    });

    lucide.createIcons();
}

function focusOnMarker(lat, lng, complexId) {
    if (State.map) {
        State.map.setView([lat, lng], 15);
        // Find corresponding marker and open popup
        const marker = State.markers.find(m => m.complexId === complexId);
        if (marker) {
            marker.openPopup();
        }
        
        // On mobile, scroll map into view if list is full screen
        if (window.innerWidth <= 992) {
            document.getElementById('map').scrollIntoView({ behavior: 'smooth' });
        }
    }
}

// Global hooks for map events
window.focusOnMarker = focusOnMarker;

// --- Registration Module ---
function registerNewComplex(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const type = document.getElementById('reg-type').value;
    const latVal = document.getElementById('reg-lat').value;
    const lngVal = document.getElementById('reg-lng').value;

    if (!name || !phone || !latVal || !lngVal) {
        showToast('يرجى ملء جميع الحقول وتحديد الموقع على الخريطة', 'danger');
        return;
    }

    const newComplex = {
        name,
        phone,
        type,
        lat: parseFloat(latVal),
        lng: parseFloat(lngVal),
        rating: 5.0, // New complexes start with 5 stars
        reviewsCount: 1
    };

    DB.add('complexes', newComplex);
    showToast('تم تسجيل المجمع بنجاح وإضافته إلى الخريطة!', 'success');

    // Reset Form
    document.getElementById('registration-form').reset();
    if (State.tempRegMarker) {
        State.map.removeLayer(State.tempRegMarker);
        State.tempRegMarker = null;
    }

    // Refresh UI & switch view
    loadMapMarkers();
    renderComplexesList();
    loadDashboardStats();
    switchTab('map-search');
    focusOnMarker(newComplex.lat, newComplex.lng, newComplex.id);
}

// --- Request Board Module ---
function renderRequestsBoard() {
    const requests = DB.get('requests');
    const container = document.getElementById('request-cards-container');
    container.innerHTML = '';

    if (requests.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; color: var(--text-light); text-align: center; padding: 48px;">لا توجد طلبات أدوية مسجلة حالياً</div>';
        return;
    }

    // Reverse order to show newest first
    [...requests].reverse().forEach(req => {
        const badgeClass = req.status === 'pending' ? 'badge-pending' : req.status === 'fulfilled' ? 'badge-fulfilled' : 'badge-cancelled';
        const badgeText = req.status === 'pending' ? 'بانتظار التلبية' : req.status === 'fulfilled' ? 'تمت التلبية' : 'ملغى';
        
        let actionButton = '';
        if (req.status === 'pending') {
            actionButton = `<button class="btn btn-success btn-sm btn-full" onclick="openFulfillModal(${req.id})">
                <i class="lucide-check-circle" style="font-size:14px;"></i> تلبية الطلب الآن
            </button>`;
        } else if (req.status === 'fulfilled') {
            actionButton = `<div style="text-align: center; color: var(--success); font-weight: 700; font-size:12px; background: var(--success-light); padding: 8px; border-radius: 4px;">
                تمت التلبية بواسطة: ${req.fulfilledBy}
            </div>`;
        }

        const card = document.createElement('div');
        card.className = 'request-card';
        card.innerHTML = `
            <div class="request-card-header">
                <div class="request-card-title">${req.title}</div>
                <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="request-card-desc">${req.desc}</div>
            <div style="font-size:12px; color: var(--text-muted); margin-top: auto;">
                <strong>صاحب الطلب:</strong> ${req.patientName} <br>
                <strong>رقم التواصل:</strong> ${req.patientPhone}
            </div>
            <div class="request-card-footer">
                <span>تاريخ النشر: ${req.date}</span>
            </div>
            <div style="margin-top: 8px;">
                ${actionButton}
            </div>
        `;
        container.appendChild(card);
    });

    lucide.createIcons();
}

function createNewRequest(e) {
    e.preventDefault();
    const title = document.getElementById('req-title').value.trim();
    const desc = document.getElementById('req-desc').value.trim();
    const patientName = document.getElementById('req-patient-name').value.trim();
    const patientPhone = document.getElementById('req-patient-phone').value.trim();

    if (!title || !desc || !patientName || !patientPhone) {
        showToast('يرجى ملء جميع حقول الطلب', 'danger');
        return;
    }

    const newRequest = {
        title,
        desc,
        patientName,
        patientPhone,
        date: new Date().toISOString().split('T')[0],
        status: 'pending'
    };

    DB.add('requests', newRequest);
    showToast('تم نشر طلبك وتعميمه على كافة المجمعات والصيدليات!', 'success');
    
    // Close Modal and Reset Form
    closeModal('new-request-modal');
    document.getElementById('new-request-form').reset();

    // Refresh UI
    renderRequestsBoard();
    loadDashboardStats();
}

let activeFulfillRequestId = null;
function openFulfillModal(requestId) {
    activeFulfillRequestId = requestId;
    const complexes = DB.get('complexes');
    const select = document.getElementById('fulfill-complex-select');
    select.innerHTML = '';

    complexes.forEach(c => {
        const option = document.createElement('option');
        option.value = c.name;
        option.textContent = `${c.name} (${c.type === 'pharmacy' ? 'صيدلية' : 'مجمع طبي'})`;
        select.appendChild(option);
    });

    openModal('fulfill-request-modal');
}

function submitFulfillRequest() {
    const selectedComplexName = document.getElementById('fulfill-complex-select').value;
    if (!selectedComplexName) return;

    DB.update('requests', activeFulfillRequestId, {
        status: 'fulfilled',
        fulfilledBy: selectedComplexName
    });

    showToast('تم تسجيل تلبية الطلب، شكراً لمساهمتكم!', 'success');
    closeModal('fulfill-request-modal');
    renderRequestsBoard();
    loadDashboardStats();
}

// Expose hooks globally
window.openFulfillModal = openFulfillModal;
window.submitFulfillRequest = submitFulfillRequest;

// --- Patients & Medical History Module ---
function renderPatientsTable() {
    const patients = DB.get('patients');
    const tbody = document.querySelector('#patients-table tbody');
    tbody.innerHTML = '';

    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 24px; color:var(--text-light);">لا يوجد مرضى مسجلين</td></tr>';
        return;
    }

    patients.forEach(pat => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${pat.name}</strong></td>
            <td>${pat.phone}</td>
            <td>${pat.age}</td>
            <td>${pat.gender}</td>
            <td><span style="font-weight: 700; color: var(--danger);">${pat.bloodType}</span></td>
            <td style="display: flex; gap: 8px;">
                <button class="btn btn-outline-primary btn-sm" onclick="viewPatientMedicalHistory(${pat.id})">
                    <i class="lucide-folder-open" style="font-size:14px;"></i> الملف الطبي
                </button>
                <button class="btn btn-primary btn-sm" onclick="openPrescriptionModal(${pat.id}, '${pat.name}')">
                    <i class="lucide-clipboard-signature" style="font-size:14px;"></i> صرف دواء (روشتة)
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });

    lucide.createIcons();
}

function handleAddPatient(e) {
    e.preventDefault();
    const name = document.getElementById('pat-name').value.trim();
    const phone = document.getElementById('pat-phone').value.trim();
    const age = parseInt(document.getElementById('pat-age').value);
    const gender = document.getElementById('pat-gender').value;
    const bloodType = document.getElementById('pat-blood').value;

    if (!name || !phone || isNaN(age)) {
        showToast('يرجى ملء كافة تفاصيل المريض الأساسية', 'danger');
        return;
    }

    const newPatient = {
        name,
        phone,
        age,
        gender,
        bloodType,
        medicalHistory: []
    };

    DB.add('patients', newPatient);
    showToast('تم تسجيل المريض الجديد بنجاح في قاعدة البيانات المحلية!', 'success');
    
    // Clear and Close
    closeModal('new-patient-modal');
    document.getElementById('new-patient-form').reset();
    
    // Refresh Table
    renderPatientsTable();
    loadDashboardStats();
}

function viewPatientMedicalHistory(patientId) {
    const patients = DB.get('patients');
    const patient = patients.find(p => p.id == patientId);
    if (!patient) return;

    State.currentPatientId = patientId;

    // Set side panel info
    document.getElementById('pat-hist-name').textContent = patient.name;
    document.getElementById('pat-hist-avatar-initial').textContent = patient.name.charAt(0);
    document.getElementById('pat-hist-phone').textContent = patient.phone;
    document.getElementById('pat-hist-age').textContent = patient.age;
    document.getElementById('pat-hist-gender').textContent = patient.gender;
    document.getElementById('pat-hist-blood').textContent = patient.bloodType;

    // Render Timeline
    const timeline = document.getElementById('medical-timeline');
    timeline.innerHTML = '';

    if (!patient.medicalHistory || patient.medicalHistory.length === 0) {
        timeline.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 24px;">سجل الزيارات والملف الطبي فارغ للمريض</div>';
    } else {
        // Show newest visit first
        [...patient.medicalHistory].reverse().forEach(visit => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            item.innerHTML = `
                <div class="timeline-content">
                    <div class="timeline-date">${visit.date} - بواسطة: ${visit.doctorName}</div>
                    <div class="timeline-title">${visit.diagnosis}</div>
                    <div class="timeline-desc">
                        <strong>الوصفة الطبية / الأدوية المصروفة:</strong> <br>
                        <span style="font-family: 'Outfit'; color: var(--primary); font-weight:600;">${visit.prescription}</span>
                        <div style="margin-top: 8px;">
                            <button class="btn btn-secondary btn-sm" onclick="printPrescriptionDirectly('${patient.name}', '${visit.date}', '${visit.doctorName}', '${visit.diagnosis}', '${visit.prescription}')">
                                <i class="lucide-printer" style="font-size:12px;"></i> طباعة الوصفة الطبية
                            </button>
                        </div>
                    </div>
                </div>
            `;
            timeline.appendChild(item);
        });
    }

    // Toggle view from Patient List to Medical History view
    document.getElementById('patients-list-view').style.display = 'none';
    document.getElementById('patients-detail-view').style.display = 'grid';
    lucide.createIcons();
}

function closePatientDetailView() {
    document.getElementById('patients-detail-view').style.display = 'none';
    document.getElementById('patients-list-view').style.display = 'block';
}

let activePrescriptionPatientId = null;
function openPrescriptionModal(patientId, patientName) {
    activePrescriptionPatientId = patientId;
    document.getElementById('presc-patient-name').value = patientName;
    openModal('prescription-modal');
}

function submitPrescriptionForm(e) {
    e.preventDefault();
    const diagnosis = document.getElementById('presc-diagnosis').value.trim();
    const prescription = document.getElementById('presc-meds').value.trim();
    const doctorName = document.getElementById('presc-doctor').value.trim();

    if (!diagnosis || !prescription || !doctorName) {
        showToast('يرجى إدخال التشخيص والأدوية واسم الطبيب المعالج', 'danger');
        return;
    }

    const patients = DB.get('patients');
    const patientIndex = patients.findIndex(p => p.id == activePrescriptionPatientId);
    
    if (patientIndex !== -1) {
        const newVisit = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            diagnosis,
            prescription,
            doctorName
        };

        if (!patients[patientIndex].medicalHistory) {
            patients[patientIndex].medicalHistory = [];
        }

        patients[patientIndex].medicalHistory.push(newVisit);
        DB.save('patients', patients);

        showToast('تم حفظ الملف الطبي وصرف الدواء بنجاح!', 'success');
        closeModal('prescription-modal');
        document.getElementById('prescription-form').reset();

        // Refresh and display history detail view if it's currently focused on that patient
        if (State.currentPatientId == activePrescriptionPatientId) {
            viewPatientMedicalHistory(activePrescriptionPatientId);
        }
        renderPatientsTable();

        // Offer instant Print
        printPrescriptionDirectly(patients[patientIndex].name, newVisit.date, doctorName, diagnosis, prescription);
    }
}

function printPrescriptionDirectly(patientName, date, doctorName, diagnosis, prescription) {
    // Generate printing iframe or temporary element
    let printContainer = document.getElementById('print-prescription-container');
    if (!printContainer) {
        printContainer = document.createElement('div');
        printContainer.id = 'print-prescription-container';
        printContainer.className = 'print-prescription-only';
        document.body.appendChild(printContainer);
    }

    printContainer.innerHTML = `
        <div style="border: 2px solid #000; padding: 30px; font-family: 'Cairo'; min-height: 400px; position:relative; background: #fff; color: #000;">
            <div style="text-align: center; border-bottom: 2px double #000; padding-bottom: 15px; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size:24px;">الوصفة الطبية الرسمية</h2>
                <h4 style="margin: 5px 0 0 0; color: #555;">العيادة الطبية / المجمع الطبي المشترك</h4>
            </div>
            
            <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 20px;">
                <div><strong>اسم المريض:</strong> ${patientName}</div>
                <div><strong>التاريخ:</strong> ${date}</div>
            </div>
            
            <div style="font-size: 14px; margin-bottom: 20px;">
                <strong>الطبيب المعالج:</strong> ${doctorName} <br>
                <strong>التشخيص الطبي:</strong> ${diagnosis}
            </div>

            <hr style="border-top: 1px solid #000; margin-bottom: 20px;">

            <div style="font-size: 18px; line-height: 1.8;">
                <strong style="font-size: 20px; font-family: 'Outfit'; display:block; margin-bottom: 10px;">Rx:</strong>
                <div style="font-family: 'Outfit'; white-space: pre-line; padding-right: 15px;">${prescription}</div>
            </div>

            <div style="position: absolute; bottom: 30px; left: 30px; text-align: left; font-size: 12px;">
                توقيع الطبيب / الختم الرسمي <br><br>
                __________________
            </div>
        </div>
    `;

    window.print();
}

// Expose medical modules globally
window.viewPatientMedicalHistory = viewPatientMedicalHistory;
window.closePatientDetailView = closePatientDetailView;
window.openPrescriptionModal = openPrescriptionModal;
window.printPrescriptionDirectly = printPrescriptionDirectly;

// --- Event Listeners Setup ---
function setupEventListeners() {
    // Map view search input
    const mapSearchInput = document.getElementById('map-search-input');
    const filterPills = document.querySelectorAll('.filter-pill');

    let currentMapFilter = 'all';
    let currentMapSearch = '';

    if (mapSearchInput) {
        mapSearchInput.addEventListener('input', (e) => {
            currentMapSearch = e.target.value;
            renderComplexesList(currentMapFilter, currentMapSearch);
        });
    }

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentMapFilter = pill.getAttribute('data-type');
            renderComplexesList(currentMapFilter, currentMapSearch);
        });
    });

    // Forms submissions
    document.getElementById('registration-form').addEventListener('submit', registerNewComplex);
    document.getElementById('new-request-form').addEventListener('submit', createNewRequest);
    document.getElementById('new-patient-form').addEventListener('submit', handleAddPatient);
    document.getElementById('prescription-form').addEventListener('submit', submitPrescriptionForm);

    // Patient list search
    const patientSearchInput = document.getElementById('patient-search-input');
    if (patientSearchInput) {
        patientSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const patients = DB.get('patients');
            const filtered = patients.filter(p => p.name.toLowerCase().includes(query) || p.phone.includes(query));
            
            // Re-render only matching patients
            const tbody = document.querySelector('#patients-table tbody');
            tbody.innerHTML = '';
            if (filtered.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 24px; color:var(--text-light);">لا توجد نتائج مطابقة</td></tr>';
                return;
            }
            filtered.forEach(pat => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${pat.name}</strong></td>
                    <td>${pat.phone}</td>
                    <td>${pat.age}</td>
                    <td>${pat.gender}</td>
                    <td><span style="font-weight: 700; color: var(--danger);">${pat.bloodType}</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="btn btn-outline-primary btn-sm" onclick="viewPatientMedicalHistory(${pat.id})">
                            <i class="lucide-folder-open" style="font-size:14px;"></i> الملف الطبي
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="openPrescriptionModal(${pat.id}, '${pat.name}')">
                            <i class="lucide-clipboard-signature" style="font-size:14px;"></i> صرف دواء (روشتة)
                        </button>
                    </td>
                `;
                tbody.appendChild(row);
            });
            lucide.createIcons();
        });
    }

    // Modal closures on overlay click
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// --- UI Utilities ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        // If registering, notify map coordinates mode
        if (modalId === 'registration-form') {
            State.mapSelectionMode = true;
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        if (modalId === 'registration-form') {
            State.mapSelectionMode = false;
        }
    }
}

function showToast(message, type = 'primary') {
    const container = document.getElementById('toast-notification-container') || (() => {
        const c = document.createElement('div');
        c.id = 'toast-notification-container';
        c.className = 'toast-container';
        document.body.appendChild(c);
        return c;
    })();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'lucide-info';
    if (type === 'success') icon = 'lucide-check-circle';
    else if (type === 'danger') icon = 'lucide-alert-triangle';
    else if (type === 'warning') icon = 'lucide-alert-circle';

    toast.innerHTML = `
        <i class="${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 3500);
}

// Expose modal and toast hooks globally
window.openModal = openModal;
window.closeModal = closeModal;
window.showToast = showToast;
