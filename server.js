const path = require('path');
const express = require('express');
const { db, getSetting, setSetting } = require('./src/db');
const { CURRICULUM, getAllTopics, getTopicById } = require('./src/curriculum');
const {
  ALL_QUESTIONS,
  getQuestionsByTopic,
  getQuestionById,
  buildDiagnosticSet
} = require('./src/questions');
const {
  LEVEL_NAMES,
  evaluateAnswer,
  computeDiagnosticPlacement,
  buildPersonalizedRoadmap,
  updateAdaptiveState,
  selectNextAdaptiveQuestion
} = require('./src/adaptiveEngine');
const { generateErrorAnalysis, generateChatReply } = require('./src/aiTutor');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function sanitizeQuestion(q) {
  return {
    id: q.id,
    topicId: q.topicId,
    chapterId: q.chapterId,
    level: q.level,
    levelName: LEVEL_NAMES[q.level],
    type: q.type,
    prompt: q.prompt,
    options: q.options || null,
    hint: q.hint
  };
}

function getStudentProgressMap(studentId) {
  const rows = db.prepare('SELECT * FROM topic_progress WHERE student_id = ?').all(studentId);
  const map = {};
  for (const r of rows) {
    map[r.topic_id] = {
      ...r,
      errorCounts: safeJsonParse(r.error_counts_json, {}),
      roadmap: safeJsonParse(r.roadmap_json, [])
    };
  }
  return map;
}

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function getRecentMistakeTags(studentId, topicId) {
  const rows = topicId
    ? db
        .prepare(
          "SELECT error_tag FROM attempts WHERE student_id = ? AND topic_id = ? AND is_correct = 0 AND error_tag != '' ORDER BY id DESC LIMIT 10"
        )
        .all(studentId, topicId)
    : db
        .prepare(
          "SELECT error_tag FROM attempts WHERE student_id = ? AND is_correct = 0 AND error_tag != '' ORDER BY id DESC LIMIT 10"
        )
        .all(studentId);
  return [...new Set(rows.map((r) => r.error_tag))];
}

function requireTeacher(req, res, next) {
  const pin = req.headers['x-teacher-pin'] || req.query.pin || '';
  const validPin = getSetting('teacher_pin');
  if (!pin || pin !== validPin) {
    return res.status(401).json({ error: 'Mã PIN giáo viên không đúng hoặc chưa đăng nhập.' });
  }
  next();
}

// ==================== CURRICULUM ====================
app.get('/api/curriculum', (req, res) => {
  const counts = {};
  for (const t of getAllTopics()) {
    counts[t.id] = getQuestionsByTopic(t.id).length;
  }
  res.json({
    curriculum: CURRICULUM,
    levelNames: LEVEL_NAMES,
    questionCounts: counts,
    totalQuestions: ALL_QUESTIONS.length,
    aiEnabled: Boolean(getSetting('gemini_api_key'))
  });
});

// ==================== STUDENT AUTH & PROGRESS ====================
app.post('/api/student/login', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const className = String(req.body?.className || '').trim() || '8A1';
  let studentCode = String(req.body?.studentCode || '')
    .trim()
    .toUpperCase();

  if (!name) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên học sinh.' });
  }
  if (!studentCode) {
    studentCode =
      'HS' +
      Math.floor(1000 + Math.random() * 9000) +
      '-' +
      className.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  const now = new Date().toISOString();
  let student = db.prepare('SELECT * FROM students WHERE student_code = ?').get(studentCode);

  if (student) {
    db.prepare('UPDATE students SET name = ?, class_name = ?, last_active_at = ? WHERE id = ?').run(
      name,
      className,
      now,
      student.id
    );
    student = db.prepare('SELECT * FROM students WHERE id = ?').get(student.id);
  } else {
    const info = db
      .prepare(
        'INSERT INTO students (student_code, name, class_name, is_demo, created_at, last_active_at) VALUES (?, ?, ?, 0, ?, ?)'
      )
      .run(studentCode, name, className, now, now);
    student = db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid);
  }

  res.json({
    student,
    progressByTopic: getStudentProgressMap(student.id)
  });
});

app.get('/api/student/:id/progress', (req, res) => {
  const studentId = Number(req.params.id);
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  const recentAttempts = db
    .prepare('SELECT * FROM attempts WHERE student_id = ? ORDER BY id DESC LIMIT 25')
    .all(studentId);

  const teacherNotes = db
    .prepare('SELECT * FROM teacher_notes WHERE student_id = ? ORDER BY id DESC LIMIT 10')
    .all(studentId);

  res.json({
    student,
    progressByTopic: getStudentProgressMap(studentId),
    recentAttempts,
    teacherNotes
  });
});

// ==================== DIAGNOSTIC QUIZ ====================
app.post('/api/diagnostic/start', (req, res) => {
  const topicId = String(req.body?.topicId || '');
  const topic = getTopicById(topicId);
  if (!topic) {
    return res.status(404).json({ error: 'Không tìm thấy dạng toán.' });
  }

  const questions = buildDiagnosticSet(topicId).map(sanitizeQuestion);
  res.json({
    topic,
    questions
  });
});

app.post('/api/diagnostic/submit', async (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const customKey = String(req.body?.geminiKey || '').trim();

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  const topic = getTopicById(topicId);
  if (!student || !topic) {
    return res.status(400).json({ error: 'Thiếu thông tin học sinh hoặc dạng toán.' });
  }
  if (answers.length === 0) {
    return res.status(400).json({ error: 'Chưa có câu trả lời nào được gửi.' });
  }

  const now = new Date().toISOString();
  const detailedResults = [];

  for (const item of answers) {
    const q = getQuestionById(item.questionId);
    if (!q) continue;
    const evaluation = evaluateAnswer(q, item.answer);
    let aiFeedback = evaluation.feedback;
    if (!evaluation.isCorrect && (customKey || getSetting('gemini_api_key'))) {
      aiFeedback = await generateErrorAnalysis({
        question: q,
        studentAnswer: item.answer,
        evaluation,
        topicId,
        customKey
      });
    }

    db.prepare(
      `INSERT INTO attempts (
        student_id, topic_id, mode, question_id, level, question_prompt,
        student_answer, correct_answer, is_correct, error_tag, ai_feedback, created_at
      ) VALUES (?, ?, 'diagnostic', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      studentId,
      topicId,
      q.id,
      q.level,
      q.prompt,
      String(item.answer ?? ''),
      q.correctAnswer,
      evaluation.isCorrect ? 1 : 0,
      evaluation.errorTag,
      aiFeedback,
      now
    );

    detailedResults.push({
      questionId: q.id,
      level: q.level,
      levelName: LEVEL_NAMES[q.level],
      prompt: q.prompt,
      studentAnswer: String(item.answer ?? ''),
      correctAnswer: q.correctAnswer,
      isCorrect: evaluation.isCorrect,
      errorTag: evaluation.errorTag,
      feedback: aiFeedback,
      solutionSteps: q.solutionSteps
    });
  }

  const placement = computeDiagnosticPlacement(detailedResults);
  const existing = db
    .prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?')
    .get(studentId, topicId);

  const prevErrors = existing ? safeJsonParse(existing.error_counts_json, {}) : {};
  const mergedErrors = { ...prevErrors };
  for (const [k, v] of Object.entries(placement.errorCounts)) {
    mergedErrors[k] = (mergedErrors[k] || 0) + v;
  }

  const totalAttempts = (existing?.total_attempts || 0) + detailedResults.length;
  const correctAttempts = (existing?.correct_attempts || 0) + placement.score;
  const roadmap = buildPersonalizedRoadmap(topicId, placement.initialLevel, mergedErrors, {
    totalAttempts,
    correctAttempts
  });

  db.prepare(
    `INSERT INTO topic_progress (
      student_id, topic_id, diagnostic_done, diagnostic_score, diagnostic_total,
      current_level, streak, total_attempts, correct_attempts, error_counts_json, roadmap_json, updated_at
    ) VALUES (?, ?, 1, ?, ?, ?, 0, ?, ?, ?, ?, ?)
    ON CONFLICT(student_id, topic_id) DO UPDATE SET
      diagnostic_done = 1,
      diagnostic_score = excluded.diagnostic_score,
      diagnostic_total = excluded.diagnostic_total,
      current_level = excluded.current_level,
      streak = 0,
      total_attempts = excluded.total_attempts,
      correct_attempts = excluded.correct_attempts,
      error_counts_json = excluded.error_counts_json,
      roadmap_json = excluded.roadmap_json,
      updated_at = excluded.updated_at`
  ).run(
    studentId,
    topicId,
    placement.score,
    placement.total,
    placement.initialLevel,
    totalAttempts,
    correctAttempts,
    JSON.stringify(mergedErrors),
    JSON.stringify(roadmap),
    now
  );

  db.prepare('UPDATE students SET last_active_at = ? WHERE id = ?').run(now, studentId);

  const mistakeList = Object.entries(placement.errorCounts)
    .map(([tag, c]) => `${tag} (${c} lần)`)
    .join(', ');
  const summaryMsg = `Đã hoàn thành bài kiểm tra trình độ **${topic.name}**: **${placement.score}/${placement.total}** câu đúng — Xếp trình độ **${LEVEL_NAMES[placement.initialLevel]}**. ${
    mistakeList ? `Lỗi sai cần chú ý: ${mistakeList}.` : 'Không phát hiện lỗi sai hệ thống.'
  }`;
  db.prepare(
    'INSERT INTO chat_messages (student_id, topic_id, role, content, meta_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(studentId, topicId, 'bot', summaryMsg, JSON.stringify({ type: 'diagnostic_summary' }), now);

  res.json({
    placement: {
      ...placement,
      levelName: LEVEL_NAMES[placement.initialLevel]
    },
    results: detailedResults,
    roadmap,
    progressByTopic: getStudentProgressMap(studentId)
  });
});

// ==================== ADAPTIVE PRACTICE (EASY -> HARD) ====================
app.post('/api/practice/next', (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const preferredLevel = req.body?.preferredLevel ? Number(req.body.preferredLevel) : null;

  const topic = getTopicById(topicId);
  if (!topic) {
    return res.status(404).json({ error: 'Không tìm thấy dạng toán.' });
  }

  const prog = db
    .prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?')
    .get(studentId, topicId);

  const targetLevel = preferredLevel && preferredLevel >= 1 && preferredLevel <= 4
    ? preferredLevel
    : prog?.current_level || 1;

  const recentIds = db
    .prepare(
      'SELECT question_id FROM attempts WHERE student_id = ? AND topic_id = ? ORDER BY id DESC LIMIT 12'
    )
    .all(studentId, topicId)
    .map((r) => r.question_id);

  const topicQuestions = getQuestionsByTopic(topicId);
  const question = selectNextAdaptiveQuestion(topicQuestions, targetLevel, recentIds);

  if (!question) {
    return res.status(404).json({ error: 'Chưa có câu hỏi cho dạng toán này.' });
  }

  res.json({
    question: sanitizeQuestion(question),
    currentLevel: targetLevel,
    levelName: LEVEL_NAMES[targetLevel],
    streak: prog?.streak || 0
  });
});

app.post('/api/practice/submit', async (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const questionId = String(req.body?.questionId || '');
  const answer = String(req.body?.answer ?? '');
  const customKey = String(req.body?.geminiKey || '').trim();

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  const q = getQuestionById(questionId);
  const topic = getTopicById(topicId);
  if (!student || !q || !topic) {
    return res.status(400).json({ error: 'Thiếu dữ liệu bài tập hoặc học sinh.' });
  }

  const now = new Date().toISOString();
  const evaluation = evaluateAnswer(q, answer);
  const feedback = await generateErrorAnalysis({
    question: q,
    studentAnswer: answer,
    evaluation,
    topicId,
    customKey
  });

  db.prepare(
    `INSERT INTO attempts (
      student_id, topic_id, mode, question_id, level, question_prompt,
      student_answer, correct_answer, is_correct, error_tag, ai_feedback, created_at
    ) VALUES (?, ?, 'practice', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    studentId,
    topicId,
    q.id,
    q.level,
    q.prompt,
    answer,
    q.correctAnswer,
    evaluation.isCorrect ? 1 : 0,
    evaluation.errorTag,
    feedback,
    now
  );

  let prog = db
    .prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?')
    .get(studentId, topicId);

  if (!prog) {
    db.prepare(
      `INSERT INTO topic_progress (
        student_id, topic_id, diagnostic_done, diagnostic_score, diagnostic_total,
        current_level, streak, total_attempts, correct_attempts, error_counts_json, roadmap_json, updated_at
      ) VALUES (?, ?, 0, 0, 0, ?, 0, 0, 0, '{}', '[]', ?)`
    ).run(studentId, topicId, q.level, now);
    prog = db
      .prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?')
      .get(studentId, topicId);
  }

  const adaptive = updateAdaptiveState(prog, evaluation.isCorrect);
  const errCounts = safeJsonParse(prog.error_counts_json, {});
  if (!evaluation.isCorrect && evaluation.errorTag) {
    errCounts[evaluation.errorTag] = (errCounts[evaluation.errorTag] || 0) + 1;
  }

  const totalAttempts = (prog.total_attempts || 0) + 1;
  const correctAttempts = (prog.correct_attempts || 0) + (evaluation.isCorrect ? 1 : 0);
  const roadmap = buildPersonalizedRoadmap(topicId, adaptive.level, errCounts, {
    totalAttempts,
    correctAttempts
  });

  db.prepare(
    `UPDATE topic_progress SET
      current_level = ?,
      streak = ?,
      total_attempts = ?,
      correct_attempts = ?,
      error_counts_json = ?,
      roadmap_json = ?,
      updated_at = ?
     WHERE student_id = ? AND topic_id = ?`
  ).run(
    adaptive.level,
    adaptive.streak,
    totalAttempts,
    correctAttempts,
    JSON.stringify(errCounts),
    JSON.stringify(roadmap),
    now,
    studentId,
    topicId
  );

  db.prepare('UPDATE students SET last_active_at = ? WHERE id = ?').run(now, studentId);

  res.json({
    isCorrect: evaluation.isCorrect,
    correctAnswer: q.correctAnswer,
    errorTag: evaluation.errorTag,
    feedback,
    solutionSteps: q.solutionSteps,
    newLevel: adaptive.level,
    newLevelName: LEVEL_NAMES[adaptive.level],
    streak: adaptive.streak,
    levelChange: adaptive.levelChange,
    roadmap,
    progressByTopic: getStudentProgressMap(studentId)
  });
});

// ==================== CHATBOT CONVERSATION ====================
app.get('/api/chat/:studentId', (req, res) => {
  const studentId = Number(req.params.studentId);
  const rows = db
    .prepare('SELECT * FROM chat_messages WHERE student_id = ? ORDER BY id DESC LIMIT 40')
    .all(studentId)
    .reverse();
  res.json({ messages: rows });
});

app.post('/api/chat', async (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const message = String(req.body?.message || '').trim();
  const customKey = String(req.body?.geminiKey || '').trim();

  if (!studentId || !message) {
    return res.status(400).json({ error: 'Thiếu mã học sinh hoặc nội dung tin nhắn.' });
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO chat_messages (student_id, topic_id, role, content, meta_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(studentId, topicId, 'user', message, '{}', now);

  const progress = topicId
    ? db.prepare('SELECT * FROM topic_progress WHERE student_id = ? AND topic_id = ?').get(studentId, topicId)
    : null;
  const recentMistakes = getRecentMistakeTags(studentId, topicId || null);

  const { reply, usedAi } = await generateChatReply({
    student,
    message,
    topicId,
    progress,
    recentMistakes,
    customKey
  });

  const replyTime = new Date().toISOString();
  db.prepare(
    'INSERT INTO chat_messages (student_id, topic_id, role, content, meta_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(studentId, topicId, 'bot', reply, JSON.stringify({ usedAi }), replyTime);

  db.prepare('UPDATE students SET last_active_at = ? WHERE id = ?').run(replyTime, studentId);

  res.json({ reply, usedAi });
});

// ==================== TEACHER DASHBOARD ====================
app.post('/api/teacher/login', (req, res) => {
  const pin = String(req.body?.pin || '').trim();
  if (pin !== getSetting('teacher_pin')) {
    return res.status(401).json({ error: 'Sai mã PIN giáo viên.' });
  }
  res.json({ ok: true });
});

app.get('/api/teacher/overview', requireTeacher, (req, res) => {
  const students = db.prepare('SELECT * FROM students ORDER BY last_active_at DESC').all();
  const allProg = db.prepare('SELECT * FROM topic_progress').all();
  const allAttempts = db.prepare('SELECT * FROM attempts ORDER BY id DESC').all();

  const totalAttempts = allAttempts.length;
  const correctAttempts = allAttempts.filter((a) => a.is_correct === 1).length;
  const avgAccuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  // Common errors across class
  const errorMap = {};
  for (const a of allAttempts) {
    if (a.is_correct === 0 && a.error_tag) {
      errorMap[a.error_tag] = (errorMap[a.error_tag] || 0) + 1;
    }
  }
  const topErrors = Object.entries(errorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }));

  // Level distribution
  const levelDist = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const p of allProg) {
    const lv = p.current_level || 1;
    levelDist[lv] = (levelDist[lv] || 0) + 1;
  }

  // Enrich students
  const studentRows = students.map((s) => {
    const sProg = allProg.filter((p) => p.student_id === s.id);
    const sAttempts = allAttempts.filter((a) => a.student_id === s.id);
    const sCorrect = sAttempts.filter((a) => a.is_correct === 1).length;
    const accuracy = sAttempts.length > 0 ? Math.round((sCorrect / sAttempts.length) * 100) : 0;
    const avgLevel =
      sProg.length > 0
        ? Number((sProg.reduce((sum, p) => sum + (p.current_level || 1), 0) / sProg.length).toFixed(1))
        : 0;
    const sErrors = {};
    for (const a of sAttempts) {
      if (a.is_correct === 0 && a.error_tag) {
        sErrors[a.error_tag] = (sErrors[a.error_tag] || 0) + 1;
      }
    }
    const mainError = Object.entries(sErrors).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Chưa có';

    return {
      ...s,
      topicsStudied: sProg.length,
      diagnosticsDone: sProg.filter((p) => p.diagnostic_done === 1).length,
      totalAttempts: sAttempts.length,
      correctAttempts: sCorrect,
      accuracy,
      avgLevel,
      mainError
    };
  });

  // Topic stats
  const topicStats = getAllTopics().map((t) => {
    const tAttempts = allAttempts.filter((a) => a.topic_id === t.id);
    const tCorrect = tAttempts.filter((a) => a.is_correct === 1).length;
    const tStudents = new Set(allProg.filter((p) => p.topic_id === t.id).map((p) => p.student_id)).size;
    return {
      topicId: t.id,
      chapterCode: t.chapterCode,
      name: t.name,
      studentsCount: tStudents,
      attemptsCount: tAttempts.length,
      accuracy: tAttempts.length > 0 ? Math.round((tCorrect / tAttempts.length) * 100) : 0
    };
  });

  res.json({
    summary: {
      totalStudents: students.length,
      totalAttempts,
      avgAccuracy,
      totalDiagnostics: allProg.filter((p) => p.diagnostic_done === 1).length
    },
    levelDist,
    topErrors,
    students: studentRows,
    topicStats
  });
});

app.get('/api/teacher/students/:id', requireTeacher, (req, res) => {
  const studentId = Number(req.params.id);
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  const progress = db.prepare('SELECT * FROM topic_progress WHERE student_id = ?').all(studentId).map((p) => {
    const topic = getTopicById(p.topic_id);
    return {
      ...p,
      topicName: topic ? topic.name : p.topic_id,
      chapterCode: topic ? topic.chapterCode : '',
      levelName: LEVEL_NAMES[p.current_level || 1],
      errorCounts: safeJsonParse(p.error_counts_json, {}),
      roadmap: safeJsonParse(p.roadmap_json, [])
    };
  });

  const attempts = db
    .prepare('SELECT * FROM attempts WHERE student_id = ? ORDER BY id DESC LIMIT 60')
    .all(studentId);

  const notes = db
    .prepare('SELECT * FROM teacher_notes WHERE student_id = ? ORDER BY id DESC')
    .all(studentId);

  res.json({ student, progress, attempts, notes });
});

app.post('/api/teacher/students/:id/note', requireTeacher, (req, res) => {
  const studentId = Number(req.params.id);
  const note = String(req.body?.note || '').trim();
  if (!note) {
    return res.status(400).json({ error: 'Nội dung nhận xét không được để trống.' });
  }
  const now = new Date().toISOString();
  db.prepare('INSERT INTO teacher_notes (student_id, note, created_at) VALUES (?, ?, ?)').run(
    studentId,
    note,
    now
  );
  const notes = db.prepare('SELECT * FROM teacher_notes WHERE student_id = ? ORDER BY id DESC').all(studentId);
  res.json({ notes });
});

app.get('/api/teacher/export.csv', requireTeacher, (req, res) => {
  const students = db.prepare('SELECT * FROM students ORDER BY class_name, name').all();
  const allProg = db.prepare('SELECT * FROM topic_progress').all();
  const allAttempts = db.prepare('SELECT * FROM attempts').all();

  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [
      'Mã HS',
      'Họ và tên',
      'Lớp',
      'Chuyên đề',
      'Điểm kiểm tra đầu vào',
      'Trình độ hiện tại',
      'Tổng số câu đã làm',
      'Số câu đúng',
      'Tỉ lệ đúng (%)',
      'Lỗi sai hay gặp'
    ]
      .map(esc)
      .join(',')
  ];

  for (const s of students) {
    const sProgs = allProg.filter((p) => p.student_id === s.id);
    if (sProgs.length === 0) {
      lines.push([s.student_code, s.name, s.class_name, 'Chưa học', '', '', 0, 0, 0, ''].map(esc).join(','));
      continue;
    }
    for (const p of sProgs) {
      const topic = getTopicById(p.topic_id);
      const tAttempts = allAttempts.filter((a) => a.student_id === s.id && a.topic_id === p.topic_id);
      const tCorrect = tAttempts.filter((a) => a.is_correct === 1).length;
      const acc = tAttempts.length > 0 ? Math.round((tCorrect / tAttempts.length) * 100) : 0;
      const errs = safeJsonParse(p.error_counts_json, {});
      const errSummary = Object.entries(errs)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k} (${v})`)
        .join('; ');

      lines.push(
        [
          s.student_code,
          s.name,
          s.class_name,
          topic ? `${topic.chapterCode}: ${topic.name}` : p.topic_id,
          p.diagnostic_done ? `${p.diagnostic_score}/${p.diagnostic_total}` : 'Chưa làm',
          LEVEL_NAMES[p.current_level || 1],
          tAttempts.length,
          tCorrect,
          acc,
          errSummary
        ]
          .map(esc)
          .join(',')
      );
    }
  }

  // UTF-8 BOM so Excel opens Vietnamese cleanly
  const csvContent = '\uFEFF' + lines.join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bao_cao_toan8_kntt.csv"');
  res.send(csvContent);
});

app.get('/api/teacher/settings', requireTeacher, (req, res) => {
  const key = getSetting('gemini_api_key');
  res.json({
    hasGeminiKey: Boolean(key),
    geminiKeyMasked: key ? `${key.slice(0, 6)}...${key.slice(-4)}` : '',
    teacherPin: getSetting('teacher_pin')
  });
});

app.post('/api/teacher/settings', requireTeacher, (req, res) => {
  if (typeof req.body?.geminiApiKey === 'string') {
    setSetting('gemini_api_key', req.body.geminiApiKey.trim());
  }
  if (typeof req.body?.newTeacherPin === 'string' && req.body.newTeacherPin.trim().length >= 4) {
    setSetting('teacher_pin', req.body.newTeacherPin.trim());
  }
  res.json({
    ok: true,
    hasGeminiKey: Boolean(getSetting('gemini_api_key'))
  });
});

app.listen(PORT, () => {
  console.log(`Toan 8 KNTT Chatbot server dang chay tai: http://localhost:${PORT}`);
});
