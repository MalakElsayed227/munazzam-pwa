(() => {
  const STORAGE_KEY = 'munazzam_malak_pwa_v2';
  const THEME_KEY = 'munazzam_theme';

  const CATEGORY_META = {
    study: { label: 'مذاكرة', color: 'var(--primary)' },
    class: { label: 'محاضرة', color: 'var(--accent)' },
    exam: { label: 'امتحان', color: 'var(--error)' },
    personal: { label: 'شخصي', color: 'var(--warning)' }
  };

  const todayIso = () => {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); }
    catch {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
  };
  const addDaysIso = (iso, days) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };
  const diffDays = (fromIso, toIso) => {
    const [y1, m1, d1] = fromIso.split('-').map(Number);
    const [y2, m2, d2] = toIso.split('-').map(Number);
    return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
  };
  const createId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatTimeAr = (hhmm) => {
    if (!hhmm) return '';
    const [hStr, mStr] = hhmm.split(':');
    let h = Number(hStr);
    const sfx = h >= 12 ? 'م' : 'ص';
    h = h % 12 || 12;
    return `${h}:${mStr} ${sfx}`;
  };
  const addMinutesToTime = (hhmm, min) => {
    const [h, m] = hhmm.split(':').map(Number);
    const tot = (h * 60 + m + Number(min)) % 1440;
    return `${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`;
  };
  const formatArabicDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  const toGCalDT = (iso, hhmm) => {
    const [y, m, d] = iso.split('-');
    const [h, min] = (hhmm || '09:00').split(':');
    return `${y}${m}${d}T${h}${min}00`;
  };
  const buildGCalUrl = ({ title, date, start, duration = 60, details = '', location = '' }) => {
    const end = addMinutesToTime(start, duration);
    const endDate = end < start ? addDaysIso(date, 1) : date;
    const p = new URLSearchParams({
      action: 'TEMPLATE', text: title, ctz: 'Africa/Cairo',
      dates: `${toGCalDT(date, start)}/${toGCalDT(endDate, end)}`,
      details: details || 'مضاف من تطبيق مُنظّم', location
    });
    return `https://calendar.google.com/calendar/render?${p.toString()}`;
  };

  const defaultState = () => ({"tasks": [{"id": "ev-ex-issues", "title": "امتحان قضايا مجتمعيه (قضايا مجتمعية SIM محرم بك)", "category": "exam", "subject": "قضايا مجتمعيه", "date": "2026-12-29", "start": "11:30", "duration": 120, "done": false, "notes": "المكان: قسم الفيزياء معمل المستوي الثالث - محرم بك • رقم الجلوس: 20 • الكود: 040000100"}, {"id": "ev-ex-game", "title": "امتحان Game Prog (برمجة الألعاب)", "category": "exam", "subject": "Game Prog", "date": "2027-01-02", "start": "09:00", "duration": 120, "done": false, "notes": "المكان: أمام مدرج 9 - الشاطبي • رقم الجلوس: 22 • الكود: 04170205"}, {"id": "ev-ex-ds", "title": "امتحان Data Structure (تراكيب بيانات)", "category": "exam", "subject": "Data Structure", "date": "2027-01-04", "start": "14:00", "duration": 120, "done": false, "notes": "المكان: قاعة 10 - الشاطبي • رقم الجلوس: 3 • الكود: 04170206"}, {"id": "ev-ex-dsci", "title": "امتحان Data Science (أدوات حسابية لعلم البيانات)", "category": "exam", "subject": "Data Science", "date": "2027-01-09", "start": "09:00", "duration": 120, "done": false, "notes": "المكان: قاعة 10 - الشاطبي • رقم الجلوس: 18 • الكود: 04170204"}, {"id": "ev-ex-math", "title": "امتحان Math 3 (رياضيات (3))", "category": "exam", "subject": "Math 3", "date": "2027-01-12", "start": "09:00", "duration": 120, "done": false, "notes": "المكان: م 7 - الشاطبي • رقم الجلوس: 3 • الكود: 04170201"}, {"id": "ev-ex-mm", "title": "امتحان Multimedia (نظم الوسائط المتعددة)", "category": "exam", "subject": "Multimedia", "date": "2027-01-17", "start": "09:00", "duration": 120, "done": false, "notes": "المكان: دور 2 مبنى ب الطرقة - الشاطبي • رقم الجلوس: 88 • الكود: 04170208"}, {"id": "ev-ex-sw", "title": "امتحان Software (نظرية هندسة البرمجيات)", "category": "exam", "subject": "Software", "date": "2027-01-21", "start": "09:00", "duration": 120, "done": false, "notes": "المكان: أمام مدرج 9 - الشاطبي • رقم الجلوس: 30 • الكود: 04170207"}, {"id": "p-1225-1", "title": "قراءة وتلخيص الجزء الأول", "category": "study", "subject": "قضايا مجتمعيه", "date": "2026-12-25", "start": "14:00", "duration": 90, "done": false, "notes": "بداية خفيفة للمادة الأولى"}, {"id": "p-1225-2", "title": "تأسيس بدري: Big-O & Linked Lists", "category": "study", "subject": "Data Structure", "date": "2026-12-25", "start": "16:00", "duration": 90, "done": false, "notes": "مهم عشان بعد Game Prog فيه يومين بس!"}, {"id": "p-1225-3", "title": "راحة ووقت شخصي", "category": "personal", "subject": "", "date": "2026-12-25", "start": "20:00", "duration": 60, "done": false, "notes": "فصلي مخك عشان الطاقة تكمّل"}, {"id": "p-1226-1", "title": "باقي منهج قضايا مجتمعيه + مصطلحات", "category": "study", "subject": "قضايا مجتمعيه", "date": "2026-12-26", "start": "12:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-1226-2", "title": "بداية بدري: Game Loop & Architecture", "category": "study", "subject": "Game Prog", "date": "2026-12-26", "start": "15:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-1226-3", "title": "Stacks, Queues & Recursion", "category": "study", "subject": "Data Structure", "date": "2026-12-26", "start": "18:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-1227-1", "title": "حل أسئلة ومراجعة نقاط الحفظ", "category": "study", "subject": "قضايا مجتمعيه", "date": "2026-12-27", "start": "12:00", "duration": 105, "done": false, "notes": ""}, {"id": "p-1227-2", "title": "Physics, Vectors & Collision", "category": "study", "subject": "Game Prog", "date": "2026-12-27", "start": "15:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-1228-1", "title": "مراجعة نهائية شاملة ليلة الامتحان", "category": "study", "subject": "قضايا مجتمعيه", "date": "2026-12-28", "start": "12:00", "duration": 120, "done": false, "notes": "جهّزي بطاقة الكلية ومكان اللجنة: معمل الفيزياء - محرم بك (جلوس 20)"}, {"id": "p-1228-2", "title": "تثبيت Trees & BST (خفيف)", "category": "study", "subject": "Data Structure", "date": "2026-12-28", "start": "16:00", "duration": 60, "done": false, "notes": "نوم بدري قبل امتحان 11:30 ص"}, {"id": "p-1229-1", "title": "راحة بعد امتحان قضايا مجتمعيه", "category": "personal", "subject": "", "date": "2026-12-29", "start": "14:30", "duration": 90, "done": false, "notes": ""}, {"id": "p-1229-2", "title": "استكمال Game Loop & Physics", "category": "study", "subject": "Game Prog", "date": "2026-12-29", "start": "17:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-1230-1", "title": "Sprites, Animation & AI Basics", "category": "study", "subject": "Game Prog", "date": "2026-12-30", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-1230-2", "title": "تمارين كود ومسائل عملية", "category": "study", "subject": "Game Prog", "date": "2026-12-30", "start": "15:30", "duration": 120, "done": false, "notes": ""}, {"id": "p-1230-3", "title": "مراجعة سريعة Heaps & Graphs", "category": "study", "subject": "Data Structure", "date": "2026-12-30", "start": "19:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-1231-1", "title": "حل امتحانات سابقة Game Prog", "category": "study", "subject": "Game Prog", "date": "2026-12-31", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-1231-2", "title": "Hashing & Sorting Algorithms", "category": "study", "subject": "Data Structure", "date": "2026-12-31", "start": "15:30", "duration": 105, "done": false, "notes": ""}, {"id": "p-0101-1", "title": "مراجعة نهائية Game Prog + ملخص القوانين", "category": "study", "subject": "Game Prog", "date": "2027-01-01", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0101-2", "title": "حل نموذج امتحان بالوقت", "category": "study", "subject": "Game Prog", "date": "2027-01-01", "start": "16:00", "duration": 90, "done": false, "notes": "امتحانك بكرة 9 ص أمام مدرج 9 - الشاطبي (جلوس 22)"}, {"id": "p-0102-1", "title": "راحة بعد امتحان Game Prog", "category": "personal", "subject": "", "date": "2027-01-02", "start": "12:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0102-2", "title": "مكثف: Linked Lists, Stacks, Queues", "category": "study", "subject": "Data Structure", "date": "2027-01-02", "start": "15:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0102-3", "title": "مكثف: Trees, BST & Heaps", "category": "study", "subject": "Data Structure", "date": "2027-01-02", "start": "18:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0103-1", "title": "Graphs, Hashing & Sorting", "category": "study", "subject": "Data Structure", "date": "2027-01-03", "start": "11:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0103-2", "title": "حل امتحانات سابقة Trace & Code", "category": "study", "subject": "Data Structure", "date": "2027-01-03", "start": "15:00", "duration": 120, "done": false, "notes": "امتحانك بكرة 2 م قاعة 10 - الشاطبي (جلوس 3)"}, {"id": "p-0103-3", "title": "تثبيت الأفكار الصعبة فقط", "category": "study", "subject": "Data Structure", "date": "2027-01-03", "start": "19:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0104-1", "title": "مراجعة سريعة قبل امتحان 2 م", "category": "study", "subject": "Data Structure", "date": "2027-01-04", "start": "10:30", "duration": 90, "done": false, "notes": ""}, {"id": "p-0104-2", "title": "إجازة مسائية بعد ضغط أول 3 امتحانات 🎉", "category": "personal", "subject": "", "date": "2027-01-04", "start": "17:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0105-1", "title": "Data Cleaning & Pandas / NumPy", "category": "study", "subject": "Data Science", "date": "2027-01-05", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0105-2", "title": "تأسيس بدري: قوانين الشابتر الأول", "category": "study", "subject": "Math 3", "date": "2027-01-05", "start": "16:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0106-1", "title": "Statistics, Probability & EDA", "category": "study", "subject": "Data Science", "date": "2027-01-06", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0106-2", "title": "تمارين شيت الجزء الأول", "category": "study", "subject": "Math 3", "date": "2027-01-06", "start": "16:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0107-1", "title": "Visualization & Core ML Algorithms", "category": "study", "subject": "Data Science", "date": "2027-01-07", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0107-2", "title": "Evaluation Metrics & حسابات", "category": "study", "subject": "Data Science", "date": "2027-01-07", "start": "16:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0108-1", "title": "حل امتحانات سابقة Data Science", "category": "study", "subject": "Data Science", "date": "2027-01-08", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0108-2", "title": "مراجعة نهائية ليلة الامتحان", "category": "study", "subject": "Data Science", "date": "2027-01-08", "start": "16:00", "duration": 90, "done": false, "notes": "امتحانك بكرة 9 ص قاعة 10 - الشاطبي (جلوس 18)"}, {"id": "p-0109-1", "title": "راحة بعد امتحان Data Science", "category": "personal", "subject": "", "date": "2027-01-09", "start": "12:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0109-2", "title": "حل مسائل شيت Math 3 (الجزء الأول)", "category": "study", "subject": "Math 3", "date": "2027-01-09", "start": "15:30", "duration": 120, "done": false, "notes": ""}, {"id": "p-0110-1", "title": "حل مسائل شيت Math 3 (الجزء الثاني)", "category": "study", "subject": "Math 3", "date": "2027-01-10", "start": "11:30", "duration": 120, "done": false, "notes": ""}, {"id": "p-0110-2", "title": "تجميع القوانين والحالات الشاذة", "category": "study", "subject": "Math 3", "date": "2027-01-10", "start": "15:30", "duration": 120, "done": false, "notes": ""}, {"id": "p-0111-1", "title": "حل امتحانين Math 3 بالوقت", "category": "study", "subject": "Math 3", "date": "2027-01-11", "start": "11:30", "duration": 120, "done": false, "notes": ""}, {"id": "p-0111-2", "title": "مراجعة الأخطاء ونوم بدري", "category": "study", "subject": "Math 3", "date": "2027-01-11", "start": "16:00", "duration": 90, "done": false, "notes": "امتحانك بكرة 9 ص م 7 - الشاطبي (جلوس 3)"}, {"id": "p-0112-1", "title": "راحة بعد امتحان Math 3", "category": "personal", "subject": "", "date": "2027-01-12", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0113-1", "title": "Images, Color Models & Representation", "category": "study", "subject": "Multimedia", "date": "2027-01-13", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0114-1", "title": "Audio & Video Formats", "category": "study", "subject": "Multimedia", "date": "2027-01-14", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0114-2", "title": "تأسيس خفيف: SDLC & Agile", "category": "study", "subject": "Software", "date": "2027-01-14", "start": "16:30", "duration": 60, "done": false, "notes": ""}, {"id": "p-0115-1", "title": "Compression (Huffman, LZW, JPEG, MPEG)", "category": "study", "subject": "Multimedia", "date": "2027-01-15", "start": "12:00", "duration": 150, "done": false, "notes": "ركزي على مسائل الحساب"}, {"id": "p-0116-1", "title": "حل امتحانات سابقة Multimedia ومراجعة شاملة", "category": "study", "subject": "Multimedia", "date": "2027-01-16", "start": "12:00", "duration": 150, "done": false, "notes": "امتحانك بكرة 9 ص دور 2 مبنى ب الطرقة - الشاطبي (جلوس 88)"}, {"id": "p-0117-1", "title": "راحة بعد امتحان Multimedia", "category": "personal", "subject": "", "date": "2027-01-17", "start": "12:00", "duration": 90, "done": false, "notes": ""}, {"id": "p-0117-2", "title": "SDLC, Process Models & Agile", "category": "study", "subject": "Software", "date": "2027-01-17", "start": "15:30", "duration": 105, "done": false, "notes": ""}, {"id": "p-0118-1", "title": "Requirements & UML Diagrams", "category": "study", "subject": "Software", "date": "2027-01-18", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0119-1", "title": "Design Patterns, Architecture & Testing", "category": "study", "subject": "Software", "date": "2027-01-19", "start": "12:00", "duration": 120, "done": false, "notes": ""}, {"id": "p-0120-1", "title": "مراجعة نهائية وحل امتحانات سابقة Software", "category": "study", "subject": "Software", "date": "2027-01-20", "start": "12:00", "duration": 150, "done": false, "notes": "آخر امتحان بكرة 9 ص أمام مدرج 9 - الشاطبي (جلوس 30) — بالتوفيق يا ملك!"}], "exams": [{"id": "ex-issues", "subject": "قضايا مجتمعيه", "arName": "قضايا مجتمعية SIM محرم بك", "code": "040000100", "date": "2026-12-29", "time": "11:30", "duration": 120, "location": "قسم الفيزياء معمل المستوي الثالث - محرم بك", "seat": "20", "topics": [{"id": "tp-i1", "title": "قراءة وتلخيص المحاضرات الأولى", "done": false}, {"id": "tp-i2", "title": "قراءة وتلخيص باقي المنهج والمصطلحات", "done": false}, {"id": "tp-i3", "title": "مراجعة الأسئلة المقالية والـ MCQ", "done": false}, {"id": "tp-i4", "title": "مراجعة نهائية ليلة الامتحان", "done": false}]}, {"id": "ex-game", "subject": "Game Prog", "arName": "برمجة الألعاب", "code": "04170205", "date": "2027-01-02", "time": "09:00", "duration": 120, "location": "أمام مدرج 9 - الشاطبي", "seat": "22", "topics": [{"id": "tp-g1", "title": "Game Loop & Architecture", "done": false}, {"id": "tp-g2", "title": "Physics, Vectors & Collision", "done": false}, {"id": "tp-g3", "title": "Sprites, Animation & AI Basics", "done": false}, {"id": "tp-g4", "title": "حل كود ومسائل وامتحانات سابقة", "done": false}]}, {"id": "ex-ds", "subject": "Data Structure", "arName": "تراكيب بيانات", "code": "04170206", "date": "2027-01-04", "time": "14:00", "duration": 120, "location": "قاعة 10 - الشاطبي", "seat": "3", "topics": [{"id": "tp-ds1", "title": "Complexity (Big-O) & Arrays / Linked Lists", "done": false}, {"id": "tp-ds2", "title": "Stacks, Queues & Recursion", "done": false}, {"id": "tp-ds3", "title": "Trees, BST & Heaps", "done": false}, {"id": "tp-ds4", "title": "Graphs, Hashing & Sorting + Past Exams", "done": false}]}, {"id": "ex-dsci", "subject": "Data Science", "arName": "أدوات حسابية لعلم البيانات", "code": "04170204", "date": "2027-01-09", "time": "09:00", "duration": 120, "location": "قاعة 10 - الشاطبي", "seat": "18", "topics": [{"id": "tp-dsc1", "title": "Data Cleaning & Preprocessing (Pandas/NumPy)", "done": false}, {"id": "tp-dsc2", "title": "Statistics, Probability & EDA", "done": false}, {"id": "tp-dsc3", "title": "Visualization & Core ML Algorithms", "done": false}, {"id": "tp-dsc4", "title": "Evaluation Metrics & Past Exams", "done": false}]}, {"id": "ex-math", "subject": "Math 3", "arName": "رياضيات (3)", "code": "04170201", "date": "2027-01-12", "time": "09:00", "duration": 120, "location": "م 7 - الشاطبي", "seat": "3", "topics": [{"id": "tp-m1", "title": "مراجعة القوانين الأساسية لكل الشباتر", "done": false}, {"id": "tp-m2", "title": "حل مسائل الشيتات (الجزء الأول)", "done": false}, {"id": "tp-m3", "title": "حل مسائل الشيتات (الجزء الثاني)", "done": false}, {"id": "tp-m4", "title": "حل امتحانات سنين سابقة بالوقت", "done": false}]}, {"id": "ex-mm", "subject": "Multimedia", "arName": "نظم الوسائط المتعددة", "code": "04170208", "date": "2027-01-17", "time": "09:00", "duration": 120, "location": "دور 2 مبنى ب الطرقة - الشاطبي", "seat": "88", "topics": [{"id": "tp-mm1", "title": "Images, Color Models & Representation", "done": false}, {"id": "tp-mm2", "title": "Audio & Video Formats", "done": false}, {"id": "tp-mm3", "title": "Compression (Huffman, LZW, JPEG, MPEG)", "done": false}, {"id": "tp-mm4", "title": "حل مسائل الضغط وامتحانات سابقة", "done": false}]}, {"id": "ex-sw", "subject": "Software", "arName": "نظرية هندسة البرمجيات", "code": "04170207", "date": "2027-01-21", "time": "09:00", "duration": 120, "location": "أمام مدرج 9 - الشاطبي", "seat": "30", "topics": [{"id": "tp-sw1", "title": "SDLC, Process Models & Agile", "done": false}, {"id": "tp-sw2", "title": "Requirements & UML Diagrams", "done": false}, {"id": "tp-sw3", "title": "Design Patterns, Architecture & Testing", "done": false}, {"id": "tp-sw4", "title": "مراجعة شاملة وحل امتحانات سابقة", "done": false}]}], "sessions": []});

  let state = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.tasks) && Array.isArray(saved.exams)) {
        return { ...saved, sessions: Array.isArray(saved.sessions) ? saved.sessions : [] };
      }
    } catch {}
    return defaultState();
  })();

  let currentTab = 'today';
  let selectedDate = todayIso();
  let selectedFilter = 'all';

  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const markEdited = () => { state.isSample = false; save(); };

  let toastTimer = null;
  const toast = (msg) => {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  };

  // Theme toggle
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  });

  // Tabs
  const switchTab = (tab) => {
    currentTab = tab;
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(`view-${tab}`).classList.remove('hidden');
    document.querySelectorAll('.tab-trigger').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    if (tab === 'sync') {
      document.getElementById('instinctSummaryPreview').value = buildInstinctSummary();
      refreshGCalUi();
    }
    if (tab === 'study') renderStudy();
  };
  document.querySelectorAll('.tab-trigger').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  const buildInstinctSummary = () => {
    const t = todayIso();
    const todays = state.tasks.filter(x => x.date === t).sort((a, b) => a.start.localeCompare(b.start));
    const exams = [...state.exams].filter(e => diffDays(t, e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    const lines = [`ملخص جدولي من مُنظّم (${formatArabicDate(t)}):`, ''];
    if (todays.length) {
      lines.push('مهام اليوم:');
      todays.forEach(x => lines.push(`${x.done ? '✓' : '•'} ${formatTimeAr(x.start)} — ${x.title} (${x.duration} د)`));
    } else lines.push('مفيش مهام مسجلة اليوم.');
    if (exams.length) {
      lines.push('', 'الامتحانات القادمة:');
      exams.forEach(ex => {
        const d = diffDays(t, ex.date);
        lines.push(`• ${ex.subject} — ${ex.date} ${formatTimeAr(ex.time)} (${d === 0 ? 'النهارده' : d === 1 ? 'بكرة' : `باقي ${d} يوم`}) | جلوس ${ex.seat || '-'} | ${ex.location || ''}`);
      });
    }
    lines.push('', 'يا Instinct، راجع المواعيد على Google Calendar وفكرني قبل كل امتحان أو جلسة مذاكرة بـ 30 دقيقة.');
    return lines.join('\n');
  };

  // Renderers
  const renderToday = () => {
    document.getElementById('headerDate').textContent = formatArabicDate(todayIso());
    document.getElementById('selectedDateInput').value = selectedDate;
    document.getElementById('sampleBadge').classList.toggle('hidden', !state.isSample);

    const all = state.tasks.filter(t => t.date === selectedDate).sort((a, b) => a.start.localeCompare(b.start));
    const done = all.filter(t => t.done).length;
    const pct = all.length ? Math.round((done / all.length) * 100) : 0;
    const studyMin = all.filter(t => t.category === 'study').reduce((s, t) => s + Number(t.duration || 0), 0);

    document.getElementById('todayDoneCount').textContent = done;
    document.getElementById('todayTotalCount').textContent = all.length;
    document.getElementById('todayPercent').textContent = `${pct}%`;
    document.getElementById('todayProgressBar').style.width = `${pct}%`;
    document.getElementById('todayRing').style.strokeDashoffset = (163.36 * (1 - pct / 100)).toFixed(2);
    document.getElementById('todayMinutesText').textContent = studyMin ? `مخطط مذاكرة: ${studyMin} دقيقة` : 'أضف جلسة مذاكرة أو وزّعها من الامتحانات';

    const next = state.exams.map(e => ({ ...e, left: diffDays(todayIso(), e.date) })).filter(e => e.left >= 0).sort((a, b) => a.left - b.left)[0];
    const nextBox = document.getElementById('nextExamBox');
    nextBox.innerHTML = next
      ? `<div class="row-between"><strong>${esc(next.subject)}</strong><span class="badge" style="color:${next.left <= 2 ? 'var(--error)' : 'var(--warning)'};background:color-mix(in srgb,${next.left <= 2 ? 'var(--error)' : 'var(--warning)'} 14%,transparent)">${next.left === 0 ? 'النهارده' : next.left === 1 ? 'بكرة' : `باقي ${next.left} يوم`}</span></div><div class="small muted tabular">${next.date} • ${formatTimeAr(next.time)}</div>`
      : `<div class="small muted">مفيش امتحانات قريبة</div>`;

    const filtered = selectedFilter === 'all' ? all : all.filter(t => t.category === selectedFilter);
    const list = document.getElementById('todayList');
    if (!filtered.length) {
      list.innerHTML = `<div class="card-dashed"><strong>مفيش مهام في اليوم ده</strong><p class="small muted">اضغط "+ إضافة" لإضافة جلسة مذاكرة أو موعد.</p></div>`;
      return;
    }
    list.innerHTML = filtered.map(task => {
      const m = CATEGORY_META[task.category] || CATEGORY_META.study;
      const gcal = buildGCalUrl({ title: `${m.label}: ${task.title}`, date: task.date, start: task.start, duration: task.duration, details: task.notes || task.subject || '' });
      return `
        <article class="task-item ${task.done ? 'done' : ''}">
          <button type="button" class="check-btn ${task.done ? 'checked' : ''}" data-action="toggle-task" data-id="${task.id}" aria-label="تحديد كمكتمل">${task.done ? '✓' : ''}</button>
          <div class="task-body">
            <div class="task-head">
              <h3 class="task-title">${esc(task.title)}</h3>
              <span class="badge" style="color:${m.color};background:color-mix(in srgb,${m.color} 14%,transparent)">${m.label}</span>
            </div>
            <div class="task-meta tabular">
              <span>${formatTimeAr(task.start)} – ${formatTimeAr(addMinutesToTime(task.start, task.duration))}</span>
              <span>(${task.duration} د)</span>
              ${task.subject ? `<span>• ${esc(task.subject)}</span>` : ''}
            </div>
            ${task.notes ? `<p class="task-notes">${esc(task.notes)}</p>` : ''}
            <div class="task-actions">
              <a href="${gcal}" target="_blank" rel="noopener" class="btn btn-sm btn-link">+ Google Calendar</a>
              <button type="button" class="btn btn-sm" data-action="edit-task" data-id="${task.id}">تعديل</button>
              <button type="button" class="btn btn-sm btn-danger" data-action="delete-task" data-id="${task.id}">حذف</button>
            </div>
          </div>
        </article>`;
    }).join('');
  };

  const renderExams = () => {
    const sorted = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));
    const el = document.getElementById('examsList');
    if (!sorted.length) {
      el.innerHTML = `<div class="card-dashed" style="grid-column:1/-1;"><strong>مفيش امتحانات مضافة لسه</strong><p class="small muted">ابعتلي موادك ومواعيدك أو اضغط "+ امتحان".</p></div>`;
      return;
    }
    el.innerHTML = sorted.map(ex => {
      const left = diffDays(todayIso(), ex.date);
      const badge = left < 0 ? 'انتهى' : left === 0 ? 'النهارده!' : left === 1 ? 'بكرة!' : `باقي ${left} يوم`;
      const color = left < 0 ? 'var(--muted)' : left <= 2 ? 'var(--error)' : left <= 6 ? 'var(--warning)' : 'var(--success)';
      const done = ex.topics.filter(t => t.done).length;
      const pct = ex.topics.length ? Math.round((done / ex.topics.length) * 100) : 0;
      const gcal = buildGCalUrl({ title: `امتحان: ${ex.subject}`, date: ex.date, start: ex.time, duration: ex.duration, location: ex.location || '', details: `الكود: ${ex.code || ''}\nرقم الجلوس: ${ex.seat || '-'}\nالمكان: ${ex.location || '-'}\n\n` + ex.topics.map(t => `${t.done ? '✓' : '•'} ${t.title}`).join('\n') });
      return `
        <article class="card stack" style="gap:10px;">
          <div class="row-between" style="align-items:flex-start;">
            <div>
              <h3 style="margin:0; font-size:1rem;">${esc(ex.subject)}</h3>
              <div class="small muted tabular">${ex.date} • ${formatTimeAr(ex.time)} (${ex.duration} د)</div>
              ${ex.arName ? `<div class="small muted">${esc(ex.arName)}${ex.code ? ' (' + esc(ex.code) + ')' : ''}</div>` : ''}${ex.location || ex.seat ? `<div class="small muted">${ex.seat ? 'جلوس: ' + esc(ex.seat) + ' • ' : ''}${esc(ex.location || '')}</div>` : ''}
            </div>
            <span class="badge" style="color:${color};background:color-mix(in srgb,${color} 14%,transparent)">${badge}</span>
          </div>
          <div>
            <div class="row-between small"><span class="muted">الجاهزية</span><strong class="tabular">${done}/${ex.topics.length} (${pct}%)</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="topic-list">
            ${ex.topics.map(tp => `
              <button type="button" class="topic-btn ${tp.done ? 'checked' : ''}" data-action="toggle-topic" data-exam-id="${ex.id}" data-topic-id="${tp.id}">
                <span class="mini-check">${tp.done ? '✓' : ''}</span>
                <span class="label">${esc(tp.title)}</span>
              </button>`).join('')}
          </div>
          <div class="row" style="border-top:1px solid var(--border); padding-top:10px;">
            <a href="${gcal}" target="_blank" rel="noopener" class="btn btn-sm btn-link">+ Google Calendar</a>
            <button type="button" class="btn btn-sm" data-action="edit-exam" data-id="${ex.id}">تعديل</button>
            <button type="button" class="btn btn-sm btn-danger" data-action="delete-exam" data-id="${ex.id}">حذف</button>
          </div>
        </article>`;
    }).join('');
  };

  const renderStudy = () => {
    const subs = [...new Set([...state.exams.map(e => e.subject), ...state.tasks.map(t => t.subject).filter(Boolean)])];
    const list = subs.length ? subs : ['مذاكرة عامة'];
    const sel = document.getElementById('timerSubjectSelect');
    const prev = sel.value;
    sel.innerHTML = list.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    if (list.includes(prev)) sel.value = prev;

    const t = todayIso();
    const todayMins = state.sessions.filter(s => s.date === t).reduce((a, b) => a + b.minutes, 0);
    const weekMins = state.sessions.filter(s => diffDays(s.date, t) >= 0 && diffDays(s.date, t) < 7).reduce((a, b) => a + b.minutes, 0);
    document.getElementById('statTodayMinutes').textContent = `${todayMins} د`;
    document.getElementById('statWeekMinutes').textContent = `${(weekMins / 60).toFixed(1).replace(/\.0$/, '')} س`;

    document.getElementById('subjectsProgressList').innerHTML = state.exams.length
      ? state.exams.map(ex => {
          const done = ex.topics.filter(tp => tp.done).length;
          const pct = ex.topics.length ? Math.round((done / ex.topics.length) * 100) : 0;
          return `<div><div class="row-between small"><strong>${esc(ex.subject)}</strong><span class="muted tabular">${pct}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>`;
        }).join('')
      : `<div class="small muted">أضف مواد الامتحانات لمتابعة التقدم.</div>`;

    const recent = [...state.sessions].reverse().slice(0, 5);
    document.getElementById('recentSessionsList').innerHTML = recent.length
      ? recent.map(s => `<div class="session-row"><strong>${esc(s.subject)}</strong><span class="muted tabular">${s.minutes} د • ${s.date}</span></div>`).join('')
      : `<div class="small muted">لسه مفيش جلسات مسجلة.</div>`;
  };

  const renderAll = () => {
    renderToday();
    renderExams();
    renderStudy();
    if (currentTab === 'sync') document.getElementById('instinctSummaryPreview').value = buildInstinctSummary();
  };

  // Pomodoro
  const CIRC = 527.79;
  let presetMin = 25, totalSec = 1500, remainSec = 1500, timer = null;
  const updateTimer = () => {
    document.getElementById('timerDisplay').textContent = `${String(Math.floor(remainSec / 60)).padStart(2, '0')}:${String(remainSec % 60).padStart(2, '0')}`;
    document.getElementById('timerRing').style.strokeDashoffset = (CIRC * (1 - remainSec / totalSec)).toFixed(2);
  };
  const stopTimer = () => { clearInterval(timer); timer = null; document.getElementById('timerToggleBtn').textContent = 'ابدأ'; };
  const logSession = (min) => {
    if (presetMin === 5) return toast('الاستراحة خلصت!');
    const subject = document.getElementById('timerSubjectSelect').value || 'مذاكرة عامة';
    state.sessions.push({ id: createId(), subject, minutes: min, date: todayIso() });
    markEdited(); renderStudy(); toast(`اتسجّلت ${min} دقيقة ${subject}`);
  };
  document.getElementById('timerToggleBtn').addEventListener('click', () => {
    if (timer) { stopTimer(); document.getElementById('timerModeLabel').textContent = 'متوقف مؤقتاً'; return; }
    document.getElementById('timerToggleBtn').textContent = 'إيقاف مؤقت';
    document.getElementById('timerModeLabel').textContent = presetMin === 5 ? 'استراحة قصيرة' : 'تركيز شغال';
    timer = setInterval(() => {
      remainSec--; updateTimer();
      if (remainSec <= 0) { stopTimer(); logSession(presetMin); remainSec = totalSec; updateTimer(); }
    }, 1000);
  });
  document.getElementById('timerResetBtn').addEventListener('click', () => { stopTimer(); remainSec = totalSec; updateTimer(); });
  document.getElementById('timerLogNowBtn').addEventListener('click', () => {
    const mins = Math.max(1, Math.round((totalSec - remainSec) / 60) || presetMin);
    stopTimer(); logSession(mins); remainSec = totalSec; updateTimer();
  });
  document.querySelectorAll('.preset-btn').forEach(btn => btn.addEventListener('click', () => {
    stopTimer(); presetMin = Number(btn.dataset.preset); totalSec = presetMin * 60; remainSec = totalSec;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active');
    updateTimer();
  }));

  // Modals
  const openModal = id => document.getElementById(id).classList.remove('hidden');
  const closeModal = id => document.getElementById(id).classList.add('hidden');
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', e => { if (e.target === bd) closeModal(bd.id); }));

  document.getElementById('openAddModalBtn').addEventListener('click', () => {
    document.getElementById('taskForm').reset();
    document.getElementById('taskId').value = '';
    document.getElementById('taskDate').value = selectedDate;
    document.getElementById('taskStart').value = '16:00';
    document.getElementById('taskDuration').value = '60';
    document.getElementById('taskModalTitle').textContent = 'إضافة مهمة / جلسة';
    openModal('taskModal');
  });

  document.getElementById('taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('taskId').value;
    const item = {
      id: id || createId(),
      title: document.getElementById('taskTitle').value.trim(),
      category: document.getElementById('taskCategory').value,
      subject: document.getElementById('taskSubject').value.trim(),
      date: document.getElementById('taskDate').value,
      start: document.getElementById('taskStart').value,
      duration: Number(document.getElementById('taskDuration').value) || 60,
      notes: document.getElementById('taskNotes').value.trim(),
      done: false
    };
    if (id) {
      const i = state.tasks.findIndex(x => x.id === id);
      if (i >= 0) { item.done = state.tasks[i].done; state.tasks[i] = item; }
    } else state.tasks.push(item);
    selectedDate = item.date;
    markEdited(); closeModal('taskModal'); renderAll(); toast(id ? 'تم التعديل' : 'تمت الإضافة');
  });

  document.getElementById('openAddExamBtn').addEventListener('click', () => {
    document.getElementById('examForm').reset();
    document.getElementById('examId').value = '';
    document.getElementById('examDate').value = addDaysIso(todayIso(), 5);
    document.getElementById('examTime').value = '09:00';
    document.getElementById('examDuration').value = '120';
    document.getElementById('examModalTitle').textContent = 'إضافة امتحان';
    openModal('examModal');
  });

  document.getElementById('examForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('examId').value;
    const existing = id ? state.exams.find(x => x.id === id) : null;
    const topics = document.getElementById('examTopics').value.split('\n').map(l => l.trim()).filter(Boolean)
      .map(title => ({ id: existing?.topics.find(t => t.title === title)?.id || createId(), title, done: existing?.topics.find(t => t.title === title)?.done || false }));
    const payload = {
      id: id || createId(),
      subject: document.getElementById('examSubject').value.trim(),
      date: document.getElementById('examDate').value,
      time: document.getElementById('examTime').value,
      duration: Number(document.getElementById('examDuration').value) || 120,
      location: document.getElementById('examLocation').value.trim(),
      topics
    };
    if (existing) state.exams[state.exams.findIndex(x => x.id === id)] = payload;
    else state.exams.push(payload);
    markEdited(); closeModal('examModal'); renderAll(); toast('تم حفظ الامتحان');
  });

  document.getElementById('openAutoPlanBtn').addEventListener('click', () => {
    const up = state.exams.filter(ex => diffDays(todayIso(), ex.date) > 0);
    if (!up.length) return toast('أضف امتحان تاريخه بعد النهارده الأول');
    document.getElementById('planExamSelect').innerHTML =
      `<option value="__ALL__">كل الامتحانات القادمة (${up.length})</option>` +
      up.map(e => `<option value="${e.id}">${esc(e.subject)} — ${e.date}</option>`).join('');
    openModal('autoPlanModal');
  });

  document.getElementById('autoPlanForm').addEventListener('submit', e => {
    e.preventDefault();
    const choice = document.getElementById('planExamSelect').value;
    const start0 = document.getElementById('planStartTime').value || '17:00';
    const dur = Number(document.getElementById('planBlockMinutes').value) || 60;
    const t = todayIso();
    const targets = choice === '__ALL__' ? state.exams.filter(x => diffDays(t, x.date) > 0) : state.exams.filter(x => x.id === choice);
    const counters = {};
    let count = 0;
    targets.forEach(ex => {
      const days = Math.max(1, diffDays(t, ex.date));
      const todo = ex.topics.filter(tp => !tp.done);
      todo.forEach((tp, idx) => {
        const offset = Math.min(days - 1, Math.floor((idx * days) / todo.length));
        const d = addDaysIso(t, offset);
        const slot = counters[d] || 0; counters[d] = slot + 1;
        const title = `مذاكرة ${ex.subject}: ${tp.title}`;
        if (!state.tasks.some(x => x.date === d && x.title === title)) {
          state.tasks.push({ id: createId(), title, category: 'study', subject: ex.subject, date: d, start: addMinutesToTime(start0, slot * (dur + 15)), duration: dur, done: false, notes: `تحضير لامتحان ${ex.subject}` });
          count++;
        }
      });
    });
    markEdited(); closeModal('autoPlanModal'); switchTab('today'); renderAll();
    toast(count ? `اتولّدت ${count} جلسة مذاكرة` : 'الدروس متوزعة بالفعل');
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const { action, id, examId, topicId } = b.dataset;
    if (action === 'toggle-task') { const x = state.tasks.find(t => t.id === id); if (x) { x.done = !x.done; markEdited(); renderAll(); } }
    if (action === 'delete-task') { state.tasks = state.tasks.filter(t => t.id !== id); markEdited(); renderAll(); toast('اتحذفت المهمة'); }
    if (action === 'edit-task') {
      const x = state.tasks.find(t => t.id === id); if (!x) return;
      document.getElementById('taskId').value = x.id;
      document.getElementById('taskTitle').value = x.title;
      document.getElementById('taskCategory').value = x.category;
      document.getElementById('taskSubject').value = x.subject || '';
      document.getElementById('taskDate').value = x.date;
      document.getElementById('taskStart').value = x.start;
      document.getElementById('taskDuration').value = x.duration;
      document.getElementById('taskNotes').value = x.notes || '';
      document.getElementById('taskModalTitle').textContent = 'تعديل المهمة';
      openModal('taskModal');
    }
    if (action === 'toggle-topic') { const ex = state.exams.find(x => x.id === examId); const tp = ex?.topics.find(t => t.id === topicId); if (tp) { tp.done = !tp.done; markEdited(); renderAll(); } }
    if (action === 'delete-exam') { state.exams = state.exams.filter(x => x.id !== id); markEdited(); renderAll(); toast('اتحذف الامتحان'); }
    if (action === 'edit-exam') {
      const ex = state.exams.find(x => x.id === id); if (!ex) return;
      document.getElementById('examId').value = ex.id;
      document.getElementById('examSubject').value = ex.subject;
      document.getElementById('examDate').value = ex.date;
      document.getElementById('examTime').value = ex.time;
      document.getElementById('examDuration').value = ex.duration;
      document.getElementById('examLocation').value = ex.location || '';
      document.getElementById('examTopics').value = ex.topics.map(t => t.title).join('\n');
      document.getElementById('examModalTitle').textContent = 'تعديل الامتحان';
      openModal('examModal');
    }
  });

  // Filters & Dates
  document.getElementById('prevDayBtn').addEventListener('click', () => { selectedDate = addDaysIso(selectedDate, -1); renderToday(); });
  document.getElementById('nextDayBtn').addEventListener('click', () => { selectedDate = addDaysIso(selectedDate, 1); renderToday(); });
  document.getElementById('todayBtn').addEventListener('click', () => { selectedDate = todayIso(); renderToday(); });
  document.getElementById('selectedDateInput').addEventListener('change', e => { if (e.target.value) { selectedDate = e.target.value; renderToday(); } });
  document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    selectedFilter = c.dataset.cat;
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    renderToday();
  }));

  // ICS & Backup
  const download = (content, name, mime) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const escIcs = (s = '') => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  document.getElementById('exportIcsBtn').addEventListener('click', () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Munazzam//AR', 'X-WR-CALNAME:مُنظّم'];
    const push = (uid, title, date, start, dur, desc, loc) => {
      const end = addMinutesToTime(start, dur);
      const endDate = end < start ? addDaysIso(date, 1) : date;
      lines.push('BEGIN:VEVENT', `UID:${uid}@munazzam`, `DTSTAMP:${stamp}`, `DTSTART:${toGCalDT(date, start)}`, `DTEND:${toGCalDT(endDate, end)}`, `SUMMARY:${escIcs(title)}`, desc ? `DESCRIPTION:${escIcs(desc)}` : '', loc ? `LOCATION:${escIcs(loc)}` : '', 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${escIcs(title)}`, 'END:VALARM', 'END:VEVENT');
    };
    state.tasks.forEach(t => push(`t-${t.id}`, t.title, t.date, t.start, t.duration, t.notes || t.subject || '', ''));
    state.exams.forEach(e => push(`e-${e.id}`, `امتحان: ${e.subject}`, e.date, e.time, e.duration, e.topics.map(x => `• ${x.title}`).join('\n'), e.location || ''));
    lines.push('END:VCALENDAR');
    download(lines.filter(Boolean).join('\r\n'), 'munazzam-schedule.ics', 'text/calendar;charset=utf-8');
    toast('اتنزل ملف .ics — ارفعه في Google Calendar');
  });

  document.getElementById('importIcsInput').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const blocks = String(r.result || '').replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1);
      let added = 0;
      blocks.forEach(b => {
        const g = n => (b.match(new RegExp(`^${n}(?:;[^:]*)?:(.*)$`, 'm'))?.[1] || '').trim();
        const title = g('SUMMARY').replace(/\\,/g, ',').replace(/\\n/g, '\n');
        const m = g('DTSTART').replace(/Z$/, '').match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
        if (!title || !m) return;
        const date = `${m[1]}-${m[2]}-${m[3]}`, start = m[4] ? `${m[4]}:${m[5]}` : '09:00';
        if (!state.tasks.some(x => x.title === title && x.date === date && x.start === start)) {
          state.tasks.push({ id: createId(), title, category: /امتحان|exam/i.test(title) ? 'exam' : 'study', subject: '', date, start, duration: 60, done: false, notes: '' });
          added++;
        }
      });
      if (added) { markEdited(); renderAll(); toast(`تم استيراد ${added} موعد`); } else toast('مفيش مواعيد جديدة');
    };
    r.readAsText(f); e.target.value = '';
  });

  const shareInstinct = async () => {
    const text = buildInstinctSummary();
    if (navigator.share) { try { await navigator.share({ title: 'جدولي من مُنظّم', text }); return; } catch {} }
    try { await navigator.clipboard.writeText(text); toast('اتنسخ الملخص لـ Instinct'); } catch { switchTab('sync'); }
  };
  document.getElementById('shareInstinctTopBtn').addEventListener('click', shareInstinct);
  document.getElementById('nativeShareBtn').addEventListener('click', shareInstinct);
  document.getElementById('copyInstinctBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(buildInstinctSummary()); toast('اتنسخ الملخص لـ Instinct'); } catch { document.getElementById('instinctSummaryPreview').select(); }
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => download(JSON.stringify(state, null, 2), 'munazzam-backup.json', 'application/json'));
  document.getElementById('importJsonInput').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { const p = JSON.parse(String(r.result)); if (Array.isArray(p.tasks) && Array.isArray(p.exams)) { state = p; save(); renderAll(); toast('تمت الاستعادة'); } }
      catch { toast('ملف غير صالح'); }
    };
    r.readAsText(f); e.target.value = '';
  });
  document.getElementById('clearDataBtn').addEventListener('click', () => { state = { isSample: false, tasks: [], exams: [], sessions: [] }; save(); renderAll(); toast('تم مسح البيانات'); });

  // Live Google Calendar OAuth UI
  const refreshGCalUi = () => {
    const connected = window.MunazzamGCal.isConnected();
    document.getElementById('gcalClientIdInput').value = window.MunazzamGCal.getClientId();
    document.getElementById('gcalStatusBadge').textContent = connected ? 'متصل ✓' : 'غير متصل';
    document.getElementById('gcalDisconnectBtn').classList.toggle('hidden', !connected);
  };
  document.getElementById('gcalSaveClientBtn').addEventListener('click', () => {
    window.MunazzamGCal.setClientId(document.getElementById('gcalClientIdInput').value);
    toast('تم حفظ Client ID');
  });
  document.getElementById('gcalConnectBtn').addEventListener('click', async () => {
    try {
      window.MunazzamGCal.setClientId(document.getElementById('gcalClientIdInput').value);
      await window.MunazzamGCal.signIn();
      refreshGCalUi();
      toast('تم تسجيل الدخول بـ Google بنجاح!');
    } catch (err) { toast(err.message); }
  });
  document.getElementById('gcalSyncNowBtn').addEventListener('click', async () => {
    try {
      const res = await window.MunazzamGCal.syncAll(state);
      let pulledAdded = 0;
      res.pulled.forEach(p => {
        if (!state.tasks.some(t => t.title === p.title && t.date === p.date && t.start === p.start)) {
          state.tasks.push({ id: createId(), ...p, category: 'study', subject: '', done: false });
          pulledAdded++;
        }
      });
      if (pulledAdded) { markEdited(); renderAll(); }
      toast(`تم رفع ${res.pushed} موعد وسحب ${pulledAdded} موعد جديد!`);
    } catch (err) { toast(err.message); }
  });
  document.getElementById('gcalDisconnectBtn').addEventListener('click', () => {
    window.MunazzamGCal.signOut();
    refreshGCalUi();
    toast('تم قطع الاتصال');
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  renderAll();
  updateTimer();
})();
