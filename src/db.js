const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'mathbot.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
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

function initDefaultSettings() {
  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  insertSetting.run('teacher_pin', process.env.TEACHER_PIN || 'giaovien8');
  insertSetting.run('gemini_api_key', process.env.GEMINI_API_KEY || '');
}

function seedDemoDataIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM students').get();
  if (countRow.cnt > 0) return;

  const now = new Date();
  const isoAgo = (hours) => new Date(now.getTime() - hours * 3600 * 1000).toISOString();

  const insertStudent = db.prepare(
    'INSERT INTO students (student_code, name, class_name, is_demo, created_at, last_active_at) VALUES (?, ?, ?, 1, ?, ?)'
  );

  const s1 = insertStudent.run('8A01', 'Nguyễn Minh Anh', '8A1', isoAgo(72), isoAgo(2)).lastInsertRowid;
  const s2 = insertStudent.run('8A02', 'Trần Quốc Bảo', '8A1', isoAgo(60), isoAgo(5)).lastInsertRowid;
  const s3 = insertStudent.run('8A03', 'Lê Thảo Vy', '8A2', isoAgo(48), isoAgo(1)).lastInsertRowid;

  const insertProg = db.prepare(`
    INSERT INTO topic_progress (
      student_id, topic_id, diagnostic_done, diagnostic_score, diagnostic_total,
      current_level, streak, total_attempts, correct_attempts, error_counts_json, roadmap_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertProg.run(
    s1, 'ch2_t1', 1, 4, 5, 3, 2, 11, 9,
    JSON.stringify({ 'Quên hệ số 2ab': 1, 'Sai dấu lập phương': 1 }),
    JSON.stringify([
      { stage: 1, title: 'Nắm vững 7 hằng đẳng thức cơ bản', status: 'done', detail: 'Đạt 100% câu Nhận biết' },
      { stage: 2, title: 'Khắc phục lỗi sai hệ số 2ab & dấu trừ', status: 'done', detail: 'Hoàn thành 4/4 bài sửa lỗi' },
      { stage: 3, title: 'Rút gọn & tính giá trị biểu thức (Vận dụng)', status: 'in_progress', detail: 'Đang ở Mức 3 - Khá' },
      { stage: 4, title: 'Tìm GTNN / GTLN bằng hằng đẳng thức', status: 'pending', detail: 'Mở khóa khi đạt chuỗi 2 câu Mức 3' }
    ]),
    isoAgo(2)
  );

  insertProg.run(
    s2, 'ch2_t1', 1, 2, 5, 1, 0, 9, 4,
    JSON.stringify({ 'Quên hệ số 2ab': 3, 'Nhầm (a-b)^2 = a^2 - b^2': 2 }),
    JSON.stringify([
      { stage: 1, title: 'Ôn lại công thức (a+b)^2 và (a-b)^2', status: 'in_progress', detail: 'Cần củng cố Mức 1 (Cơ bản)' },
      { stage: 2, title: 'Phân biệt (a-b)^2 với a^2 - b^2', status: 'pending', detail: 'Luyện tập sửa lỗi sai trọng tâm' },
      { stage: 3, title: 'Khai triển hằng đẳng thức bậc 3', status: 'pending', detail: 'Mức 2 - Trung bình' },
      { stage: 4, title: 'Vận dụng tính nhanh & tìm x', status: 'pending', detail: 'Mức 3 - Khá' }
    ]),
    isoAgo(5)
  );

  insertProg.run(
    s2, 'ch7_t1', 1, 3, 5, 2, 1, 7, 5,
    JSON.stringify({ 'Quên đổi dấu khi chuyển vế': 2 }),
    JSON.stringify([
      { stage: 1, title: 'Giải phương trình ax + b = 0', status: 'done', detail: 'Đã nắm vững quy tắc cơ bản' },
      { stage: 2, title: 'Quy tắc chuyển vế đổi dấu & bỏ ngoặc', status: 'in_progress', detail: 'Đang luyện Mức 2 - Trung bình' },
      { stage: 3, title: 'Phương trình đưa về dạng bậc nhất', status: 'pending', detail: 'Mức 3 - Khá' },
      { stage: 4, title: 'Giải bài toán bằng cách lập phương trình', status: 'pending', detail: 'Mức 4 - Vận dụng cao' }
    ]),
    isoAgo(6)
  );

  insertProg.run(
    s3, 'ch4_t1', 1, 5, 5, 4, 3, 10, 9,
    JSON.stringify({ 'Nhầm tỉ số đường phân giác': 1 }),
    JSON.stringify([
      { stage: 1, title: 'Định lí Thalès thuận và đảo', status: 'done', detail: 'Hoàn thành xuất sắc' },
      { stage: 2, title: 'Đường trung bình của tam giác', status: 'done', detail: 'Hoàn thành xuất sắc' },
      { stage: 3, title: 'Tính chất đường phân giác', status: 'done', detail: 'Đạt Mức 3' },
      { stage: 4, title: 'Bài toán tổng hợp Thalès & tỉ số diện tích', status: 'in_progress', detail: 'Đang chinh phục Mức 4 - Giỏi' }
    ]),
    isoAgo(1)
  );

  const insertAttempt = db.prepare(`
    INSERT INTO attempts (
      student_id, topic_id, mode, question_id, level, question_prompt,
      student_answer, correct_answer, is_correct, error_tag, ai_feedback, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAttempt.run(
    s2, 'ch2_t1', 'diagnostic', 'ch2_t1_q2', 1,
    'Khai triển $(x - 3)^2$ ta được:',
    '$x^2 - 9$', '$x^2 - 6x + 9$', 0, 'Nhầm (a-b)^2 = a^2 - b^2',
    'Em đã nhầm $(a-b)^2$ với hiệu hai bình phương $a^2 - b^2$. Cần nhớ $(x-3)^2 = x^2 - 2\\cdot x\\cdot 3 + 3^2 = x^2 - 6x + 9$.',
    isoAgo(6)
  );
  insertAttempt.run(
    s2, 'ch2_t1', 'practice', 'ch2_t1_q3', 1,
    'Khai triển $(2x + 1)^2$:',
    '$4x^2 + 2x + 1$', '$4x^2 + 4x + 1$', 0, 'Quên hệ số 2ab',
    'Hệ số của $x$ phải là $2\\cdot(2x)\\cdot 1 = 4x$, em thiếu nhân $2$.',
    isoAgo(5)
  );
  insertAttempt.run(
    s1, 'ch2_t1', 'practice', 'ch2_t1_q6', 3,
    'Rút gọn $(x+2)^2 - (x-2)^2$:',
    '$8x$', '$8x$', 1, '', 'Chính xác! Áp dụng hiệu hai bình phương rất nhanh.', isoAgo(2)
  );
  insertAttempt.run(
    s3, 'ch4_t1', 'practice', 'ch4_t1_q6', 4,
    'Cho $\\triangle ABC$ có phân giác $AD$, $AB=6$, $AC=9$, $BC=10$. Tính $BD$:',
    '4', '4', 1, '', 'Xuất sắc! Tỉ số $BD/DC = 6/9 = 2/3$ suy ra $BD = 4$.', isoAgo(1)
  );

  db.prepare('INSERT INTO teacher_notes (student_id, note, created_at) VALUES (?, ?, ?)').run(
    s2,
    'Em Bảo cần luyện thêm 5 bài về hằng đẳng thức (a ± b)^2 trước khi chuyển sang bậc 3.',
    isoAgo(4)
  );
}

initDefaultSettings();
seedDemoDataIfEmpty();

function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : '';
}

function setSetting(key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(
    key,
    String(value ?? '')
  );
}

module.exports = {
  db,
  getSetting,
  setSetting
};
