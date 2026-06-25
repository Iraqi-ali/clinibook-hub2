// CliniBook Hub - Dynamic Database Wrapper (SQLite / PostgreSQL)
const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const isPostgres = !!process.env.DATABASE_URL;
let pgPool = null;
let sqliteDb = null;

if (isPostgres) {
    console.log('DB Engine: Connecting to PostgreSQL Database on Cloud (Render)...');
    pgPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false } // Required for Render Postgres connection
    });
} else {
    console.log('DB Engine: Connecting to Local SQLite Database...');
    const dbPath = path.resolve(__dirname, 'database.sqlite');
    sqliteDb = new sqlite3.Database(dbPath);
}

// Helper to translate '?' SQLite placeholders to '$1, $2' Postgres placeholders
function translateQuery(sql) {
    if (!isPostgres) return sql;
    let index = 1;
    let translated = sql.replace(/\?/g, () => `$${index++}`);
    
    // Auto-append RETURNING id for PG inserts to get last inserted ID
    if (translated.trim().toUpperCase().startsWith('INSERT') && !translated.toUpperCase().includes('RETURNING')) {
        translated += ' RETURNING id';
    }
    return translated;
}

// Database Methods
const db = {
    async query(sql, params = []) {
        const translatedSql = translateQuery(sql);
        if (isPostgres) {
            const res = await pgPool.query(translatedSql, params);
            return res.rows;
        } else {
            return new Promise((resolve, reject) => {
                sqliteDb.all(translatedSql, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            });
        }
    },

    async get(sql, params = []) {
        const rows = await this.query(sql, params);
        return rows[0] || null;
    },

    async run(sql, params = []) {
        const translatedSql = translateQuery(sql);
        if (isPostgres) {
            const res = await pgPool.query(translatedSql, params);
            const insertedRow = res.rows[0];
            return { id: insertedRow ? insertedRow.id : null };
        } else {
            return new Promise((resolve, reject) => {
                sqliteDb.run(translatedSql, params, function(err) {
                    if (err) reject(err);
                    else resolve({ id: this.lastID });
                });
            });
        }
    },

    // Database Initialization (Schemas & Mock Data seeding)
    async init() {
        const serialType = isPostgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
        const realType = 'REAL';
        const intType = 'INTEGER';
        const textType = 'TEXT';

        // 1. Create Tables
        await this.query(`
            CREATE TABLE IF NOT EXISTS complexes (
                id ${serialType},
                name ${textType} NOT NULL,
                type ${textType} NOT NULL,
                phone ${textType} NOT NULL,
                lat ${realType} NOT NULL,
                lng ${realType} NOT NULL,
                rating ${realType} DEFAULT 5.0,
                reviews_count ${intType} DEFAULT 0
            )
        `);

        await this.query(`
            CREATE TABLE IF NOT EXISTS posts (
                id ${serialType},
                user_id ${intType} NOT NULL,
                user_name ${textType} NOT NULL,
                user_type ${textType} NOT NULL,
                content ${textType} NOT NULL,
                date ${textType} NOT NULL,
                type ${textType} NOT NULL,
                likes ${textType} DEFAULT '[]', -- JSON array of user_ids who liked it
                comments ${textType} DEFAULT '[]' -- JSON array of comments
            )
        `);

        await this.query(`
            CREATE TABLE IF NOT EXISTS requests (
                id ${serialType},
                title ${textType} NOT NULL,
                description ${textType} NOT NULL,
                patient_name ${textType} NOT NULL,
                patient_phone ${textType} NOT NULL,
                date ${textType} NOT NULL,
                status ${textType} DEFAULT 'pending',
                fulfilled_by ${textType},
                replies ${textType} DEFAULT '[]' -- JSON array of replies
            )
        `);

        await this.query(`
            CREATE TABLE IF NOT EXISTS patients (
                id ${serialType},
                name ${textType} NOT NULL,
                phone ${textType} NOT NULL,
                age ${intType} NOT NULL,
                gender ${textType} NOT NULL,
                blood_type ${textType} NOT NULL
            )
        `);

        await this.query(`
            CREATE TABLE IF NOT EXISTS medical_history (
                id ${serialType},
                patient_id ${intType} NOT NULL,
                date ${textType} NOT NULL,
                diagnosis ${textType} NOT NULL,
                prescription ${textType} NOT NULL,
                doctor_name ${textType} NOT NULL
            )
        `);

        // 2. Seed Mock Data if complexes table is empty
        const complexesCount = await this.get('SELECT COUNT(*) as count FROM complexes');
        if (complexesCount.count == 0) {
            console.log('DB Engine: Database is empty. Seeding mock data...');
            
            // Seed Complexes
            const mockComplexes = [
                ['مجمع الشفاء الطبي التخصصي', 'complex', '07701234567', 33.3128, 44.3615, 4.8, 24],
                ['صيدلية الهلال المركزية', 'pharmacy', '07801234567', 33.3150, 44.3650, 4.5, 18],
                ['عيادة الدكتور أحمد البغدادي لطب الأطفال', 'clinic', '07901234567', 33.3100, 44.3580, 4.9, 32],
                ['مجمع النخبة الطبي التخصصي', 'complex', '07501234567', 33.3200, 44.3700, 4.7, 15]
            ];
            for (const row of mockComplexes) {
                await this.run('INSERT INTO complexes (name, type, phone, lat, lng, rating, reviews_count) VALUES (?, ?, ?, ?, ?, ?, ?)', row);
            }

            // Seed Posts
            const mockPosts = [
                [
                    2, 'صيدلية الهلال المركزية', 'pharmacy',
                    'تنويه هام للمرضى الأعزاء: متوفر لدينا حالياً كميات محدودة من حقن (Enoxaparin 4000 IU) المضادة للتخثر وبسعر نقابي مدعوم. يرجى إحضار وصفة طبية رسمية عند الحضور لتأكيد الصرف لحاملي الروشتات.',
                    'منذ ساعتين', 'medicine',
                    '[1,3]',
                    JSON.stringify([
                        { id: 1, userName: 'عيادة الدكتور أحمد البغدادي لطب الأطفال', userType: 'clinic', content: 'شكراً جزيلاً لجهودكم وتوفير هذا الدواء الشحيح.', date: 'منذ ساعة' }
                    ])
                ],
                [
                    1, 'مجمع الشفاء الطبي التخصصي', 'complex',
                    'يسر مجمع الشفاء الطبي التخصصي أن يعلن عن انضمام الأخصائي الدكتور كمال الحكيم، أخصائي جراحة المفاصل والعظام، لجدول عيادات المجمع. تبدأ المواعيد من يوم السبت القادم من الساعة 3 ظهراً حتى 7 مساءً.',
                    'منذ 5 ساعات', 'schedule',
                    '[2,4]',
                    '[]'
                ],
                [
                    3, 'عيادة الدكتور أحمد البغدادي لطب الأطفال', 'clinic',
                    'نصيحة طبية اليوم: يرجى تجنب التعرض المباشر لأشعة الشمس خلال ساعات الظهيرة مع تزايد درجات الحرارة، والحرص على شرب الأطفال لكميات كافية من السوائل لتجنب الجفاف والضربات الحرارية.',
                    'أمس', 'general',
                    '[1,2]',
                    '[]'
                ]
            ];
            for (const row of mockPosts) {
                await this.run('INSERT INTO posts (user_id, user_name, user_type, content, date, type, likes, comments) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', row);
            }

            // Seed Requests
            const mockRequests = [
                [
                    'بحث عاجل عن دواء Clexane 4000',
                    'أبحث عن علبتين من هذا الدواء لوالدتي المريضة بعد خروجها من عملية جراحية، أرجو الإفادة من أي صيدلية قريبة يتوفر لديها.',
                    'ياسين المفرجي', '07722334455', '2026-06-25', 'pending', null,
                    JSON.stringify([
                        { id: 1, userName: 'صيدلية الهلال المركزية', userType: 'pharmacy', content: 'أهلاً بك أخي العزيز. متوفر لدينا الدواء في صيدلية الهلال. يمكنك القدوم أو الاتصال بنا على الرقم 07801234567 لحجزها لك.', date: 'منذ ساعة' }
                    ])
                ],
                [
                    'مطلوب موعد سونار عاجل لحالة طارئة',
                    'أحتاج حجز فوري لتصوير إيكو/سونار للبطن اليوم في مجمع طبي قريب من الكرادة.',
                    'أم مريم الجبوري', '07809988776', '2026-06-24', 'fulfilled', 'مجمع الشفاء الطبي التخصصي',
                    '[]'
                ]
            ];
            for (const row of mockRequests) {
                await this.run('INSERT INTO requests (title, description, patient_name, patient_phone, date, status, fulfilled_by, replies) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', row);
            }

            // Seed Patients
            const mockPatients = [
                ['أحمد جاسم محمد', '07712345678', 45, 'ذكر', 'A+'],
                ['يسرى عبد الحسين', '07812345678', 32, 'أنثى', 'O-']
            ];
            for (const row of mockPatients) {
                await this.run('INSERT INTO patients (name, phone, age, gender, blood_type) VALUES (?, ?, ?, ?, ?)', row);
            }

            // Seed Medical History
            const mockHistory = [
                [1, '2026-06-15', 'ارتفاع في ضغط الدم الشرياني مع صداع خلفي', 'Concor 5mg (1 tab in morning)\nAmlodipine 5mg (1 tab at night)', 'د. أحمد البغدادي'],
                [2, '2026-06-22', 'التهاب مجاري تنفسية حاد', 'Zithromax 500mg (1 tab daily for 3 days)\nSolpred 5mg (2 tabs daily)', 'د. علي العراقي']
            ];
            for (const row of mockHistory) {
                await this.run('INSERT INTO medical_history (patient_id, date, diagnosis, prescription, doctor_name) VALUES (?, ?, ?, ?, ?)', row);
            }

            console.log('DB Engine: Database seeding completed.');
        }
    }
};

module.exports = db;
