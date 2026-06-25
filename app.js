// CliniBook Hub - Medical Social Network Logic & Local Database Engine

// --- 1. LOCAL STORAGE DATABASE ENGINE ---
const DB = {
    init() {
        // Initial Complexes (Medical Entities/Profiles)
        if (!localStorage.getItem('cb_complexes')) {
            const mockComplexes = [
                { id: 1, name: 'مجمع الشفاء الطبي التخصصي', type: 'complex', phone: '07701234567', lat: 33.3128, lng: 44.3615, rating: 4.8, reviewsCount: 24 },
                { id: 2, name: 'صيدلية الهلال المركزية', type: 'pharmacy', phone: '07801234567', lat: 33.3150, lng: 44.3650, rating: 4.5, reviewsCount: 18 },
                { id: 3, name: 'عيادة الدكتور أحمد البغدادي لطب الأطفال', type: 'clinic', phone: '07901234567', lat: 33.3100, lng: 44.3580, rating: 4.9, reviewsCount: 32 },
                { id: 4, name: 'مجمع النخبة الطبي التخصصي', type: 'complex', phone: '07501234567', lat: 33.3200, lng: 44.3700, rating: 4.7, reviewsCount: 15 }
            ];
            localStorage.setItem('cb_complexes', JSON.stringify(mockComplexes));
        }

        // Initial Public Social Posts
        if (!localStorage.getItem('cb_posts')) {
            const mockPosts = [
                {
                    id: 201,
                    userId: 2,
                    userName: 'صيدلية الهلال المركزية',
                    userType: 'pharmacy',
                    content: 'تنويه هام للمرضى الأعزاء: متوفر لدينا حالياً كميات محدودة من حقن (Enoxaparin 4000 IU) المضادة للتخثر وبسعر نقابي مدعوم. يرجى إحضار وصفة طبية رسمية عند الحضور لتأكيد الصرف لحاملي الروشتات.',
                    date: 'منذ ساعتين',
                    type: 'medicine',
                    likes: [1, 3],
                    comments: [
                        { id: 301, userName: 'عيادة الدكتور أحمد البغدادي لطب الأطفال', userType: 'clinic', content: 'شكراً جزيلاً لجهودكم وتوفير هذا الدواء الشحيح.', date: 'منذ ساعة' }
                    ]
                },
                {
                    id: 202,
                    userId: 1,
                    userName: 'مجمع الشفاء الطبي التخصصي',
                    userType: 'complex',
                    content: 'يسر مجمع الشفاء الطبي التخصصي أن يعلن عن انضمام الأخصائي الدكتور كمال الحكيم، أخصائي جراحة المفاصل والعظام، لجدول عيادات المجمع. تبدأ المواعيد من يوم السبت القادم من الساعة 3 ظهراً حتى 7 مساءً.',
                    date: 'منذ 5 ساعات',
                    type: 'schedule',
                    likes: [2, 4],
                    comments: []
                },
                {
                    id: 203,
                    userId: 3,
                    userName: 'عيادة الدكتور أحمد البغدادي لطب الأطفال',
                    userType: 'clinic',
                    content: 'نصيحة طبية اليوم: يرجى تجنب التعرض المباشر لأشعة الشمس خلال ساعات الظهيرة مع تزايد درجات الحرارة، والحرص على شرب الأطفال لكميات كافية من السوائل لتجنب الجفاف والضربات الحرارية.',
                    date: 'أمس',
                    type: 'general',
                    likes: [1, 2],
                    comments: []
                }
            ];
            localStorage.setItem('cb_posts', JSON.stringify(mockPosts));
        }

        // Initial Patient Requests
        if (!localStorage.getItem('cb_requests')) {
            const mockRequests = [
                {
                    id: 401,
                    title: 'بحث عاجل عن دواء Clexane 4000',
                    desc: 'أبحث عن علبتين من هذا الدواء لوالدتي المريضة بعد خروجها من عملية جراحية، أرجو الإفادة من أي صيدلية قريبة يتوفر لديها.',
                    patientName: 'ياسين المفرجي',
                    patientPhone: '07722334455',
                    date: '2026-06-25',
                    status: 'pending',
                    replies: [
                        { id: 501, userName: 'صيدلية الهلال المركزية', userType: 'pharmacy', content: 'أهلاً بك أخي العزيز. متوفر لدينا الدواء في صيدلية الهلال. يمكنك القدوم أو الاتصال بنا على الرقم 07801234567 لحجزها لك.', date: 'منذ ساعة' }
                    ]
                },
                {
                    id: 402,
                    title: 'مطلوب موعد سونار عاجل لحالة طارئة',
                    desc: 'أحتاج حجز فوري لتصوير إيكو/سونار للبطن اليوم في مجمع طبي قريب من الكرادة.',
                    patientName: 'أم مريم الجبوري',
                    patientPhone: '07809988776',
                    date: '2026-06-24',
                    status: 'fulfilled',
                    fulfilledBy: 'مجمع الشفاء الطبي التخصصي',
                    replies: []
                }
            ];
            localStorage.setItem('cb_requests', JSON.stringify(mockRequests));
        }

        // Active Patient Database (Internal Clinical Records)
        if (!localStorage.getItem('cb_patients')) {
            const mockPatients = [
                {
                    id: 1,
                    name: 'أحمد جاسم محمد',
                    phone: '07712345678',
                    age: 45,
                    gender: 'ذكر',
                    bloodType: 'A+',
                    medicalHistory: [
                        { id: 101, date: '2026-06-15', diagnosis: 'ارتفاع في ضغط الدم الشرياني مع صداع خلفي', prescription: 'Concor 5mg (1 tab in morning)\nAmlodipine 5mg (1 tab at night)', doctorName: 'د. أحمد البغدادي' }
                    ]
                },
                {
                    id: 2,
                    name: 'يسرى عبد الحسين',
                    phone: '07812345678',
                    age: 32,
                    gender: 'أنثى',
                    bloodType: 'O-',
                    medicalHistory: [
                        { id: 102, date: '2026-06-22', diagnosis: 'التهاب مجاري تنفسية حاد', prescription: 'Zithromax 500mg (1 tab daily for 3 days)\nSolpred 5mg (2 tabs daily)', doctorName: 'د. علي العراقي' }
                    ]
                }
            ];
            localStorage.setItem('cb_patients', JSON.stringify(mockPatients));
        }

        // Setup Active User Profile ID (Simulates logged-in medical entity)
        if (!localStorage.getItem('cb_active_user')) {
            localStorage.setItem('cb_active_user', '1'); // Default as 'مجمع الشفاء'
        }
    },

    get(key) {
        return JSON.parse(localStorage.getItem('cb_' + key)) || [];
    },

    save(key, data) {
        localStorage.setItem('cb_' + key, JSON.stringify(data));
    },

    add(key, item) {
        const data = this.get(key);
        item.id = Date.now();
        data.push(item);
        this.save(key, data);
        return item;
    }
};

// --- 2. GLOBAL STATE MANAGEMENT ---
const State = {
    activeTab: 'timeline',
    activeUser: null, // Holds active complex profile
    maps: {
        mini: null,
        big: null
    },
    markers: [],
    selectedCoordinates: null,
    viewingProfileId: null // ID of profile currently being viewed
};

// --- 3. APPLICATION RUN TIME START ---
document.addEventListener('DOMContentLoaded', () => {
    DB.init();
    loadActiveUser();
    setupActiveUserSelector();
    setupNavigation();
    setupTheme();
    
    // Render Feed components
    renderTimelineFeed();
    renderUrgentRequestsWidget();
    renderComplexesList();
    renderPatientsTable();
    renderRequestsPage();
    
    // Setup Interactive Maps
    initMiniMap();
    initBigMap();
    
    // Bind buttons/forms
    setupEventListeners();
});

// --- 4. THEME & SWITCH MODE SYSTEM ---
function setupTheme() {
    const savedTheme = localStorage.getItem('cb_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggleIcon(savedTheme);

    document.getElementById('theme-btn').addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('cb_theme', newTheme);
        updateThemeToggleIcon(newTheme);
        showToast(newTheme === 'dark' ? 'تم تشغيل الوضع الداكن' : 'تم تشغيل الوضع الفاتح', 'success');
    });
}

function updateThemeToggleIcon(theme) {
    const icon = document.querySelector('#theme-btn i');
    if (icon) {
        icon.className = theme === 'dark' ? 'lucide-sun' : 'lucide-moon';
        lucide.createIcons();
    }
}

// --- 5. ACTIVE ACCOUNT / PROFILE SIMULATION ---
function loadActiveUser() {
    const activeId = parseInt(localStorage.getItem('cb_active_user'));
    const complexes = DB.get('complexes');
    State.activeUser = complexes.find(c => c.id === activeId) || complexes[0];
    
    // Update Sidebar details
    document.getElementById('side-active-name').textContent = State.activeUser.name;
    document.getElementById('side-active-avatar').textContent = State.activeUser.name.charAt(0);
    document.getElementById('side-active-type').textContent = getTypeText(State.activeUser.type);

    // Update Header active widget
    document.getElementById('header-active-name').textContent = State.activeUser.name;
    document.getElementById('header-active-avatar').textContent = State.activeUser.name.charAt(0);
}

function setupActiveUserSelector() {
    const complexes = DB.get('complexes');
    const select = document.getElementById('switch-user-select');
    if (select) {
        select.innerHTML = '';
        complexes.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = `${c.name} (${getTypeText(c.type)})`;
            if (c.id === State.activeUser.id) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });

        select.addEventListener('change', (e) => {
            localStorage.setItem('cb_active_user', e.target.value);
            loadActiveUser();
            showToast(`تم تبديل الحساب النشط إلى: ${State.activeUser.name}`, 'success');
            // Refresh relative contents
            renderTimelineFeed();
            renderUrgentRequestsWidget();
            renderRequestsPage();
            renderPatientsTable();
            closeModal('switch-user-modal');
        });
    }
}

function getTypeText(type) {
    if (type === 'clinic') return 'عيادة طبية خاصة';
    if (type === 'pharmacy') return 'صيدلية';
    return 'مجمع طبي متكامل';
}

// --- 6. NAVIGATION ROUTING ---
function setupNavigation() {
    const links = document.querySelectorAll('.nav-link, .mobile-nav-item');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

function switchTab(tabId) {
    State.activeTab = tabId;

    // Toggle active class on links
    const links = document.querySelectorAll('.nav-link, .mobile-nav-item');
    links.forEach(l => {
        if (l.getAttribute('data-tab') === tabId) {
            l.classList.add('active');
        } else {
            l.classList.remove('active');
        }
    });

    // Show/Hide section divs
    const sections = document.querySelectorAll('.view-section');
    sections.forEach(s => {
        if (s.id === `${tabId}-section`) {
            s.classList.add('active');
        } else {
            s.classList.remove('active');
        }
    });

    // Invalidate maps to fix render issues when tab becomes visible
    if (tabId === 'timeline' && State.maps.mini) {
        setTimeout(() => State.maps.mini.invalidateSize(), 150);
    }
    if (tabId === 'map-search' && State.maps.big) {
        setTimeout(() => State.maps.big.invalidateSize(), 150);
    }
}

// --- 7. SOCIAL TIMELINE & POSTS MODULE ---
let activePostTypeFilter = 'general';

function setPostTypeFilter(type) {
    activePostTypeFilter = type;
    const btns = document.querySelectorAll('.post-type-btn');
    btns.forEach(b => {
        if (b.getAttribute('data-type') === type) {
            b.classList.add('active');
        } else {
            b.classList.remove('active');
        }
    });
}

window.setPostTypeFilter = setPostTypeFilter;

function submitNewPost() {
    const textEl = document.getElementById('post-textarea');
    const content = textEl.value.trim();
    if (!content) {
        showToast('يرجى كتابة نص المنشور أولاً', 'warning');
        return;
    }

    const newPost = {
        userId: State.activeUser.id,
        userName: State.activeUser.name,
        userType: State.activeUser.type,
        content: content,
        date: 'الآن',
        type: activePostTypeFilter,
        likes: [],
        comments: []
    };

    DB.add('posts', newPost);
    textEl.value = '';
    showToast('تم النشر على التايملاين الطبي العام بنجاح!', 'success');
    renderTimelineFeed();
}

window.submitNewPost = submitNewPost;

function renderTimelineFeed() {
    const posts = DB.get('posts');
    const container = document.getElementById('timeline-posts-container');
    if (!container) return;

    container.innerHTML = '';

    if (posts.length === 0) {
        container.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 48px; background: var(--bg-card); border-radius: var(--radius-md); border:1px solid var(--border)">لا توجد منشورات طبية حالياً. ابدأ بنشر منشورك الأول!</div>';
        return;
    }

    // Sort to show newest first
    [...posts].reverse().forEach(post => {
        const postCard = document.createElement('div');
        postCard.className = 'post-card';
        
        let typeBadgeClass = 'badge-announcement';
        let typeLabel = 'إعلان طبي';
        if (post.type === 'medicine') {
            typeBadgeClass = 'badge-medicine';
            typeLabel = 'توفر دواء';
        } else if (post.type === 'schedule') {
            typeBadgeClass = 'badge-schedule';
            typeLabel = 'جدول الدوام';
        }

        const isLiked = post.likes.includes(State.activeUser.id);
        const likeBtnClass = isLiked ? 'post-action-btn liked' : 'post-action-btn';
        
        // Render comments
        let commentsHtml = '';
        post.comments.forEach(c => {
            const initial = c.userName ? c.userName.charAt(0) : 'م';
            commentsHtml += `
                <div class="comment-item">
                    <div class="comment-avatar">${initial}</div>
                    <div class="comment-bubble">
                        <div class="comment-author-name">${c.userName} <span style="font-size:10px; font-weight:normal; color:var(--text-light)">(${getTypeLabelArabic(c.userType)})</span></div>
                        <div class="comment-text">${c.content}</div>
                        <div class="comment-time">${c.date}</div>
                    </div>
                </div>
            `;
        });

        postCard.innerHTML = `
            <div class="post-header">
                <div class="post-author" onclick="viewMedicalProfile(${post.userId})">
                    <div class="post-author-avatar">${post.userName.charAt(0)}</div>
                    <div class="post-meta">
                        <span class="post-author-name">${post.userName}</span>
                        <span class="post-time">${post.date}</span>
                    </div>
                </div>
                <span class="badge ${typeBadgeClass}">${typeLabel}</span>
            </div>
            
            <div class="post-content">${post.content}</div>
            
            <div class="post-footer">
                <div class="post-footer-stats">
                    <span id="likes-count-${post.id}"><i class="lucide-thumbs-up" style="font-size:13px; vertical-align:middle;"></i> ${post.likes.length} إعجاب</span>
                    <span><i class="lucide-message-square" style="font-size:13px; vertical-align:middle;"></i> ${post.comments.length} تعليق</span>
                </div>
            </div>

            <div class="post-actions-row">
                <button class="${likeBtnClass}" onclick="likePost(${post.id})">
                    <i class="lucide-thumbs-up"></i>
                    <span>إعجاب</span>
                </button>
                <button class="post-action-btn" onclick="focusCommentInput(${post.id})">
                    <i class="lucide-message-square"></i>
                    <span>تعليق</span>
                </button>
            </div>

            <div class="comments-section">
                <div class="comment-list" id="comments-list-${post.id}">
                    ${commentsHtml}
                </div>
                
                <div class="comment-input-wrap">
                    <input type="text" class="comment-input" id="comment-input-${post.id}" placeholder="اكتب تعليقاً طبياً أو استفساراً...">
                    <button class="comment-submit-btn" onclick="submitComment(${post.id})">
                        <i class="lucide-send" style="font-size: 14px;"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(postCard);
    });

    lucide.createIcons();
}

function likePost(postId) {
    const posts = DB.get('posts');
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const likes = posts[postIndex].likes;
    const userIndex = likes.indexOf(State.activeUser.id);

    if (userIndex === -1) {
        likes.push(State.activeUser.id);
    } else {
        likes.splice(userIndex, 1);
    }

    DB.save('posts', posts);
    renderTimelineFeed();
    
    // If viewing a profile, render it too to update counts
    if (State.activeTab === 'profile-view') {
        renderMedicalProfile(State.viewingProfileId);
    }
}

function focusCommentInput(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    if (input) input.focus();
}

function submitComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    if (!text) return;

    const posts = DB.get('posts');
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const comment = {
        id: Date.now(),
        userName: State.activeUser.name,
        userType: State.activeUser.type,
        content: text,
        date: 'الآن'
    };

    posts[postIndex].comments.push(comment);
    DB.save('posts', posts);
    input.value = '';
    
    renderTimelineFeed();
    if (State.activeTab === 'profile-view') {
        renderMedicalProfile(State.viewingProfileId);
    }
}

window.likePost = likePost;
window.focusCommentInput = focusCommentInput;
window.submitComment = submitComment;

function getTypeLabelArabic(type) {
    if (type === 'clinic') return 'عيادة';
    if (type === 'pharmacy') return 'صيدلية';
    return 'مجمع طبي';
}

// --- 8. PATIENT REQUEST TIMELINE WIDGET ---
function renderUrgentRequestsWidget() {
    const requests = DB.get('requests');
    const container = document.getElementById('urgent-requests-container');
    if (!container) return;

    container.innerHTML = '';
    const pending = requests.filter(r => r.status === 'pending').slice(-4).reverse();

    if (pending.length === 0) {
        container.innerHTML = '<div style="color: var(--text-light); font-size:12px; text-align:center; padding:12px;">لا توجد طلبات أدوية معلقة حالياً</div>';
        return;
    }

    pending.forEach(req => {
        const item = document.createElement('div');
        item.className = 'urgent-request-item';
        item.innerHTML = `
            <div class="urgent-request-title">${req.title}</div>
            <div class="urgent-request-desc">${req.desc}</div>
            <div style="font-size: 10px; color: var(--text-light); margin-top: 6px; display:flex; justify-content:space-between;">
                <span>المريض: ${req.patientName}</span>
                <span style="color: var(--primary); font-weight:700;" onclick="viewRequestDetailsFromWidget(${req.id})">تلبية أو رد ←</span>
            </div>
        `;
        container.appendChild(item);
    });
}

function viewRequestDetailsFromWidget(requestId) {
    switchTab('requests');
    setTimeout(() => {
        const targetCard = document.getElementById(`request-card-${requestId}`);
        if (targetCard) {
            targetCard.scrollIntoView({ behavior: 'smooth' });
            targetCard.style.boxShadow = '0 0 0 3px var(--primary)';
            setTimeout(() => {
                targetCard.style.boxShadow = 'var(--shadow-sm)';
            }, 2500);
        }
    }, 200);
}

window.viewRequestDetailsFromWidget = viewRequestDetailsFromWidget;

// --- 9. PUBLIC REQUESTS FEED & RESPONSES PAGE ---
function renderRequestsPage() {
    const requests = DB.get('requests');
    const container = document.getElementById('requests-cards-feed');
    if (!container) return;

    container.innerHTML = '';

    if (requests.length === 0) {
        container.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 48px;">لا توجد طلبات مسجلة حالياً</div>';
        return;
    }

    [...requests].reverse().forEach(req => {
        const badgeClass = req.status === 'pending' ? 'badge-pending' : 'badge-fulfilled';
        const badgeText = req.status === 'pending' ? 'بانتظار التلبية' : 'تمت التلبية';

        // Render replies
        let repliesHtml = '';
        if (req.replies && req.replies.length > 0) {
            req.replies.forEach(rep => {
                repliesHtml += `
                    <div style="background-color: var(--bg-app); border-right: 3px solid var(--primary); padding: 8px 12px; margin-top: 6px; border-radius: var(--radius-sm); font-size:12px;">
                        <strong>${rep.userName} (${getTypeLabelArabic(rep.userType)}):</strong> ${rep.content}
                        <div style="font-size:9px; color:var(--text-light); text-align:left;">${rep.date}</div>
                    </div>
                `;
            });
        }

        // Quick fulfill action
        let actionBtn = '';
        if (req.status === 'pending') {
            actionBtn = `
                <div style="display:flex; gap:8px; margin-top: 8px;">
                    <button class="btn btn-success btn-sm" style="flex-grow:1;" onclick="fulfillPatientRequest(${req.id})">
                        <i class="lucide-check-circle" style="font-size:12px;"></i> تلبية وتوفير الطلب
                    </button>
                </div>
            `;
        } else {
            actionBtn = `
                <div style="background-color: var(--success-light); color: var(--success); font-size: 12px; font-weight:700; text-align:center; padding: 8px; border-radius:4px; margin-top:8px;">
                     تم توفيره بواسطة: ${req.fulfilledBy || 'أحد المجمعات'}
                </div>
            `;
        }

        const card = document.createElement('div');
        card.className = 'post-card';
        card.id = `request-card-${req.id}`;
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <h3 style="font-size: 15px; font-weight: 800; color:var(--text-main);"><i class="lucide-clipboard-list" style="color:var(--primary); vertical-align:middle; margin-left:6px;"></i> ${req.title}</h3>
                <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            
            <div style="font-size:13px; color: var(--text-muted); line-height:1.6; margin: 8px 0;">${req.desc}</div>
            
            <div style="font-size: 12px; color: var(--text-light); background: var(--bg-input); padding: 8px; border-radius:4px;">
                <strong>المريض المستفيد:</strong> ${req.patientName} | <strong>للاتصال:</strong> ${req.patientPhone}
            </div>

            <div style="border-top:1px solid var(--border); padding-top:10px; margin-top:10px;">
                <h4 style="font-size:12px; font-weight:700; color:var(--text-muted);">عروض وردود المجمعات والصيدليات:</h4>
                <div id="request-replies-${req.id}">
                    ${repliesHtml || '<div style="color:var(--text-light); font-size:11px; padding:6px 0;">لا توجد ردود بعد. كن أول من يكتب رداً!</div>'}
                </div>
            </div>

            ${actionBtn}

            <div class="comment-input-wrap" style="margin-top: 10px;">
                <input type="text" class="comment-input" id="request-reply-input-${req.id}" placeholder="اكتب رداً أو عرضاً لتوفير الطلب...">
                <button class="comment-submit-btn" onclick="submitRequestReply(${req.id})">
                    <i class="lucide-message-square" style="font-size: 14px;"></i>
                </button>
            </div>
        `;
        container.appendChild(card);
    });

    lucide.createIcons();
}

function submitRequestReply(requestId) {
    const input = document.getElementById(`request-reply-input-${requestId}`);
    const text = input.value.trim();
    if (!text) return;

    const requests = DB.get('requests');
    const reqIndex = requests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return;

    if (!requests[reqIndex].replies) {
        requests[reqIndex].replies = [];
    }

    requests[reqIndex].replies.push({
        id: Date.now(),
        userName: State.activeUser.name,
        userType: State.activeUser.type,
        content: text,
        date: 'الآن'
    });

    DB.save('requests', requests);
    input.value = '';
    showToast('تمت إضافة ردك وعرضك بنجاح!', 'success');
    renderRequestsPage();
    renderUrgentRequestsWidget();
}

function fulfillPatientRequest(requestId) {
    const requests = DB.get('requests');
    const reqIndex = requests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return;

    requests[reqIndex].status = 'fulfilled';
    requests[reqIndex].fulfilledBy = State.activeUser.name;
    
    // Add default reply
    if (!requests[reqIndex].replies) requests[reqIndex].replies = [];
    requests[reqIndex].replies.push({
        id: Date.now(),
        userName: State.activeUser.name,
        userType: State.activeUser.type,
        content: 'لقد قمنا بتلبية هذا الطلب وتوفير الدواء/الحجز للمريض بالكامل. يرجى التواصل معنا للتسليم.',
        date: 'الآن'
    });

    DB.save('requests', requests);
    showToast('تم تلبية الطلب بنجاح، شكراً لمساهمتكم الطبية!', 'success');
    
    renderRequestsPage();
    renderUrgentRequestsWidget();
    loadDashboardStats();
}

function submitNewPatientRequest(e) {
    e.preventDefault();
    const title = document.getElementById('new-req-title').value.trim();
    const desc = document.getElementById('new-req-desc').value.trim();
    const patName = document.getElementById('new-req-pat-name').value.trim();
    const patPhone = document.getElementById('new-req-pat-phone').value.trim();

    if (!title || !desc || !patName || !patPhone) {
        showToast('يرجى ملء جميع الحقول لنشر الطلب', 'danger');
        return;
    }

    const newReq = {
        title,
        desc,
        patientName: patName,
        patientPhone: patPhone,
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        replies: []
    };

    DB.add('requests', newReq);
    showToast('تم تعميم ونشر طلبك بنجاح على التايملاين الطبي!', 'success');
    document.getElementById('new-request-form').reset();
    closeModal('new-request-modal');
    
    renderRequestsPage();
    renderUrgentRequestsWidget();
    loadDashboardStats();
}

window.submitRequestReply = submitRequestReply;
window.fulfillPatientRequest = fulfillPatientRequest;

// --- 10. MAPS & LOCATION DIRECTORY SYSTEM ---
function initMiniMap() {
    const centerLat = 33.3128;
    const centerLng = 44.3615;

    State.maps.mini = L.map('mini-map', {
        zoomControl: false,
        attributionControl: false
    }).setView([centerLat, centerLng], 12);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 18
    }).addTo(State.maps.mini);

    // Render simple circular marker for active user location
    if (State.activeUser.lat) {
        L.circleMarker([State.activeUser.lat, State.activeUser.lng], {
            radius: 8,
            fillColor: '#0f62fe',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(State.maps.mini).bindPopup(State.activeUser.name).openPopup();
        State.maps.mini.setView([State.activeUser.lat, State.activeUser.lng], 13);
    }
}

function initBigMap() {
    const centerLat = 33.3128;
    const centerLng = 44.3615;

    State.maps.big = L.map('big-map', {
        zoomControl: false
    }).setView([centerLat, centerLng], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(State.maps.big);

    L.control.zoom({ position: 'topright' }).addTo(State.maps.big);

    // Map Click for Registration Selection
    State.maps.big.on('click', (e) => {
        if (State.activeTab === 'map-search' || State.mapSelectionMode) {
            State.selectedCoordinates = e.latlng;
            document.getElementById('reg-lat').value = e.latlng.lat.toFixed(6);
            document.getElementById('reg-lng').value = e.latlng.lng.toFixed(6);
            showToast('تم التقاط الإحداثيات الجغرافية بنجاح!', 'success');

            if (State.tempRegMarker) {
                State.maps.big.removeLayer(State.tempRegMarker);
            }

            State.tempRegMarker = L.marker(e.latlng, {
                icon: L.divIcon({
                    html: '<i class="lucide-map-pin" style="color: var(--danger); font-size: 32px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));"></i>',
                    className: 'custom-div-icon',
                    iconSize: [32, 32],
                    iconAnchor: [16, 32]
                })
            }).addTo(State.maps.big);
            lucide.createIcons();
        }
    });

    loadBigMapMarkers();
}

function loadBigMapMarkers() {
    if (!State.maps.big) return;
    
    // Clear existing markers
    State.markers.forEach(m => State.maps.big.removeLayer(m));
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

        const iconHtml = `
            <div style="background-color: ${markerColor}; color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid white; box-shadow: var(--shadow-md);">
                <i class="${markerIcon}" style="font-size: 14px;"></i>
            </div>
        `;

        const marker = L.marker([c.lat, c.lng], {
            icon: L.divIcon({
                html: iconHtml,
                className: 'custom-div-icon',
                iconSize: [36, 36],
                iconAnchor: [18, 36]
            })
        }).addTo(State.maps.big);

        const stars = '★'.repeat(Math.round(c.rating)) + '☆'.repeat(5 - Math.round(c.rating));
        marker.bindPopup(`
            <div style="direction: rtl; text-align: right; font-family: 'Cairo'; width: 200px;">
                <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700;">${c.name}</h4>
                <div style="font-size: 11px; color: ${markerColor}; font-weight: 700; margin-bottom: 6px;">${getTypeText(c.type)}</div>
                <div style="font-size: 12px; margin-bottom: 2px;">الهاتف: ${c.phone}</div>
                <div style="color: var(--warning); font-size:12px; margin-bottom: 8px;">${stars} (${c.rating})</div>
                <div style="display:flex; gap:6px;">
                    <button onclick="window.viewMedicalProfile(${c.id})" style="flex-grow:1; border: none; background: var(--primary); color: white; padding: 6px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer;">الملف الشخصي</button>
                    <button onclick="alert('اتصال بـ: ${c.phone}')" style="border: 1px solid var(--border); background: transparent; color: var(--text-muted); padding: 6px; border-radius: 4px; font-size: 11px; cursor: pointer;"><i class="lucide-phone"></i></button>
                </div>
            </div>
        `);

        State.markers.push(marker);
        marker.complexId = c.id;
    });

    lucide.createIcons();
}

function renderComplexesList(filterType = 'all', query = '') {
    const complexes = DB.get('complexes');
    const container = document.getElementById('search-complex-list');
    if (!container) return;

    container.innerHTML = '';
    const filtered = complexes.filter(c => {
        const matchesType = filterType === 'all' || c.type === filterType;
        const matchesSearch = c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query);
        return matchesType && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div style="color: var(--text-light); text-align: center; padding: 24px; font-size: 12px;">لا توجد مجمعات مطابقة</div>';
        return;
    }

    filtered.forEach(c => {
        const stars = '★'.repeat(Math.round(c.rating)) + '☆'.repeat(5 - Math.round(c.rating));
        const badgeColor = c.type === 'clinic' ? 'badge-clinic' : c.type === 'pharmacy' ? 'badge-pharmacy' : 'badge-complex';
        
        const item = document.createElement('div');
        item.style.padding = '12px';
        item.style.border = '1px solid var(--border)';
        item.style.borderRadius = 'var(--radius-sm)';
        item.style.marginBottom = '10px';
        item.style.cursor = 'pointer';
        item.style.transition = 'var(--transition)';
        item.className = 'complex-list-item';
        item.innerHTML = `
            <div style="font-weight: 700; font-size: 13px; color: var(--text-main); margin-bottom: 2px;">${c.name}</div>
            <div style="display:flex; justify-content:space-between; margin-bottom: 6px;">
                <span class="badge ${badgeColor}">${getTypeText(c.type)}</span>
                <span style="color: var(--warning); font-size:11px;">${stars}</span>
            </div>
            <div style="font-size:12px; color: var(--text-muted); display:flex; justify-content:space-between; align-items:center;">
                <span>هاتف: ${c.phone}</span>
                <span style="color: var(--primary); font-weight:700;" onclick="focusMarkerOnMap(${c.lat}, ${c.lng}, ${c.id}, event)">عرض الخريطة ←</span>
            </div>
        `;
        
        item.addEventListener('click', () => {
            viewMedicalProfile(c.id);
        });

        container.appendChild(item);
    });
}

function focusMarkerOnMap(lat, lng, complexId, event) {
    if (event) event.stopPropagation(); // Prevent trigger card profile click
    if (State.maps.big) {
        State.maps.big.setView([lat, lng], 15);
        const marker = State.markers.find(m => m.complexId === complexId);
        if (marker) {
            marker.openPopup();
        }
    }
}

window.focusMarkerOnMap = focusMarkerOnMap;

// --- 11. REGISTRATION SYSTEM ---
function submitRegistrationForm(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const type = document.getElementById('reg-type').value;
    const lat = parseFloat(document.getElementById('reg-lat').value);
    const lng = parseFloat(document.getElementById('reg-lng').value);

    if (!name || !phone || isNaN(lat) || isNaN(lng)) {
        showToast('يرجى ملء كافة تفاصيل النموذج وتحديد الموقع من الخريطة', 'danger');
        return;
    }

    const complexes = DB.get('complexes');
    const newId = complexes.length + 1;
    const newComplex = {
        id: newId,
        name,
        phone,
        type,
        lat,
        lng,
        rating: 5.0,
        reviewsCount: 1
    };

    // Add to Database
    complexes.push(newComplex);
    DB.save('complexes', complexes);

    // Create a welcome post for the new profile
    const posts = DB.get('posts');
    posts.push({
        id: Date.now(),
        userId: newId,
        userName: name,
        userType: type,
        content: `أهلاً ومرحباً بكم! يسرنا أن نعلن عن انضمامنا وتدشين ملفنا الطبي الرسمي على شبكة التواصل الطبي CliniBook Hub. نسعد بتلقي استفساراتكم الطبية والتعاون مع كافة الزملاء والمرضى.`,
        date: 'الآن',
        type: 'general',
        likes: [],
        comments: []
    });
    DB.save('posts', posts);

    // Set as active user
    localStorage.setItem('cb_active_user', newId.toString());
    loadActiveUser();
    setupActiveUserSelector();

    showToast('تم إنشاء ملفك الطبي بنجاح والانضمام للشبكة كحساب نشط!', 'success');
    document.getElementById('registration-form').reset();
    if (State.tempRegMarker) {
        State.maps.big.removeLayer(State.tempRegMarker);
        State.tempRegMarker = null;
    }

    // Refresh layout views
    loadBigMapMarkers();
    renderComplexesList();
    renderTimelineFeed();
    loadDashboardStats();

    // Switch tab to Timeline to see the welcome post
    switchTab('timeline');
}

// --- 12. MEDICAL PROFILE DETAILS VIEW MODULE ---
function viewMedicalProfile(profileId) {
    State.viewingProfileId = profileId;
    switchTab('profile-view');
    renderMedicalProfile(profileId);
}

window.viewMedicalProfile = viewMedicalProfile;

function renderMedicalProfile(profileId) {
    const complexes = DB.get('complexes');
    const profile = complexes.find(c => c.id === profileId);
    if (!profile) return;

    // Header values
    document.getElementById('prof-large-avatar').textContent = profile.name.charAt(0);
    document.getElementById('prof-title-name').textContent = profile.name;
    document.getElementById('prof-type-label').textContent = getTypeText(profile.type);
    document.getElementById('prof-phone').textContent = profile.phone;
    
    const stars = '★'.repeat(Math.round(profile.rating)) + '☆'.repeat(5 - Math.round(profile.rating));
    document.getElementById('prof-stars').textContent = `${stars} (${profile.rating})`;

    // Render posts history of THIS profile
    const posts = DB.get('posts');
    const profilePosts = posts.filter(p => p.userId === profileId);
    const timelineContainer = document.getElementById('profile-posts-timeline');
    timelineContainer.innerHTML = '';

    if (profilePosts.length === 0) {
        timelineContainer.innerHTML = '<div style="color:var(--text-light); text-align:center; padding: 24px; background:var(--bg-card); border: 1px solid var(--border); border-radius:var(--radius-sm)">لا توجد منشورات لهذا العيادة/المجمع بعد</div>';
    } else {
        [...profilePosts].reverse().forEach(post => {
            const card = document.createElement('div');
            card.className = 'post-card';
            
            let badgeClass = 'badge-announcement';
            let badgeText = 'إعلان طبي';
            if (post.type === 'medicine') { badgeClass = 'badge-medicine'; badgeText = 'توفر دواء'; }
            else if (post.type === 'schedule') { badgeClass = 'badge-schedule'; badgeText = 'جدول الدوام'; }

            const isLiked = post.likes.includes(State.activeUser.id);
            const likeBtnClass = isLiked ? 'post-action-btn liked' : 'post-action-btn';

            // Comments
            let commentsHtml = '';
            post.comments.forEach(c => {
                commentsHtml += `
                    <div class="comment-item">
                        <div class="comment-avatar">${c.userName.charAt(0)}</div>
                        <div class="comment-bubble">
                            <div class="comment-author-name">${c.userName}</div>
                            <div class="comment-text">${c.content}</div>
                            <div class="comment-time">${c.date}</div>
                        </div>
                    </div>
                `;
            });

            card.innerHTML = `
                <div class="post-header">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="post-author-avatar">${post.userName.charAt(0)}</div>
                        <div style="display:flex; flex-direction:column;">
                            <strong style="font-size:13px;">${post.userName}</strong>
                            <span style="font-size:10px; color:var(--text-light);">${post.date}</span>
                        </div>
                    </div>
                    <span class="badge ${badgeClass}">${badgeText}</span>
                </div>
                <div class="post-content">${post.content}</div>
                <div class="post-footer">
                    <div class="post-footer-stats">
                        <span><i class="lucide-thumbs-up" style="font-size:12px; vertical-align:middle;"></i> ${post.likes.length} إعجاب</span>
                        <span><i class="lucide-message-square" style="font-size:12px; vertical-align:middle;"></i> ${post.comments.length} تعليق</span>
                    </div>
                </div>
                <div class="post-actions-row">
                    <button class="${likeBtnClass}" onclick="likePost(${post.id})">
                        <i class="lucide-thumbs-up"></i> إعجاب
                    </button>
                    <button class="post-action-btn" onclick="focusCommentInput(${post.id})">
                        <i class="lucide-message-square"></i> تعليق
                    </button>
                </div>
                <div class="comments-section">
                    <div class="comment-list">
                        ${commentsHtml}
                    </div>
                </div>
            `;
            timelineContainer.appendChild(card);
        });
    }

    lucide.createIcons();
}

// --- 13. PRIVATE CLINICAL RECORDS (PATIENT FOLDER) ---
function renderPatientsTable() {
    const patients = DB.get('patients');
    const tbody = document.querySelector('#patients-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 24px; color:var(--text-light);">لا يوجد مرضى مسجلين</td></tr>';
        return;
    }

    patients.forEach(pat => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${pat.name}</strong></td>
            <td>${pat.phone}</td>
            <td>${pat.age}</td>
            <td>${pat.gender}</td>
            <td><span style="color:var(--danger); font-weight:700;">${pat.bloodType}</span></td>
            <td style="display:flex; gap:8px;">
                <button class="btn btn-outline-primary btn-sm" onclick="openPatientHistoryFolder(${pat.id})">
                    <i class="lucide-folder-open" style="font-size:12px;"></i> الملف الطبي
                </button>
                <button class="btn btn-primary btn-sm" onclick="openWritePrescriptionModal(${pat.id}, '${pat.name}')">
                    <i class="lucide-clipboard-signature" style="font-size:12px;"></i> صرف دواء
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    lucide.createIcons();
}

function handleAddNewPatient(e) {
    e.preventDefault();
    const name = document.getElementById('pat-name').value.trim();
    const phone = document.getElementById('pat-phone').value.trim();
    const age = parseInt(document.getElementById('pat-age').value);
    const gender = document.getElementById('pat-gender').value;
    const bloodType = document.getElementById('pat-blood').value;

    if (!name || !phone || isNaN(age)) {
        showToast('يرجى كتابة الاسم والهاتف والعمر بالكامل', 'danger');
        return;
    }

    const newPat = {
        name,
        phone,
        age,
        gender,
        bloodType,
        medicalHistory: []
    };

    DB.add('patients', newPat);
    showToast('تم تسجيل المريض في قاعدة السجلات الطبية للعيادة!', 'success');
    document.getElementById('new-patient-form').reset();
    closeModal('new-patient-modal');
    renderPatientsTable();
    loadDashboardStats();
}

function openPatientHistoryFolder(patientId) {
    const patients = DB.get('patients');
    const pat = patients.find(p => p.id === patientId);
    if (!pat) return;

    State.currentPatientId = patientId;

    document.getElementById('pat-card-name').textContent = pat.name;
    document.getElementById('pat-card-avatar').textContent = pat.name.charAt(0);
    document.getElementById('pat-card-phone').textContent = pat.phone;
    document.getElementById('pat-card-age').textContent = pat.age;
    document.getElementById('pat-card-gender').textContent = pat.gender;
    document.getElementById('pat-card-blood').textContent = pat.bloodType;

    const timeline = document.getElementById('patient-medical-timeline');
    timeline.innerHTML = '';

    if (!pat.medicalHistory || pat.medicalHistory.length === 0) {
        timeline.innerHTML = '<div style="color:var(--text-light); text-align:center; padding:16px;">سجل الزيارات والوصفات فارغ لهذا المريض</div>';
    } else {
        [...pat.medicalHistory].reverse().forEach(visit => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            item.innerHTML = `
                <div class="timeline-content">
                    <div class="timeline-date">${visit.date} - الطبيب: ${visit.doctorName}</div>
                    <div class="timeline-title">${visit.diagnosis}</div>
                    <div class="timeline-desc">
                        <strong>الأدوية الموصوفة (صرف الدواء):</strong><br>
                        <span style="font-family:'Outfit'; color:var(--primary); font-weight:700; white-space: pre-line;">${visit.prescription}</span>
                        <div style="margin-top:10px;">
                            <button class="btn btn-secondary btn-sm" onclick="printPrescriptionOfficial('${pat.name}', '${visit.date}', '${visit.doctorName}', '${visit.diagnosis}', '${visit.prescription}')">
                                <i class="lucide-printer" style="font-size:12px;"></i> طباعة الروشتة
                            </button>
                        </div>
                    </div>
                </div>
            `;
            timeline.appendChild(item);
        });
    }

    document.getElementById('patients-list-wrapper').style.display = 'none';
    document.getElementById('patients-folder-wrapper').style.display = 'grid';
    lucide.createIcons();
}

function closePatientHistoryFolder() {
    document.getElementById('patients-folder-wrapper').style.display = 'none';
    document.getElementById('patients-list-wrapper').style.display = 'block';
}

window.openPatientHistoryFolder = openPatientHistoryFolder;
window.closePatientHistoryFolder = closePatientHistoryFolder;

let activePrescPatientId = null;
function openWritePrescriptionModal(patientId, patientName) {
    activePrescPatientId = patientId;
    document.getElementById('presc-pat-name').value = patientName;
    document.getElementById('presc-doctor-name').value = State.activeUser.name;
    openModal('prescription-modal');
}

window.openWritePrescriptionModal = openWritePrescriptionModal;

function submitPrescriptionForm(e) {
    e.preventDefault();
    const docName = document.getElementById('presc-doctor-name').value.trim();
    const diagnosis = document.getElementById('presc-diagnosis').value.trim();
    const meds = document.getElementById('presc-meds').value.trim();

    if (!docName || !diagnosis || !meds) {
        showToast('يرجى تعبئة كافة حقول الروشتة الطبية للصرف', 'danger');
        return;
    }

    const patients = DB.get('patients');
    const patIndex = patients.findIndex(p => p.id === activePrescPatientId);
    
    if (patIndex !== -1) {
        const newVisit = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            diagnosis,
            prescription: meds,
            doctorName: docName
        };

        if (!patients[patIndex].medicalHistory) patients[patIndex].medicalHistory = [];
        patients[patIndex].medicalHistory.push(newVisit);
        DB.save('patients', patients);

        showToast('تم صرف الدواء وحفظ السجل الطبي للمريض!', 'success');
        closeModal('prescription-modal');
        document.getElementById('prescription-form').reset();

        // Refresh views
        if (State.currentPatientId === activePrescPatientId) {
            openPatientHistoryFolder(activePrescPatientId);
        }
        renderPatientsTable();

        // Launch Print Preview
        printPrescriptionOfficial(patients[patIndex].name, newVisit.date, docName, diagnosis, meds);
    }
}

function printPrescriptionOfficial(patName, date, docName, diagnosis, prescription) {
    let container = document.getElementById('print-prescription-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'print-prescription-container';
        container.className = 'print-prescription-only';
        document.body.appendChild(container);
    }

    container.innerHTML = `
        <div style="border: 3px solid #161616; padding: 24px; font-family: 'Cairo'; min-height: 450px; background-color: #fff; color: #000; position:relative;">
            <div style="text-align: center; border-bottom: 2px double #161616; padding-bottom: 12px; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size:22px;">الوصفة الطبية الرسمية</h2>
                <h4 style="margin: 4px 0 0 0; color: #555;">شبكة التواصل والرعاية الطبية المتكاملة</h4>
            </div>
            
            <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:16px;">
                <div><strong>اسم المريض:</strong> ${patName}</div>
                <div><strong>تاريخ الفحص:</strong> ${date}</div>
            </div>

            <div style="font-size:13px; margin-bottom:16px;">
                <strong>الطبيب المعالج:</strong> ${docName} <br>
                <strong>التشخيص الافتراضي:</strong> ${diagnosis}
            </div>

            <hr style="border-top: 1px solid #000; margin-bottom: 16px;">

            <div style="font-size: 16px; line-height: 1.8;">
                <strong style="font-family:'Outfit'; font-size:22px; display:block; margin-bottom:8px;">Rx:</strong>
                <div style="font-family:'Outfit'; white-space: pre-line; padding-right:12px;">${prescription}</div>
            </div>

            <div style="position: absolute; bottom: 20px; left: 24px; font-size: 11px; text-align: left;">
                ختم وتوقيع الطبيب <br><br>
                __________________
            </div>
        </div>
    `;

    window.print();
}

window.printPrescriptionOfficial = printPrescriptionOfficial;

// --- 14. EVENT LISTENERS AND HELPERS ---
function setupEventListeners() {
    // Post creator type actions
    const creatorText = document.getElementById('post-textarea');
    if (creatorText) {
        creatorText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                submitNewPost();
            }
        });
    }

    // Big search input in directory
    const bigSearch = document.getElementById('big-search-input');
    if (bigSearch) {
        bigSearch.addEventListener('input', (e) => {
            renderComplexesList('all', e.target.value);
        });
    }

    // Forms
    document.getElementById('registration-form').addEventListener('submit', submitRegistrationForm);
    document.getElementById('new-request-form').addEventListener('submit', submitNewPatientRequest);
    document.getElementById('new-patient-form').addEventListener('submit', handleAddNewPatient);
    document.getElementById('prescription-form').addEventListener('submit', submitPrescriptionForm);

    // Patient list search
    const patientSearch = document.getElementById('pat-search-input');
    if (patientSearch) {
        patientSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const patients = DB.get('patients');
            const filtered = patients.filter(p => p.name.toLowerCase().includes(query) || p.phone.includes(query));
            
            const tbody = document.querySelector('#patients-table tbody');
            tbody.innerHTML = '';
            if (filtered.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-light);">لا توجد نتائج مطابقة</td></tr>';
                return;
            }
            filtered.forEach(pat => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${pat.name}</strong></td>
                    <td>${pat.phone}</td>
                    <td>${pat.age}</td>
                    <td>${pat.gender}</td>
                    <td><span style="color:var(--danger); font-weight:700;">${pat.bloodType}</span></td>
                    <td style="display:flex; gap:8px;">
                        <button class="btn btn-outline-primary btn-sm" onclick="openPatientHistoryFolder(${pat.id})">
                            <i class="lucide-folder-open" style="font-size:12px;"></i> الملف الطبي
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="openWritePrescriptionModal(${pat.id}, '${pat.name}')">
                            <i class="lucide-clipboard-signature" style="font-size:12px;"></i> صرف دواء
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            lucide.createIcons();
        });
    }

    // Modal click closes
    const overlays = document.querySelectorAll('.modal-overlay');
    overlays.forEach(o => {
        o.addEventListener('click', (e) => {
            if (e.target === o) closeModal(o.id);
        });
    });
}

function loadDashboardStats() {
    const complexes = DB.get('complexes');
    const patients = DB.get('patients');
    const requests = DB.get('requests');

    // These elements might not be on every view, so we check if they exist
    const cCount = document.getElementById('stat-clinics-count');
    if (cCount) cCount.textContent = complexes.filter(c => c.type === 'clinic').length;
    
    const pCount = document.getElementById('stat-pharmacies-count');
    if (pCount) pCount.textContent = complexes.filter(c => c.type === 'pharmacy').length;

    const patCount = document.getElementById('stat-patients-count');
    if (patCount) patCount.textContent = patients.length;

    const rCount = document.getElementById('stat-requests-count');
    if (rCount) rCount.textContent = requests.filter(r => r.status === 'pending').length;
}

// --- 15. UI GENERAL UTILITIES ---
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('show');
        if (id === 'registration-form') {
            State.mapSelectionMode = true;
        }
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('show');
        if (id === 'registration-form') {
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
            if (container.contains(toast)) container.removeChild(toast);
        }, 300);
    }, 3500);
}

// Global hooks
window.openModal = openModal;
window.closeModal = closeModal;
window.showToast = showToast;
window.switchTab = switchTab;
window.startRegistrationMapSelection = function() {
    State.mapSelectionMode = true;
    switchTab('map-search');
    showToast('يرجى النقر على مكان مجمعك على الخريطة لتحديده، وسنعود بك لتكملة البيانات تلقائياً!', 'warning');
};
