const fs = require('fs');
const path = require('path');

const IS_VERCEL = Boolean(process.env.VERCEL);
const LOCAL_DATA_DIR = path.join(__dirname, '..', 'data');
const WRITABLE_DIR = IS_VERCEL ? '/tmp/chatbot-toan8-data' : LOCAL_DATA_DIR;

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

let sqliteDb = null;
try {
  // Node 22.5+ built-in sqlite; older Vercel Node runtimes (18/20/22 without flag) will throw here
  const { DatabaseSync } = require('node:sqlite');
  ensureDir(WRITABLE_DIR);
  const dbPath = path.join(WRITABLE_DIR, 'mathbot.db');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec(`
    PRAGMA journal_mode = ${IS_VERCEL ? 'DELETE' : 'WAL'};
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      class_name TEXT NOT NULL,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS topic_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      topic_id TEXT NOT NULL,
      diagnostic_done INTEGER DEFAULT 0,
      diagnostic_score INTEGER DEFAULT 0,
      diagnostic_total INTEGER DEFAULT 0,
      current_level INTEGER DEFAULT 1,
      streak INTEGER DEFAULT 0,
      total_attempts INTEGER DEFAULT 0,
      correct_attempts INTEGER DEFAULT 0,
      error_counts_json TEXT DEFAULT '{}',
      roadmap_json TEXT DEFAULT '[]',
      updated_at TEXT NOT NULL,
      UNIQUE(student_id, topic_id),
      FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      topic_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      question_id TEXT NOT NULL,
      level INTEGER NOT NULL,
      question_prompt TEXT NOT NULL,
      student_answer TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      error_tag TEXT DEFAULT '',
      ai_feedback TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      topic_id TEXT DEFAULT '',
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      meta_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL,
      FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS teacher_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
} catch {
  sqliteDb = null;
}

// ================= JSON FALLBACK STORE (Vercel Node 18/20/read-only safe) =================
const JSON_STORE_PATH = path.join(WRITABLE_DIR, 'mathbot-store.json');
let memStore = null;

function createEmptyStore() {
  return {
    seq: { students: 0, topic_progress: 0, attempts: 0, chat_messages: 0, teacher_notes: 0 },
    students: [],
    topic_progress: [],
    attempts: [],
    chat_messages: [],
    teacher_notes: [],
    settings: {
      teacher_pin: process.env.TEACHER_PIN || 'giaovien8',
      gemini_api_key: process.env.GEMINI_API_KEY || ''
    }
  };
}

function loadJsonStore() {
  if (memStore) return memStore;
  try {
    ensureDir(WRITABLE_DIR);
    if (fs.existsSync(JSON_STORE_PATH)) {
      memStore = JSON.parse(fs.readFileSync(JSON_STORE_PATH, 'utf8'));
      return memStore;
    }
  } catch {
    // Ignore read errors and start fresh in memory
  }
  memStore = createEmptyStore();
  seedJsonStoreIfEmpty(memStore);
  saveJsonStore();
  return memStore;
}

function saveJsonStore() {
  if (!memStore) return;
  try {
    ensureDir(WRITABLE_DIR);
    fs.writeFileSync(JSON_STORE_PATH, JSON.stringify(memStore), 'utf8');
  } catch {
    // Memory state remains valid even if disk is unavailable
  }
}

function buildSeedRecords() {
  const now = new Date();
  const isoAgo = (hours) => new Date(now.getTime() - hours * 3600 * 1000).toISOString();

  return {
    students: [
      { student_code: '8A01', name: 'Nguyễn Minh Anh', class_name: '8A1', is_demo: 1, created_at: isoAgo(72), last_active_at: isoAgo(2) },
      { student_code: '8A02', name: 'Trần Quốc Bảo', class_name: '8A1', is_demo: 1, created_at: isoAgo(60), last_active_at: isoAgo(5) },
      { student_code: '8A03', name: 'Lê Thảo Vy', class_name: '8A2', is_demo: 1, created_at: isoAgo(48), last_active_at: isoAgo(1) }
    ],
    progress: [
      {
        studentIdx: 0,
        topic_id: 'ch2_t1',
        diagnostic_done: 1,
        diagnostic_score: 4,
        diagnostic_total: 5,
        current_level: 3,
        streak: 2,
        total_attempts: 11,
        correct_attempts: 9,
        error_counts_json: JSON.stringify({ 'Quên hệ số 2ab': 1, 'Sai dấu lập phương': 1 }),
        roadmap_json: JSON.stringify([
          { stage: 1, title: 'Nắm vững 7 hằng đẳng thức cơ bản', status: 'done', detail: 'Đạt 100% câu Nhận biết' },
          { stage: 2, title: 'Khắc phục lỗi sai hệ số 2ab & dấu trừ', status: 'done', detail: 'Hoàn thành 4/4 bài sửa lỗi' },
          { stage: 3, title: 'Rút gọn & tính giá trị biểu thức (Vận dụng)', status: 'in_progress', detail: 'Đang ở Mức 3 - Khá' },
          { stage: 4, title: 'Tìm GTNN / GTLN bằng hằng đẳng thức', status: 'pending', detail: 'Mở khóa khi đạt chuỗi 2 câu Mức 3' }
        ]),
        updated_at: isoAgo(2)
      },
      {
        studentIdx: 1,
        topic_id: 'ch2_t1',
        diagnostic_done: 1,
        diagnostic_score: 2,
        diagnostic_total: 5,
        current_level: 1,
        streak: 0,
        total_attempts: 9,
        correct_attempts: 4,
        error_counts_json: JSON.stringify({ 'Quên hệ số 2ab': 3, 'Nhầm (a-b)^2 = a^2 - b^2': 2 }),
        roadmap_json: JSON.stringify([
          { stage: 1, title: 'Ôn lại công thức (a+b)^2 và (a-b)^2', status: 'in_progress', detail: 'Cần củng cố Mức 1 (Cơ bản)' },
          { stage: 2, title: 'Phân biệt (a-b)^2 với a^2 - b^2', status: 'pending', detail: 'Luyện tập sửa lỗi sai trọng tâm' },
          { stage: 3, title: 'Khai triển hằng đẳng thức bậc 3', status: 'pending', detail: 'Mức 2 - Trung bình' },
          { stage: 4, title: 'Vận dụng tính nhanh & tìm x', status: 'pending', detail: 'Mức 3 - Khá' }
        ]),
        updated_at: isoAgo(5)
      },
      {
        studentIdx: 1,
        topic_id: 'ch7_t1',
        diagnostic_done: 1,
        diagnostic_score: 3,
        diagnostic_total: 5,
        current_level: 2,
        streak: 1,
        total_attempts: 7,
        correct_attempts: 5,
        error_counts_json: JSON.stringify({ 'Quên đổi dấu khi chuyển vế': 2 }),
        roadmap_json: JSON.stringify([
          { stage: 1, title: 'Giải phương trình ax + b = 0', status: 'done', detail: 'Đã nắm vững quy tắc cơ bản' },
          { stage: 2, title: 'Quy tắc chuyển vế đổi dấu & bỏ ngoặc', status: 'in_progress', detail: 'Đang luyện Mức 2 - Trung bình' },
          { stage: 3, title: 'Phương trình đưa về dạng bậc nhất', status: 'pending', detail: 'Mức 3 - Khá' },
          { stage: 4, title: 'Giải bài toán bằng cách lập phương trình', status: 'pending', detail: 'Mức 4 - Vận dụng cao' }
        ]),
        updated_at: isoAgo(6)
      },
      {
        studentIdx: 2,
        topic_id: 'ch4_t1',
        diagnostic_done: 1,
        diagnostic_score: 5,
        diagnostic_total: 5,
        current_level: 4,
        streak: 3,
        total_attempts: 10,
        correct_attempts: 9,
        error_counts_json: JSON.stringify({ 'Nhầm tỉ số đường phân giác': 1 }),
        roadmap_json: JSON.stringify([
          { stage: 1, title: 'Định lí Thalès thuận và đảo', status: 'done', detail: 'Hoàn thành xuất sắc' },
          { stage: 2, title: 'Đường trung bình của tam giác', status: 'done', detail: 'Hoàn thành xuất sắc' },
          { stage: 3, title: 'Tính chất đường phân giác', status: 'done', detail: 'Đạt Mức 3' },
          { stage: 4, title: 'Bài toán tổng hợp Thalès & tỉ số diện tích', status: 'in_progress', detail: 'Đang chinh phục Mức 4 - Giỏi' }
        ]),
        updated_at: isoAgo(1)
      }
    ],
    attempts: [
      {
        studentIdx: 1,
        topic_id: 'ch2_t1',
        mode: 'diagnostic',
        question_id: 'ch2_t1_q2',
        level: 1,
        question_prompt: 'Khai triển $(x - 3)^2$ ta được:',
        student_answer: '$x^2 - 9$',
        correct_answer: '$x^2 - 6x + 9$',
        is_correct: 0,
        error_tag: 'Nhầm (a-b)^2 = a^2 - b^2',
        ai_feedback: 'Em đã nhầm $(a-b)^2$ với hiệu hai bình phương $a^2 - b^2$. Cần nhớ $(x-3)^2 = x^2 - 2\\cdot x\\cdot 3 + 3^2 = x^2 - 6x + 9$.',
        created_at: isoAgo(6)
      },
      {
        studentIdx: 1,
        topic_id: 'ch2_t1',
        mode: 'practice',
        question_id: 'ch2_t1_q3',
        level: 1,
        question_prompt: 'Khai triển $(2x + 1)^2$:',
        student_answer: '$4x^2 + 2x + 1$',
        correct_answer: '$4x^2 + 4x + 1$',
        is_correct: 0,
        error_tag: 'Quên hệ số 2ab',
        ai_feedback: 'Hệ số của $x$ phải là $2\\cdot(2x)\\cdot 1 = 4x$, em thiếu nhân $2$.',
        created_at: isoAgo(5)
      },
      {
        studentIdx: 0,
        topic_id: 'ch2_t1',
        mode: 'practice',
        question_id: 'ch2_t1_q6',
        level: 3,
        question_prompt: 'Rút gọn $(x+2)^2 - (x-2)^2$:',
        student_answer: '$8x$',
        correct_answer: '$8x$',
        is_correct: 1,
        error_tag: '',
        ai_feedback: 'Chính xác! Áp dụng hiệu hai bình phương rất nhanh.',
        created_at: isoAgo(2)
      },
      {
        studentIdx: 2,
        topic_id: 'ch4_t1',
        mode: 'practice',
        question_id: 'ch4_t1_q6',
        level: 4,
        question_prompt: 'Cho $\\triangle ABC$ có phân giác $AD$, $AB=6$, $AC=9$, $BC=10$. Tính $BD$:',
        student_answer: '4',
        correct_answer: '4',
        is_correct: 1,
        error_tag: '',
        ai_feedback: 'Xuất sắc! Tỉ số $BD/DC = 6/9 = 2/3$ suy ra $BD = 4$.',
        created_at: isoAgo(1)
      }
    ],
    notes: [
      {
        studentIdx: 1,
        note: 'Em Bảo cần luyện thêm 5 bài về hằng đẳng thức (a ± b)^2 trước khi chuyển sang bậc 3.',
        created_at: isoAgo(4)
      }
    ]
  };
}

function seedJsonStoreIfEmpty(store) {
  if (store.students.length > 0) return;
  const seed = buildSeedRecords();
  const ids = seed.students.map((s) => {
    store.seq.students += 1;
    const row = { id: store.seq.students, ...s };
    store.students.push(row);
    return row.id;
  });
  for (const p of seed.progress) {
    store.seq.topic_progress += 1;
    const { studentIdx, ...rest } = p;
    store.topic_progress.push({ id: store.seq.topic_progress, student_id: ids[studentIdx], ...rest });
  }
  for (const a of seed.attempts) {
    store.seq.attempts += 1;
    const { studentIdx, ...rest } = a;
    store.attempts.push({ id: store.seq.attempts, student_id: ids[studentIdx], ...rest });
  }
  for (const n of seed.notes) {
    store.seq.teacher_notes += 1;
    store.teacher_notes.push({
      id: store.seq.teacher_notes,
      student_id: ids[n.studentIdx],
      note: n.note,
      created_at: n.created_at
    });
  }
}

if (sqliteDb) {
  const insertSetting = sqliteDb.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  insertSetting.run('teacher_pin', process.env.TEACHER_PIN || 'giaovien8');
  insertSetting.run('gemini_api_key', process.env.GEMINI_API_KEY || '');

  const cnt = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM students').get().cnt;
  if (cnt === 0) {
    const seed = buildSeedRecords();
    const insS = sqliteDb.prepare(
      'INSERT INTO students (student_code, name, class_name, is_demo, created_at, last_active_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const ids = seed.students.map(
      (s) => insS.run(s.student_code, s.name, s.class_name, s.is_demo, s.created_at, s.last_active_at).lastInsertRowid
    );
    const insP = sqliteDb.prepare(`
      INSERT INTO topic_progress (
        student_id, topic_id, diagnostic_done, diagnostic_score, diagnostic_total,
        current_level, streak, total_attempts, correct_attempts, error_counts_json, roadmap_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of seed.progress) {
      insP.run(
        ids[p.studentIdx], p.topic_id, p.diagnostic_done, p.diagnostic_score, p.diagnostic_total,
        p.current_level, p.streak, p.total_attempts, p.correct_attempts,
        p.error_counts_json, p.roadmap_json, p.updated_at
      );
    }
    const insA = sqliteDb.prepare(`
      INSERT INTO attempts (
        student_id, topic_id, mode, question_id, level, question_prompt,
        student_answer, correct_answer, is_correct, error_tag, ai_feedback, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of seed.attempts) {
      insA.run(
        ids[a.studentIdx], a.topic_id, a.mode, a.question_id, a.level, a.question_prompt,
        a.student_answer, a.correct_answer, a.is_correct, a.error_tag, a.ai_feedback, a.created_at
      );
    }
    const insN = sqliteDb.prepare('INSERT INTO teacher_notes (student_id, note, created_at) VALUES (?, ?, ?)');
    for (const n of seed.notes) {
      insN.run(ids[n.studentIdx], n.note, n.created_at);
    }
  }
} else {
  loadJsonStore();
}

// ================= REPOSITORY API =================
function getSetting(key) {
  if (key === 'gemini_api_key' && process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  if (sqliteDb) {
    const row = sqliteDb.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : '';
  }
  const s = loadJsonStore();
  return s.settings[key] ?? '';
}

function setSetting(key, value) {
  const val = String(value ?? '');
  if (sqliteDb) {
    sqliteDb
      .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, val);
    return;
  }
  const s = loadJsonStore();
  s.settings[key] = val;
  saveJsonStore();
}

function upsertStudent({ studentCode, name, className, now }) {
  if (sqliteDb) {
    let student = sqliteDb.prepare('SELECT * FROM students WHERE student_code = ?').get(studentCode);
    if (student) {
      sqliteDb
        .prepare('UPDATE students SET name = ?, class_name = ?, last_active_at = ? WHERE id = ?')
        .run(name, className, now, student.id);
      return sqliteDb.prepare('SELECT * FROM students WHERE id = ?').get(student.id);
    }
    const info = sqliteDb
      .prepare(
        'INSERT INTO students (student_code, name, class_name, is_demo, created_at, last_active_at) VALUES (?, ?, ?, 0, ?, ?)'
      )
      .run(studentCode, name, className, now, now);
    return sqliteDb.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid);
  }
  const s = loadJsonStore();
  let student = s.students.find((x) => x.student_code === studentCode);
  if (student) {
    student.name = name;
    student.class_name = className;
    student.last_active_at = now;
  } else {
    s.seq.students += 1;
    student = {
      id: s.seq.students,
      student_code: studentCode,
      name,
      class_name: className,
      is_demo: 0,
      created_at: now,
      last_active_at: now
    };
    s.students.push(student);
  }
  saveJsonStore();
  return student;
}

function getStudentById(studentId) {
  if (sqliteDb) {
    return sqliteDb.prepare('SELECT * FROM students WHERE id = ?').get(studentId) || null;
  }
  return loadJsonStore().students.find((x) => x.id === studentId) || null;
}

function listAllStudents(orderBy = 'last_active') {
  if (sqliteDb) {
    const sql =
      orderBy === 'class_name'
        ? 'SELECT * FROM students ORDER BY class_name, name'
        : 'SELECT * FROM students ORDER BY last_active_at DESC';
    return sqliteDb.prepare(sql).all();
  }
  const rows = [...loadJsonStore().students];
  if (orderBy === 'class_name') {
    return rows.sort((a, b) => a.class_name.localeCompare(b.class_name) || a.name.localeCompare(b.name));
  }
  return rows.sort((a, b) => b.last_active_at.localeCompare(a.last_active_at));
}

function touchStudentActive(studentId, now) {
  if (sqliteDb) {
    sqliteDb.prepare('UPDATE students SET last_active_at = ? WHERE id = ?').run(now, studentId);
    return;
  }
  const s = loadJsonStore();
  const st = s.students.find((x) => x.id === studentId);
  if (st) {
    st.last_active_at = now;
    saveJsonStore();
  }
}

function deleteStudentByCode(code) {
  if (sqliteDb) {
    sqliteDb.prepare('DELETE FROM students WHERE student_code = ?').run(code);
    return;
  }
  const s = loadJsonStore();
  const target = s.students.find((x) => x.student_code === code);
  if (!target) return;
  s.students = s.students.filter((x) => x.id !== target.id);
  s.topic_progress = s.topic_progress.filter((x) => x.student_id !== target.id);
  s.attempts = s.attempts.filter((x) => x.student_id !== target.id);
  s.chat_messages = s.chat_messages.filter((x) => x.student_id !== target.id);
  s.teacher_notes = s.teacher_notes.filter((x) => x.student_id !== target.id);
  saveJsonStore();
}

function getTopicProgressRows(studentId) {
  if (sqliteDb) {
    return sqliteDb.prepare('SELECT * FROM topic_progress WHERE student_id = ?').all(studentId);
  }
  return loadJsonStore().topic_progress.filter((x) => x.student_id === studentId);
}

function getAllTopicProgressRows() {
  if (sqliteDb) {
    return sqliteDb.prepare('SELECT * FROM topic_progress').all();
  }
  return [...loadJsonStore().topic_progress];
}

function getTopicProgress(studentId, topicId) {
  if (sqliteDb) {
    return (
      sqliteDb
        .prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?')
        .get(studentId, topicId) || null
    );
  }
  return (
    loadJsonStore().topic_progress.find((x) => x.student_id === studentId && x.topic_id === topicId) || null
  );
}

function upsertTopicProgress(row) {
  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT INTO topic_progress (
          student_id, topic_id, diagnostic_done, diagnostic_score, diagnostic_total,
          current_level, streak, total_attempts, correct_attempts, error_counts_json, roadmap_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id, topic_id) DO UPDATE SET
          diagnostic_done = excluded.diagnostic_done,
          diagnostic_score = excluded.diagnostic_score,
          diagnostic_total = excluded.diagnostic_total,
          current_level = excluded.current_level,
          streak = excluded.streak,
          total_attempts = excluded.total_attempts,
          correct_attempts = excluded.correct_attempts,
          error_counts_json = excluded.error_counts_json,
          roadmap_json = excluded.roadmap_json,
          updated_at = excluded.updated_at`
      )
      .run(
        row.student_id,
        row.topic_id,
        row.diagnostic_done,
        row.diagnostic_score,
        row.diagnostic_total,
        row.current_level,
        row.streak,
        row.total_attempts,
        row.correct_attempts,
        row.error_counts_json,
        row.roadmap_json,
        row.updated_at
      );
    return;
  }
  const s = loadJsonStore();
  const idx = s.topic_progress.findIndex(
    (x) => x.student_id === row.student_id && x.topic_id === row.topic_id
  );
  if (idx >= 0) {
    s.topic_progress[idx] = { ...s.topic_progress[idx], ...row };
  } else {
    s.seq.topic_progress += 1;
    s.topic_progress.push({ id: s.seq.topic_progress, ...row });
  }
  saveJsonStore();
}

function insertAttempt(attempt) {
  if (sqliteDb) {
    sqliteDb
      .prepare(
        `INSERT INTO attempts (
          student_id, topic_id, mode, question_id, level, question_prompt,
          student_answer, correct_answer, is_correct, error_tag, ai_feedback, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        attempt.student_id,
        attempt.topic_id,
        attempt.mode,
        attempt.question_id,
        attempt.level,
        attempt.question_prompt,
        attempt.student_answer,
        attempt.correct_answer,
        attempt.is_correct,
        attempt.error_tag,
        attempt.ai_feedback,
        attempt.created_at
      );
    return;
  }
  const s = loadJsonStore();
  s.seq.attempts += 1;
  s.attempts.push({ id: s.seq.attempts, ...attempt });
  saveJsonStore();
}

function getAttemptsByStudent(studentId, limit = 25) {
  if (sqliteDb) {
    return sqliteDb
      .prepare('SELECT * FROM attempts WHERE student_id = ? ORDER BY id DESC LIMIT ?')
      .all(studentId, limit);
  }
  return loadJsonStore()
    .attempts.filter((x) => x.student_id === studentId)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit);
}

function getAllAttempts() {
  if (sqliteDb) {
    return sqliteDb.prepare('SELECT * FROM attempts ORDER BY id DESC').all();
  }
  return [...loadJsonStore().attempts].sort((a, b) => b.id - a.id);
}

function getRecentAttemptQuestionIds(studentId, topicId, limit = 12) {
  if (sqliteDb) {
    return sqliteDb
      .prepare('SELECT question_id FROM attempts WHERE student_id = ? AND topic_id = ? ORDER BY id DESC LIMIT ?')
      .all(studentId, topicId, limit)
      .map((r) => r.question_id);
  }
  return loadJsonStore()
    .attempts.filter((x) => x.student_id === studentId && x.topic_id === topicId)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit)
    .map((r) => r.question_id);
}

function getRecentMistakeTags(studentId, topicId = null) {
  if (sqliteDb) {
    const rows = topicId
      ? sqliteDb
          .prepare(
            "SELECT error_tag FROM attempts WHERE student_id = ? AND topic_id = ? AND is_correct = 0 AND error_tag != '' ORDER BY id DESC LIMIT 10"
          )
          .all(studentId, topicId)
      : sqliteDb
          .prepare(
            "SELECT error_tag FROM attempts WHERE student_id = ? AND is_correct = 0 AND error_tag != '' ORDER BY id DESC LIMIT 10"
          )
          .all(studentId);
    return [...new Set(rows.map((r) => r.error_tag))];
  }
  const rows = loadJsonStore()
    .attempts.filter(
      (x) =>
        x.student_id === studentId &&
        (!topicId || x.topic_id === topicId) &&
        x.is_correct === 0 &&
        x.error_tag
    )
    .sort((a, b) => b.id - a.id)
    .slice(0, 10);
  return [...new Set(rows.map((r) => r.error_tag))];
}

function insertChatMessage({ student_id, topic_id, role, content, meta_json, created_at }) {
  if (sqliteDb) {
    sqliteDb
      .prepare(
        'INSERT INTO chat_messages (student_id, topic_id, role, content, meta_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(student_id, topic_id, role, content, meta_json, created_at);
    return;
  }
  const s = loadJsonStore();
  s.seq.chat_messages += 1;
  s.chat_messages.push({ id: s.seq.chat_messages, student_id, topic_id, role, content, meta_json, created_at });
  saveJsonStore();
}

function getChatMessages(studentId, limit = 40) {
  if (sqliteDb) {
    return sqliteDb
      .prepare('SELECT * FROM chat_messages WHERE student_id = ? ORDER BY id DESC LIMIT ?')
      .all(studentId, limit)
      .reverse();
  }
  return loadJsonStore()
    .chat_messages.filter((x) => x.student_id === studentId)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit)
    .reverse();
}

function insertTeacherNote(studentId, note, createdAt) {
  if (sqliteDb) {
    sqliteDb
      .prepare('INSERT INTO teacher_notes (student_id, note, created_at) VALUES (?, ?, ?)')
      .run(studentId, note, createdAt);
    return;
  }
  const s = loadJsonStore();
  s.seq.teacher_notes += 1;
  s.teacher_notes.push({ id: s.seq.teacher_notes, student_id: studentId, note, created_at: createdAt });
  saveJsonStore();
}

function getTeacherNotes(studentId, limit = 50) {
  if (sqliteDb) {
    return sqliteDb
      .prepare('SELECT * FROM teacher_notes WHERE student_id = ? ORDER BY id DESC LIMIT ?')
      .all(studentId, limit);
  }
  return loadJsonStore()
    .teacher_notes.filter((x) => x.student_id === studentId)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit);
}

module.exports = {
  isSqliteActive: Boolean(sqliteDb),
  getSetting,
  setSetting,
  upsertStudent,
  getStudentById,
  listAllStudents,
  touchStudentActive,
  deleteStudentByCode,
  getTopicProgressRows,
  getAllTopicProgressRows,
  getTopicProgress,
  upsertTopicProgress,
  insertAttempt,
  getAttemptsByStudent,
  getAllAttempts,
  getRecentAttemptQuestionIds,
  getRecentMistakeTags,
  insertChatMessage,
  getChatMessages,
  insertTeacherNote,
  getTeacherNotes
};
