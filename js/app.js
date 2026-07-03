/**
 * SOS Connect — Main Application Logic
 * =====================================================
 * แอปแจ้งเหตุฉุกเฉิน พร้อมแผนที่ค้นหาโรงพยาบาล
 * และบัตรประจำตัวฉุกเฉิน (Medical ID)
 * =====================================================
 */

// ─── Supabase Configuration ─────────────────────────────────────
// ⚠️ หากต้องการเชื่อมต่อ Supabase จริง ให้เปลี่ยนค่า URL และ ANON_KEY ด้านล่าง
// ⚠️ ถ้ายังไม่ได้ตั้งค่า ระบบจะใช้ localStorage แทนโดยอัตโนมัติ
const SUPABASE_URL = "https://your-project-id.supabase.co";
const SUPABASE_ANON_KEY = "your-anon-key-string";

const isSupabaseConfigured = SUPABASE_URL !== "https://your-project-id.supabase.co";
const db = (isSupabaseConfigured && typeof window.supabase !== 'undefined')
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// ─── Internationalization (i18n) ──────────────────────────────
const t = {
    th: {
        logo: "SOS Connect",
        helpText: "กดปุ่มเพื่อแจ้งเหตุและขอความช่วยเหลือทันที",
        locLoading: "กำลังค้นหาพิกัด...",
        locCurrent: "พิกัดปัจจุบัน:",
        locError: "ไม่สามารถเข้าถึงตำแหน่งได้",

        titleContacts: "เบอร์โทรศัพท์ฉุกเฉิน",
        subHotline: "สายด่วนฉุกเฉินทั่วไป",
        hl1: "เหตุด่วนเหตุร้าย", hl2: "เจ็บป่วยฉุกเฉิน (สพฉ.)",
        hl3: "ดับเพลิงและสัตว์มีพิษ", hl4: "ตำรวจทางหลวง",
        hl5: "ตำรวจท่องเที่ยว", hl6: "ภัยพิบัติแห่งชาติ (ปภ.)",
        hl7: "ศูนย์ช่วยเหลือสังคม (พม.)", hl8: "ร่วมด้วยช่วยกัน (รถเสีย/อุบัติเหตุ)",

        subCustom: "บุคคลสำคัญของคุณ", btnAdd: "+ เพิ่ม",
        emptyContacts: "ยังไม่มีผู้ติดต่อ กด \"+ เพิ่ม\" เพื่อเพิ่มบุคคลสำคัญ",
        modalTitle: "เพิ่มผู้ติดต่อสำคัญ", btnCancel: "ยกเลิก", btnSave: "บันทึก",
        phContactName: "ชื่อผู้ติดต่อ", phContactRel: "ความสัมพันธ์", phContactPhone: "เบอร์โทรศัพท์",
        confirmDelete: "คุณต้องการลบผู้ติดต่อนี้หรือไม่?",

        titleMap: "โรงพยาบาลใกล้เคียง",
        mapDesc: "ระบบค้นหาพิกัดโรงพยาบาลโดยรอบและคำนวณระยะทาง",
        mapLoading: "กำลังโหลดแผนที่...",
        mapYourLocation: "ตำแหน่งปัจจุบันของคุณ",
        mapDistance: "ระยะทาง:",
        mapDistanceUnit: "กม.",
        mapNavigate: "นำทาง",

        titleFirstaid: "คู่มือปฐมพยาบาลฉุกเฉิน",
        cat1Title: "🫀 ภาวะวิกฤตทางหัวใจและทางเดินหายใจ",
        fa1Title: "การทำ CPR เบื้องต้น",
        fa1Desc: "กดตรงกลางหน้าอกลึกประมาณ 2 นิ้ว ในอัตราความเร็ว 100-120 ครั้งต่อนาที จนกว่าทีมแพทย์จะมาถึง",
        fa2Title: "อาหารติดคอ / สำลัก",
        fa2Desc: "ยืนข้างหลังผู้ป่วย โอบเอวแล้วกำปั้นวางไว้เหนือสะดือเล็กน้อย กระทุ้งเข้าหาตัวและขึ้นข้างบนอย่างรวดเร็ว",
        cat2Title: "🩸 บาดแผลและอุบัติเหตุ",
        fa3Title: "ห้ามเลือด (เลือดออกรุนแรง)",
        fa3Desc: "ใช้ผ้าสะอาดกดลงบนปากแผลให้แน่นที่สุด และยกอวัยวะส่วนนั้นให้สูงกว่าระดับหัวใจ",
        fa4Title: "แผลไฟไหม้ / น้ำร้อนลวก",
        fa4Desc: "ล้างด้วยน้ำสะอาดอุณหภูมิห้อง 10-15 นาที ห้ามใช้น้ำแข็ง ยาสีฟัน หรือทาครีมใดๆ เด็ดขาด",
        cat3Title: "🧠 ภาวะฉุกเฉินทางร่างกาย",
        fa5Title: "อาการชักเกร็ง",
        fa5Desc: "จับผู้ป่วยนอนตะแคงเพื่อป้องกันการสำลัก ห้ามงัดปาก หรือนำสิ่งของยัดใส่ปากผู้ป่วยเด็ดขาด",
        fa6Title: "โรคลมแดด (Heatstroke)",
        fa6Desc: "พาเข้าที่ร่ม ถอดเสื้อผ้าให้คลายความร้อน เช็ดตัวด้วยน้ำเย็นจัด และรีบโทร 1669 ทันที",
        cat4Title: "🐍 สัตว์มีพิษกัดต่อย",
        fa7Title: "ถูกงูกัด",
        fa7Desc: "ให้ผู้ป่วยเคลื่อนไหวน้อยที่สุด ดามอวัยวะที่ถูกกัดให้นิ่ง ห้ามกรีด ล้าง หรือดูดพิษเด็ดขาด",

        fontLabel: "ขนาดตัวอักษร",
        fontResetLabel: "รีเซ็ตขนาดตัวอักษร",
        fontReset: "↺ รีเซ็ต",

        titleProfile: "บัตรประจำตัวฉุกเฉิน",
        lblCardName: "ชื่อ-นามสกุล / Name", lblCardAge: "อายุ / Age", lblCardBlood: "กรุ๊ปเลือด",
        lblCardAllergies: "⚠️ ประวัติแพ้ยา/อาหาร", lblCardConditions: "🩺 โรคประจำตัว",
        lblCardMeds: "💊 ยาที่ใช้ประจำ", lblCardContact: "📞 เบอร์ติดต่อตัวคุณเอง",
        btnToggleEdit: "✏️ แก้ไขข้อมูลบัตร",
        subSystem: "ระบบแอปพลิเคชัน",
        langLabel: "ภาษา / Language", themeLabel: "โหมดกลางคืน",
        themeOn: "เปิด", themeOff: "ปิด",
        secPersonal: "ข้อมูลส่วนตัว", secMedical: "ประวัติการแพทย์",
        phName: "ชื่อ - นามสกุล", phAge: "อายุ", phPhone: "เบอร์โทรศัพท์ของคุณ", phAddress: "ที่อยู่ปัจจุบัน",
        phBlood: "กรุ๊ปเลือด", phConditions: "โรคประจำตัว / ภาวะสุขภาพ",
        phAllergies: "ประวัติแพ้ยา / อาหาร (สำคัญมาก)", phMeds: "ยาที่ทานประจำ",
        btnSaveProfile: "บันทึกข้อมูลยามฉุกเฉิน",
        ageUnit: "ปี",

        titleSettings: "ตั้งค่า",
        subAbout: "เกี่ยวกับแอป",
        aboutVersion: "เวอร์ชัน 1.0",
        aboutDesc: "แอปแจ้งเหตุฉุกเฉิน พร้อมบัตรประจำตัวทางการแพทย์<br>และคู่มือปฐมพยาบาลเบื้องต้น",

        navHome: "หน้าแรก", navCall: "ติดต่อ", navMap: "โรงพยาบาล",
        navAid: "ปฐมพยาบาล", navId: "บัตรของฉัน", navSettings: "ตั้งค่า",

        alertSOS: "🚨 สัญญาณฉุกเฉินและพิกัดดาวเทียม ถูกส่งเรียบร้อยแล้ว!",
        alertNoGPS: "🚨 สัญญาณฉุกเฉินเปิดใช้งานแล้ว! (ไม่สามารถเข้าถึงพิกัด GPS ได้)",
        alertFillForm: "กรุณากรอกข้อมูลให้ครบถ้วน",
        alertSaveProfile: "🏥 ข้อมูลอัปเดตลงบัตรเรียบร้อยแล้ว!",
        noData: "ไม่ระบุ",

        networkOnline: "ออนไลน์",
        networkOffline: "ออฟไลน์",

        cprTimerTitle: "เครื่องจับจังหวะ CPR",
        cprTimerSubtitle: "บี๊ปตามจังหวะ 110 ครั้ง/นาที",
        cprCountLabel: "ครั้ง",
        cprElapsedLabel: "เวลา",
        cprStart: "▶ เริ่มจับจังหวะ",
        cprStop: "■ หยุด"
    },
    en: {
        logo: "SOS Connect",
        helpText: "Press button to trigger emergency response",
        locLoading: "Locating...",
        locCurrent: "Current Location:",
        locError: "Cannot access location",

        titleContacts: "Emergency Contacts",
        subHotline: "General Emergency Hotlines",
        hl1: "Police / Emergencies", hl2: "Medical Emergency (NIEM)",
        hl3: "Fire / Rescue", hl4: "Highway Police",
        hl5: "Tourist Police", hl6: "Disaster Hotline",
        hl7: "Social Assistance", hl8: "Ruamduay Rescue",

        subCustom: "Your Important Contacts", btnAdd: "+ Add",
        emptyContacts: "No contacts yet. Tap \"+ Add\" to add an important contact.",
        modalTitle: "Add Emergency Contact", btnCancel: "Cancel", btnSave: "Save",
        phContactName: "Contact Name", phContactRel: "Relationship", phContactPhone: "Phone Number",
        confirmDelete: "Are you sure you want to delete this contact?",

        titleMap: "Nearby Hospitals",
        mapDesc: "Locate active healthcare providers near you",
        mapLoading: "Loading map...",
        mapYourLocation: "Your Current Location",
        mapDistance: "Distance:",
        mapDistanceUnit: "km",
        mapNavigate: "Navigate",

        titleFirstaid: "First Aid Handbook",
        cat1Title: "🫀 Cardiac & Respiratory",
        fa1Title: "Basic CPR",
        fa1Desc: "Push hard and fast in the center of the chest (2 inches deep, 100-120 beats/min) until help arrives.",
        fa2Title: "Choking (Heimlich)",
        fa2Desc: "Stand behind the person, wrap arms around waist, and perform quick upward thrusts above the navel.",
        cat2Title: "🩸 Wounds & Trauma",
        fa3Title: "Severe Bleeding",
        fa3Desc: "Apply firm, direct pressure with a clean cloth and elevate the injured area.",
        fa4Title: "Burns",
        fa4Desc: "Cool with room-temperature running water for 10-15 mins. Do NOT apply ice or creams.",
        cat3Title: "🧠 Medical Emergencies",
        fa5Title: "Seizures",
        fa5Desc: "Roll the person onto their side to prevent choking. Do NOT put anything in their mouth.",
        fa6Title: "Heatstroke",
        fa6Desc: "Move to shade, remove excess clothing, apply cool water, and call emergency services.",
        cat4Title: "🐍 Animal Bites",
        fa7Title: "Snake Bites",
        fa7Desc: "Keep the person calm and still. Immobilize the bitten area. Do NOT cut, wash, or suck the venom.",

        fontLabel: "Font Size",
        fontResetLabel: "Reset Font Size",
        fontReset: "↺ Reset",

        titleProfile: "Emergency Medical ID",
        lblCardName: "Name", lblCardAge: "Age", lblCardBlood: "Blood Type",
        lblCardAllergies: "⚠️ Allergies", lblCardConditions: "🩺 Medical Conditions",
        lblCardMeds: "💊 Medications", lblCardContact: "📞 Your Contact",
        btnToggleEdit: "✏️ Edit ID Card",
        subSystem: "System Preferences",
        langLabel: "Language / ภาษา", themeLabel: "Dark Mode",
        themeOn: "ON", themeOff: "OFF",
        secPersonal: "Personal Details", secMedical: "Medical History",
        phName: "Full Name", phAge: "Age", phPhone: "Your Phone Number", phAddress: "Current Address",
        phBlood: "Blood Type", phConditions: "Medical Conditions",
        phAllergies: "Allergies (Crucial)", phMeds: "Current Medications",
        btnSaveProfile: "Save Data",
        ageUnit: "years",

        titleSettings: "Settings",
        subAbout: "About",
        aboutVersion: "Version 1.0",
        aboutDesc: "Emergency SOS app with medical ID card<br>and first aid handbook",

        navHome: "Home", navCall: "Contacts", navMap: "Hospitals",
        navAid: "First Aid", navId: "My ID", navSettings: "Settings",

        alertSOS: "🚨 SOS Alert and GPS Coordinates dispatched successfully!",
        alertNoGPS: "🚨 SOS Alert triggered! (Cannot access GPS coordinates)",
        alertFillForm: "Please fill in all required fields.",
        alertSaveProfile: "🏥 ID Card updated successfully!",
        noData: "None",

        networkOnline: "Online",
        networkOffline: "Offline",

        cprTimerTitle: "CPR Metronome",
        cprTimerSubtitle: "Beep at 110 compressions/min",
        cprCountLabel: "Count",
        cprElapsedLabel: "Time",
        cprStart: "▶ Start Metronome",
        cprStop: "■ Stop"
    }
};

// ─── State ──────────────────────────────────────────────────────
let currentLanguage = localStorage.getItem("language") || 'th';
let mapInstance = null;
let userMarker = null;

// ─── Mock Data ──────────────────────────────────────────────────
const mockHospitals = [
    { name: "โรงพยาบาลวารินชำราบ",           nameEn: "Warinchamrab Hospital",            lat: 15.1906, lng: 104.8584 },
    { name: "โรงพยาบาลสรรพสิทธิประสงค์",     nameEn: "Sappasithiprasong Hospital",       lat: 15.2295, lng: 104.8576 },
    { name: "โรงพยาบาลค่ายสรรพสิทธิประสงค์", nameEn: "Fort Sappasithiprasong Hospital",  lat: 15.1873, lng: 104.8329 },
    { name: "โรงพยาบาลอุบลรักษ์ ธนบุรี",     nameEn: "Ubonrak Thonburi Hospital",        lat: 15.2415, lng: 104.8540 }
];

// ─── Utility: HTML Escape (ป้องกัน XSS) ─────────────────────
function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

// ─── Utility: Toast Notification (แทน alert) ─────────────────
function showToast(message, type = 'default') {
    // ลบ toast เดิมถ้ามี
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    if (type === 'success') toast.classList.add('toast-success');
    toast.textContent = message;
    document.body.appendChild(toast);

    // แสดง toast
    requestAnimationFrame(() => {
        toast.classList.add('toast-visible');
    });

    // ซ่อนหลัง 3 วินาที
    setTimeout(() => {
        toast.classList.remove('toast-visible');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ─── Initialization ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initSettingsControl();
    initModalControl();
    initFormSubmit();
    initToggleEdit();
    loadEmergencyID();
    loadCustomContacts();
    startLiveLocation();
    initNetworkStatus();
    initCPRTimer();

    // โหลดภาษาที่บันทึกไว้
    setLanguage(currentLanguage);
});

// ─── Toggle Edit Section ────────────────────────────────────────
function initToggleEdit() {
    document.getElementById("btn-toggle-edit").addEventListener("click", () => {
        const editSection = document.getElementById("edit-profile-section");
        const isHidden = editSection.style.display === "none";
        editSection.style.display = isHidden ? "block" : "none";
    });
}

// ─── Live Location Tracking ─────────────────────────────────────
function startLiveLocation() {
    const locationEl = document.getElementById("text-live-location");

    if (!navigator.geolocation) {
        locationEl.textContent = t[currentLanguage].locError;
        return;
    }

    navigator.geolocation.watchPosition(
        (position) => {
            const lat = position.coords.latitude.toFixed(5);
            const lng = position.coords.longitude.toFixed(5);
            locationEl.textContent = `${t[currentLanguage].locCurrent} ${lat}, ${lng}`;

            if (mapInstance && userMarker) {
                userMarker.setLatLng([position.coords.latitude, position.coords.longitude]);
            }
        },
        () => {
            locationEl.textContent = t[currentLanguage].locError;
        },
        { enableHighAccuracy: true }
    );
}

// ─── Medical ID Card UI Update ──────────────────────────────────
function updateCardUI(data) {
    const l = t[currentLanguage];

    document.getElementById("card-name").textContent       = data.name       || l.noData;
    document.getElementById("card-age").textContent         = data.age ? `${data.age} ${l.ageUnit}` : l.noData;
    document.getElementById("card-blood").textContent       = data.blood      || "-";
    document.getElementById("card-allergies").textContent   = data.allergies  || l.noData;
    document.getElementById("card-conditions").textContent  = data.conditions || l.noData;
    document.getElementById("card-meds").textContent        = data.meds       || l.noData;
    document.getElementById("card-phone").textContent       = data.phone      || l.noData;

    // อัปเดตป้ายหน้าแรก (Mini Medical Badge)
    const badge = document.getElementById("mini-med-badge");
    if (data.blood || data.allergies) {
        badge.style.display = "flex";
        document.getElementById("badge-blood").textContent     = data.blood     || "-";
        document.getElementById("badge-allergies").textContent = data.allergies  || l.noData;
    } else {
        badge.style.display = "none";
    }
}

// ─── Navigation System ──────────────────────────────────────────
function initNavigation() {
    const navButtons = document.querySelectorAll(".nav-button");
    const views = document.querySelectorAll(".app-view");

    navButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            navButtons.forEach(b => b.classList.remove("active-nav"));
            views.forEach(v => v.classList.remove("view-active"));

            btn.classList.add("active-nav");
            const targetViewId = btn.getAttribute("data-view");
            document.getElementById(targetViewId).classList.add("view-active");

            // โหลดแผนที่เมื่อเข้าหน้า Map
            if (targetViewId === "view-map") {
                setTimeout(setupLeafletMap, 200);
            }
        });
    });

    // ปุ่ม SOS
    document.getElementById("btn-sos-trigger").addEventListener("click", handleSOSTrigger);
}

function handleSOSTrigger() {
    const l = t[currentLanguage];

    if (!navigator.geolocation) {
        showToast(l.alertNoGPS);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude.toFixed(6);
            const lng = position.coords.longitude.toFixed(6);
            showToast(`${l.alertSOS}\nLat: ${lat} | Lng: ${lng}`, 'success');
        },
        () => {
            showToast(l.alertNoGPS);
        }
    );
}

// ─── Settings Control ───────────────────────────────────────────
function initSettingsControl() {
    // ── ระบบปรับขนาดตัวอักษร (แบบ +/- เปอร์เซ็นต์) ──
    const FONT_MIN = 80;
    const FONT_MAX = 150;
    const FONT_STEP = 10;
    const FONT_DEFAULT = 100;

    const btnIncrease = document.getElementById("btn-font-increase");
    const btnDecrease = document.getElementById("btn-font-decrease");
    const btnReset    = document.getElementById("btn-font-reset");
    const display     = document.getElementById("font-size-display");

    function getFontPercent() {
        let saved = parseInt(localStorage.getItem("fontPercent"), 10);
        // รองรับค่าเก่าจากระบบ s/m/l
        if (isNaN(saved)) {
            const legacyKey = localStorage.getItem("fontSize");
            const legacyMap = { s: 85, small: 85, m: 100, medium: 100, l: 120, large: 120 };
            saved = legacyMap[legacyKey] || FONT_DEFAULT;
        }
        return Math.max(FONT_MIN, Math.min(FONT_MAX, saved));
    }

    function applyFontSize(percent) {
        percent = Math.max(FONT_MIN, Math.min(FONT_MAX, percent));
        const scale = percent / 100;
        document.documentElement.style.fontSize = (16 * scale) + 'px';
        localStorage.setItem("fontPercent", percent);
        if (display) display.textContent = percent + '%';
        // อัปเดตสถานะปุ่ม
        if (btnDecrease) btnDecrease.disabled = (percent <= FONT_MIN);
        if (btnIncrease) btnIncrease.disabled = (percent >= FONT_MAX);
    }

    if (btnIncrease) {
        btnIncrease.addEventListener("click", () => {
            const current = getFontPercent();
            applyFontSize(current + FONT_STEP);
        });
    }
    if (btnDecrease) {
        btnDecrease.addEventListener("click", () => {
            const current = getFontPercent();
            applyFontSize(current - FONT_STEP);
        });
    }
    if (btnReset) {
        btnReset.addEventListener("click", () => {
            applyFontSize(FONT_DEFAULT);
        });
    }

    // โหลดค่าที่บันทึกไว้
    applyFontSize(getFontPercent());

    // ── ระบบธีม (Dark / Light) ──
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (localStorage.getItem("theme") === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        themeBtn.textContent = t[currentLanguage].themeOn;
    }

    themeBtn.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        if (isDark) {
            document.documentElement.setAttribute("data-theme", "light");
            localStorage.setItem("theme", "light");
            themeBtn.textContent = t[currentLanguage].themeOff;
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("theme", "dark");
            themeBtn.textContent = t[currentLanguage].themeOn;
        }
    });

    // ── ระบบภาษา ──
    document.getElementById("btn-lang-th").addEventListener("click", () => setLanguage('th'));
    document.getElementById("btn-lang-en").addEventListener("click", () => setLanguage('en'));
}

// ─── Language Switcher ──────────────────────────────────────────
function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem("language", lang);
    const l = t[lang];

    // ── ปุ่มภาษา active ──
    document.getElementById("btn-lang-th").classList.toggle("active", lang === 'th');
    document.getElementById("btn-lang-en").classList.toggle("active", lang === 'en');

    // ── Header ──
    document.getElementById("text-logo").textContent = l.logo;

    // ── Home ──
    document.getElementById("text-sos-help").textContent = l.helpText;

    // ── Contacts ──
    document.getElementById("text-title-contacts").textContent = l.titleContacts;
    document.getElementById("text-sub-hotline").textContent    = l.subHotline;
    document.getElementById("hl1-title").textContent = l.hl1;
    document.getElementById("hl2-title").textContent = l.hl2;
    document.getElementById("hl3-title").textContent = l.hl3;
    document.getElementById("hl4-title").textContent = l.hl4;
    document.getElementById("hl5-title").textContent = l.hl5;
    document.getElementById("hl6-title").textContent = l.hl6;
    document.getElementById("hl7-title").textContent = l.hl7;
    document.getElementById("hl8-title").textContent = l.hl8;
    document.getElementById("text-sub-custom").textContent    = l.subCustom;
    document.getElementById("btn-add-contact").textContent    = l.btnAdd;
    document.getElementById("text-modal-title").textContent   = l.modalTitle;
    document.getElementById("btn-modal-cancel").textContent   = l.btnCancel;
    document.getElementById("btn-modal-save").textContent     = l.btnSave;

    // ── Empty contacts state ──
    const emptyEl = document.getElementById("text-empty-contacts");
    if (emptyEl) emptyEl.textContent = l.emptyContacts;

    // ── Map ──
    document.getElementById("text-title-map").textContent   = l.titleMap;
    document.getElementById("text-map-desc").textContent    = l.mapDesc;
    const mapLoadingText = document.getElementById("text-map-loading");
    if (mapLoadingText) mapLoadingText.textContent = l.mapLoading;

    // ── First Aid ──
    document.getElementById("text-title-firstaid").textContent = l.titleFirstaid;
    document.getElementById("cat1-title").textContent = l.cat1Title;
    document.getElementById("fa1-title").textContent  = l.fa1Title;
    document.getElementById("fa1-desc").textContent   = l.fa1Desc;
    document.getElementById("fa2-title").textContent  = l.fa2Title;
    document.getElementById("fa2-desc").textContent   = l.fa2Desc;
    document.getElementById("cat2-title").textContent = l.cat2Title;
    document.getElementById("fa3-title").textContent  = l.fa3Title;
    document.getElementById("fa3-desc").textContent   = l.fa3Desc;
    document.getElementById("fa4-title").textContent  = l.fa4Title;
    document.getElementById("fa4-desc").textContent   = l.fa4Desc;
    document.getElementById("cat3-title").textContent = l.cat3Title;
    document.getElementById("fa5-title").textContent  = l.fa5Title;
    document.getElementById("fa5-desc").textContent   = l.fa5Desc;
    document.getElementById("fa6-title").textContent  = l.fa6Title;
    document.getElementById("fa6-desc").textContent   = l.fa6Desc;
    document.getElementById("cat4-title").textContent = l.cat4Title;
    document.getElementById("fa7-title").textContent  = l.fa7Title;
    document.getElementById("fa7-desc").textContent   = l.fa7Desc;

    // ── Profile / Medical ID ──
    document.getElementById("text-title-profile").textContent   = l.titleProfile;
    document.getElementById("lbl-card-name").textContent        = l.lblCardName;
    document.getElementById("lbl-card-age").textContent         = l.lblCardAge;
    document.getElementById("lbl-card-blood").textContent       = l.lblCardBlood;
    document.getElementById("lbl-card-allergies").textContent   = l.lblCardAllergies;
    document.getElementById("lbl-card-conditions").textContent  = l.lblCardConditions;
    document.getElementById("lbl-card-meds").textContent        = l.lblCardMeds;
    document.getElementById("lbl-card-contact").textContent     = l.lblCardContact;
    document.getElementById("btn-toggle-edit").textContent      = l.btnToggleEdit;

    // ── Settings Page ──
    document.getElementById("text-title-settings").textContent  = l.titleSettings;
    document.getElementById("text-sub-system").textContent      = l.subSystem;
    document.getElementById("text-lang-label").textContent      = l.langLabel;
    document.getElementById("text-theme-label").textContent     = l.themeLabel;
    document.getElementById("text-font-label").textContent      = l.fontLabel;
    document.getElementById("text-font-reset-label").textContent = l.fontResetLabel;
    document.getElementById("btn-font-reset").textContent       = l.fontReset;
    document.getElementById("text-sub-about").textContent       = l.subAbout;
    document.getElementById("text-about-version").textContent   = l.aboutVersion;
    document.getElementById("text-about-desc").innerHTML        = l.aboutDesc;

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.getElementById("btn-theme-toggle").textContent = isDark ? l.themeOn : l.themeOff;

    // ── Form labels ──
    document.getElementById("text-section-personal").textContent = l.secPersonal;
    document.getElementById("text-section-medical").textContent  = l.secMedical;
    document.getElementById("btn-save-profile").textContent      = l.btnSaveProfile;

    // ── Placeholders ──
    document.getElementById("input-contact-name").placeholder  = l.phContactName;
    document.getElementById("input-contact-rel").placeholder   = l.phContactRel;
    document.getElementById("input-contact-phone").placeholder = l.phContactPhone;
    document.getElementById("profile-name").placeholder        = l.phName;
    document.getElementById("profile-age").placeholder         = l.phAge;
    document.getElementById("profile-phone").placeholder       = l.phPhone;
    document.getElementById("profile-address").placeholder     = l.phAddress;
    document.getElementById("ph-blood").textContent            = l.phBlood;
    document.getElementById("profile-conditions").placeholder  = l.phConditions;
    document.getElementById("profile-allergies").placeholder   = l.phAllergies;
    document.getElementById("profile-meds").placeholder        = l.phMeds;

    // ── Navigation ──
    document.getElementById("nav-home").textContent     = l.navHome;
    document.getElementById("nav-call").textContent     = l.navCall;
    document.getElementById("nav-map").textContent      = l.navMap;
    document.getElementById("nav-aid").textContent      = l.navAid;
    document.getElementById("nav-id").textContent       = l.navId;
    document.getElementById("nav-settings").textContent = l.navSettings;

    // ── อัปเดตข้อมูล Card ──
    loadEmergencyID();

    // ── อัปเดต Location text ──
    const locText = document.getElementById("text-live-location").textContent;
    if (!locText.includes(",")) {
        document.getElementById("text-live-location").textContent = l.locLoading;
    }

    // ── อัปเดตแผนที่ถ้าเปิดอยู่ ──
    if (mapInstance) {
        refreshHospitalMarkers();
    }

    // ── Network Status ──
    const isOnline = navigator.onLine;
    document.getElementById("text-network-status").textContent = isOnline ? l.networkOnline : l.networkOffline;

    // ── CPR Timer ──
    document.getElementById("cpr-timer-title").textContent    = l.cprTimerTitle;
    document.getElementById("cpr-timer-subtitle").textContent = l.cprTimerSubtitle;
    document.getElementById("cpr-count-label").textContent    = l.cprCountLabel;
    document.getElementById("cpr-elapsed-label").textContent  = l.cprElapsedLabel;
    // อัปเดตปุ่ม CPR (เฉพาะตอนไม่ได้รัน)
    const cprStartBtn = document.getElementById("btn-cpr-start");
    const cprStopBtn  = document.getElementById("btn-cpr-stop");
    if (cprStartBtn && cprStartBtn.style.display !== 'none') {
        cprStartBtn.textContent = l.cprStart;
    }
    if (cprStopBtn) {
        cprStopBtn.textContent = l.cprStop;
    }
}

// ─── Leaflet Map ────────────────────────────────────────────────
function setupLeafletMap() {
    if (mapInstance) return;

    const mapLoading = document.getElementById("map-loading");

    mapInstance = L.map('map-element').setView([15.1906, 104.8584], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapInstance);

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const uLat = position.coords.latitude;
                const uLng = position.coords.longitude;
                mapInstance.setView([uLat, uLng], 13);

                userMarker = L.marker([uLat, uLng])
                    .addTo(mapInstance)
                    .bindPopup(`<b>${t[currentLanguage].mapYourLocation}</b>`)
                    .openPopup();

                renderHospitalList(uLat, uLng);

                if (mapLoading) mapLoading.classList.add("hidden");
            },
            () => {
                renderHospitalList(15.1906, 104.8584);
                if (mapLoading) mapLoading.classList.add("hidden");
            }
        );
    } else {
        renderHospitalList(15.1906, 104.8584);
        if (mapLoading) mapLoading.classList.add("hidden");
    }
}

function refreshHospitalMarkers() {
    // ถ้าแผนที่ยังไม่โหลด ไม่ต้องทำ
    if (!mapInstance) return;

    // อัปเดต user marker popup
    if (userMarker) {
        userMarker.setPopupContent(`<b>${t[currentLanguage].mapYourLocation}</b>`);
    }
}

// ─── Haversine Distance Calculation ────────────────────────────
function getDistanceKM(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
            + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180)
            * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// ─── Hospital List Rendering ────────────────────────────────────
function renderHospitalList(uLat, uLng) {
    const l = t[currentLanguage];
    const listContainer = document.getElementById("hospital-results");
    listContainer.innerHTML = "";

    // เรียงจากใกล้สุด
    const sorted = [...mockHospitals].map(h => ({
        ...h,
        dist: getDistanceKM(uLat, uLng, h.lat, h.lng)
    })).sort((a, b) => a.dist - b.dist);

    sorted.forEach(h => {
        const displayName = currentLanguage === 'en' ? h.nameEn : h.name;

        L.marker([h.lat, h.lng])
            .addTo(mapInstance)
            .bindPopup(`<b>${escapeHtml(displayName)}</b>`);

        const card = document.createElement("div");
        card.className = "hospital-item-card";
        card.innerHTML = `
            <div class="hospital-info">
                <strong>${escapeHtml(displayName)}</strong><br>
                <span class="distance-text">${l.mapDistance} ${h.dist.toFixed(2)} ${l.mapDistanceUnit}</span>
            </div>
            <a href="https://www.google.com/maps/search/?api=1&query=${h.lat},${h.lng}"
               target="_blank" rel="noopener noreferrer" class="route-link-btn">${l.mapNavigate}</a>
        `;
        listContainer.appendChild(card);
    });
}

// ─── Modal Control ──────────────────────────────────────────────
function initModalControl() {
    const modal = document.getElementById("modal-contact");

    document.getElementById("btn-add-contact").addEventListener("click", () => {
        modal.classList.add("modal-visible");
    });

    document.getElementById("btn-modal-cancel").addEventListener("click", () => {
        modal.classList.remove("modal-visible");
        clearModalInputs();
    });

    // ปิด modal เมื่อคลิกพื้นหลัง
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.remove("modal-visible");
            clearModalInputs();
        }
    });
}

function clearModalInputs() {
    document.getElementById("input-contact-name").value  = "";
    document.getElementById("input-contact-rel").value   = "";
    document.getElementById("input-contact-phone").value = "";
}

// ─── Custom Contacts ────────────────────────────────────────────
async function loadCustomContacts() {
    const container = document.getElementById("custom-contacts-list");
    const emptyState = document.getElementById("empty-contacts-state");

    // เคลียร์รายชื่อ แต่เก็บ empty state ไว้
    container.innerHTML = "";
    if (emptyState) container.appendChild(emptyState);

    let contacts = [];

    if (db) {
        try {
            const { data, error } = await db.from('custom_contacts').select('*');
            if (!error && data && data.length > 0) {
                data.forEach(c => appendContactCard(c.contact_name, c.relationship, c.phone_number));
                if (emptyState) emptyState.style.display = "none";
                return;
            }
        } catch (err) {
            console.warn("Supabase error, falling back to localStorage:", err);
        }
    }

    // Fallback: localStorage
    contacts = JSON.parse(localStorage.getItem("sos_contacts") || "[]");
    contacts.forEach(c => appendContactCard(c.name, c.relation, c.phone));

    // แสดง/ซ่อน empty state
    if (emptyState) {
        emptyState.style.display = contacts.length === 0 ? "block" : "none";
    }
}

function appendContactCard(name, relation, phone) {
    const container = document.getElementById("custom-contacts-list");
    const emptyState = document.getElementById("empty-contacts-state");

    if (emptyState) emptyState.style.display = "none";

    const div = document.createElement("div");
    div.className = "contact-card";

    // สร้าง element แบบปลอดภัย (ป้องกัน XSS)
    const infoDiv = document.createElement("div");
    const strongEl = document.createElement("strong");
    strongEl.textContent = `${name} (${relation})`;
    const brEl = document.createElement("br");
    const phoneSpan = document.createElement("span");
    phoneSpan.className = "phone-num";
    phoneSpan.textContent = phone;
    infoDiv.appendChild(strongEl);
    infoDiv.appendChild(brEl);
    infoDiv.appendChild(phoneSpan);

    // ปุ่มโทร + ลบ
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "contact-actions";

    const callLink = document.createElement("a");
    callLink.href = `tel:${escapeHtml(phone)}`;
    callLink.className = "call-btn";
    callLink.textContent = "📞";
    callLink.setAttribute("aria-label", `โทร ${phone}`);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-contact-btn";
    deleteBtn.textContent = "🗑️";
    deleteBtn.setAttribute("aria-label", "ลบผู้ติดต่อ");
    deleteBtn.addEventListener("click", () => {
        if (confirm(t[currentLanguage].confirmDelete)) {
            deleteContact(name, phone);
        }
    });

    actionsDiv.appendChild(callLink);
    actionsDiv.appendChild(deleteBtn);

    div.appendChild(infoDiv);
    div.appendChild(actionsDiv);
    container.appendChild(div);
}

async function deleteContact(name, phone) {
    // ลบจาก Supabase
    if (db) {
        try {
            await db.from('custom_contacts').delete().match({ contact_name: name, phone_number: phone });
        } catch (err) {
            console.warn("Supabase delete error:", err);
        }
    }

    // ลบจาก localStorage
    let contacts = JSON.parse(localStorage.getItem("sos_contacts") || "[]");
    contacts = contacts.filter(c => !(c.name === name && c.phone === phone));
    localStorage.setItem("sos_contacts", JSON.stringify(contacts));

    loadCustomContacts();
}

// ─── Save New Contact ───────────────────────────────────────────
document.getElementById("btn-modal-save").addEventListener("click", async () => {
    const nameInput  = document.getElementById("input-contact-name");
    const relInput   = document.getElementById("input-contact-rel");
    const phoneInput = document.getElementById("input-contact-phone");

    const name  = nameInput.value.trim();
    const rel   = relInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !phone) {
        showToast(t[currentLanguage].alertFillForm);
        return;
    }

    // บันทึกลง Supabase
    if (db) {
        try {
            await db.from('custom_contacts').insert([{
                contact_name: name,
                relationship: rel,
                phone_number: phone
            }]);
        } catch (err) {
            console.warn("Supabase insert error:", err);
        }
    }

    // บันทึกลง localStorage
    let contacts = JSON.parse(localStorage.getItem("sos_contacts") || "[]");
    contacts.push({ name, relation: rel, phone });
    localStorage.setItem("sos_contacts", JSON.stringify(contacts));

    // ปิด modal + reset + โหลดใหม่
    document.getElementById("modal-contact").classList.remove("modal-visible");
    clearModalInputs();
    loadCustomContacts();
});

// ─── Emergency ID Form ──────────────────────────────────────────
function initFormSubmit() {
    document.getElementById("form-emergency-id").addEventListener("submit", async (e) => {
        e.preventDefault();

        const pData = {
            name:       document.getElementById("profile-name").value.trim(),
            age:        document.getElementById("profile-age").value.trim(),
            phone:      document.getElementById("profile-phone").value.trim(),
            address:    document.getElementById("profile-address").value.trim(),
            blood:      document.getElementById("profile-blood").value,
            conditions: document.getElementById("profile-conditions").value.trim(),
            allergies:  document.getElementById("profile-allergies").value.trim(),
            meds:       document.getElementById("profile-meds").value.trim()
        };

        // Validation
        if (!pData.name || !pData.age || !pData.phone) {
            showToast(t[currentLanguage].alertFillForm);
            return;
        }

        // บันทึกลง Supabase
        if (db) {
            try {
                await db.from('user_profiles').upsert([{
                    full_name: pData.name,
                    age: parseInt(pData.age),
                    phone: pData.phone,
                    address: pData.address,
                    blood_group: pData.blood,
                    medical_conditions: pData.conditions,
                    allergies: pData.allergies,
                    current_medications: pData.meds
                }]);
            } catch (err) {
                console.warn("Supabase upsert error:", err);
            }
        }

        // บันทึกลง localStorage
        localStorage.setItem("sos_profile", JSON.stringify(pData));

        updateCardUI(pData);
        showToast(t[currentLanguage].alertSaveProfile, 'success');
    });
}

// ─── Load Emergency ID ──────────────────────────────────────────
async function loadEmergencyID() {
    if (db) {
        try {
            const { data, error } = await db.from('user_profiles').select('*').single();
            if (!error && data) {
                populateForm(data, 'supabase');
                updateCardUI({
                    name: data.full_name,
                    age: data.age,
                    phone: data.phone,
                    address: data.address,
                    blood: data.blood_group,
                    conditions: data.medical_conditions,
                    allergies: data.allergies,
                    meds: data.current_medications
                });
                return;
            }
        } catch (err) {
            console.warn("Supabase load error, falling back to localStorage:", err);
        }
    }

    // Fallback: localStorage
    const local = JSON.parse(localStorage.getItem("sos_profile") || "null");
    if (local) {
        populateForm(local, 'local');
        updateCardUI(local);
    } else {
        updateCardUI({});
    }
}

function populateForm(data, source) {
    if (source === 'supabase') {
        document.getElementById("profile-name").value       = data.full_name            || "";
        document.getElementById("profile-age").value        = data.age                  || "";
        document.getElementById("profile-phone").value      = data.phone                || "";
        document.getElementById("profile-address").value    = data.address              || "";
        document.getElementById("profile-blood").value      = data.blood_group          || "";
        document.getElementById("profile-conditions").value = data.medical_conditions   || "";
        document.getElementById("profile-allergies").value  = data.allergies            || "";
        document.getElementById("profile-meds").value       = data.current_medications  || "";
    } else {
        document.getElementById("profile-name").value       = data.name       || "";
        document.getElementById("profile-age").value        = data.age        || "";
        document.getElementById("profile-phone").value      = data.phone      || "";
        document.getElementById("profile-address").value    = data.address    || "";
        document.getElementById("profile-blood").value      = data.blood      || "";
        document.getElementById("profile-conditions").value = data.conditions || "";
        document.getElementById("profile-allergies").value  = data.allergies  || "";
        document.getElementById("profile-meds").value       = data.meds       || "";
    }
}

// ─── Network Status Monitor ────────────────────────────────
function initNetworkStatus() {
    const dot   = document.querySelector('#network-status .status-dot');
    const text  = document.getElementById('text-network-status');

    function updateStatus() {
        const l = t[currentLanguage];
        if (navigator.onLine) {
            dot.className = 'status-dot online';
            text.textContent = l.networkOnline;
        } else {
            dot.className = 'status-dot offline';
            text.textContent = l.networkOffline;
        }
    }

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();
}

// ─── CPR Metronome Timer ──────────────────────────────────
function initCPRTimer() {
    const BPM = 110;
    const INTERVAL_MS = Math.round(60000 / BPM); // ~545ms

    const btnStart   = document.getElementById('btn-cpr-start');
    const btnStop    = document.getElementById('btn-cpr-stop');
    const countEl    = document.getElementById('cpr-count');
    const elapsedEl  = document.getElementById('cpr-elapsed');
    const bpmEl      = document.getElementById('cpr-bpm');
    const pulseRing  = document.getElementById('cpr-pulse-ring');
    const card       = document.getElementById('cpr-timer-card');

    let intervalId   = null;
    let elapsedTimer = null;
    let count        = 0;
    let startTime    = 0;
    let audioCtx     = null;

    // สร้างเสียงบี๊ปด้วย Web Audio API
    function playBeep() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.1);
    }

    function formatElapsed(ms) {
        const totalSec = Math.floor(ms / 1000);
        const min = Math.floor(totalSec / 60);
        const sec = totalSec % 60;
        return `${min}:${sec.toString().padStart(2, '0')}`;
    }

    function doBeat() {
        count++;
        countEl.textContent = count;

        // Visual pulse
        pulseRing.classList.add('beat');
        setTimeout(() => pulseRing.classList.remove('beat'), 120);

        // Audio beep
        playBeep();
    }

    function startCPR() {
        count = 0;
        startTime = Date.now();
        countEl.textContent = '0';
        elapsedEl.textContent = '0:00';

        btnStart.style.display = 'none';
        btnStop.style.display  = 'block';
        card.classList.add('cpr-active');

        // เริ่ม beat ทันที
        doBeat();
        intervalId = setInterval(doBeat, INTERVAL_MS);

        // อัปเดตเวลาที่ผ่านไป
        elapsedTimer = setInterval(() => {
            elapsedEl.textContent = formatElapsed(Date.now() - startTime);
        }, 500);
    }

    function stopCPR() {
        clearInterval(intervalId);
        clearInterval(elapsedTimer);
        intervalId = null;
        elapsedTimer = null;

        btnStart.style.display = 'block';
        btnStop.style.display  = 'none';
        card.classList.remove('cpr-active');
        pulseRing.classList.remove('beat');
    }

    btnStart.addEventListener('click', startCPR);
    btnStop.addEventListener('click', stopCPR);
}