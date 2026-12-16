const path = require('path');
const express = require('express');
const store = require('./src/db');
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
const { verifyGeminiKey, generateErrorAnalysis, generateChatReply } = require('./src/aiTutor');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '6mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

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
  const rows = store.getTopicProgressRows(studentId);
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

function requireTeacher(req, res, next) {
  const pin = req.headers['x-teacher-pin'] || req.query.pin || '';
  const validPin = store.getSetting('teacher_pin');
  if (!pin || pin !== validPin) {
    return res.status(401).json({ error: 'Mã PIN giáo viên không đúng hoặc chưa đăng nhập.' });
  }
  next();
}

// ==================== HEALTH & CURRICULUM ====================
app.get('/api/health', (req, res) => {
  res.json({ ok: true, sqlite: store.isSqliteActive, vercel: Boolean(process.env.VERCEL) });
});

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
    aiEnabled: Boolean(store.getSetting('gemini_api_key'))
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
  const student = store.upsertStudent({ studentCode, name, className, now });

  res.json({
    student,
    progressByTopic: getStudentProgressMap(student.id)
  });
});

app.get('/api/student/:id/progress', (req, res) => {
  const studentId = Number(req.params.id);
  const student = store.getStudentById(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  res.json({
    student,
    progressByTopic: getStudentProgressMap(studentId),
    recentAttempts: store.getAttemptsByStudent(studentId, 25),
    teacherNotes: store.getTeacherNotes(studentId, 10)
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
  res.json({ topic, questions });
});

app.post('/api/diagnostic/submit', async (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const customKey = String(req.body?.geminiKey || '').trim();

  const student = store.getStudentById(studentId);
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
    if (!evaluation.isCorrect && (customKey || store.getSetting('gemini_api_key'))) {
      aiFeedback = await generateErrorAnalysis({
        question: q,
        studentAnswer: item.answer,
        evaluation,
        topicId,
        customKey
      });
    }

    store.insertAttempt({
      student_id: studentId,
      topic_id: topicId,
      mode: 'diagnostic',
      question_id: q.id,
      level: q.level,
      question_prompt: q.prompt,
      student_answer: String(item.answer ?? ''),
      correct_answer: q.correctAnswer,
      is_correct: evaluation.isCorrect ? 1 : 0,
      error_tag: evaluation.errorTag,
      ai_feedback: aiFeedback,
      created_at: now
    });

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
  const existing = store.getTopicProgress(studentId, topicId);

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

  store.upsertTopicProgress({
    student_id: studentId,
    topic_id: topicId,
    diagnostic_done: 1,
    diagnostic_score: placement.score,
    diagnostic_total: placement.total,
    current_level: placement.initialLevel,
    streak: 0,
    total_attempts: totalAttempts,
    correct_attempts: correctAttempts,
    error_counts_json: JSON.stringify(mergedErrors),
    roadmap_json: JSON.stringify(roadmap),
    updated_at: now
  });

  store.touchStudentActive(studentId, now);

  const mistakeList = Object.entries(placement.errorCounts)
    .map(([tag, c]) => `${tag} (${c} lần)`)
    .join(', ');
  const summaryMsg = `Đã hoàn thành bài kiểm tra trình độ **${topic.name}**: **${placement.score}/${placement.total}** câu đúng — Xếp trình độ **${LEVEL_NAMES[placement.initialLevel]}**. ${
    mistakeList ? `Lỗi sai cần chú ý: ${mistakeList}.` : 'Không phát hiện lỗi sai hệ thống.'
  }`;
  store.insertChatMessage({
    student_id: studentId,
    topic_id: topicId,
    role: 'bot',
    content: summaryMsg,
    meta_json: JSON.stringify({ type: 'diagnostic_summary' }),
    created_at: now
  });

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

  const prog = store.getTopicProgress(studentId, topicId);
  const targetLevel =
    preferredLevel && preferredLevel >= 1 && preferredLevel <= 4
      ? preferredLevel
      : prog?.current_level || 1;

  const recentIds = store.getRecentAttemptQuestionIds(studentId, topicId, 12);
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

  const student = store.getStudentById(studentId);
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

  store.insertAttempt({
    student_id: studentId,
    topic_id: topicId,
    mode: 'practice',
    question_id: q.id,
    level: q.level,
    question_prompt: q.prompt,
    student_answer: answer,
    correct_answer: q.correctAnswer,
    is_correct: evaluation.isCorrect ? 1 : 0,
    error_tag: evaluation.errorTag,
    ai_feedback: feedback,
    created_at: now
  });

  let prog = store.getTopicProgress(studentId, topicId);
  if (!prog) {
    prog = {
      student_id: studentId,
      topic_id: topicId,
      diagnostic_done: 0,
      diagnostic_score: 0,
      diagnostic_total: 0,
      current_level: q.level,
      streak: 0,
      total_attempts: 0,
      correct_attempts: 0,
      error_counts_json: '{}',
      roadmap_json: '[]',
      updated_at: now
    };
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

  store.upsertTopicProgress({
    student_id: studentId,
    topic_id: topicId,
    diagnostic_done: prog.diagnostic_done || 0,
    diagnostic_score: prog.diagnostic_score || 0,
    diagnostic_total: prog.diagnostic_total || 0,
    current_level: adaptive.level,
    streak: adaptive.streak,
    total_attempts: totalAttempts,
    correct_attempts: correctAttempts,
    error_counts_json: JSON.stringify(errCounts),
    roadmap_json: JSON.stringify(roadmap),
    updated_at: now
  });

  store.touchStudentActive(studentId, now);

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
  res.json({ messages: store.getChatMessages(studentId, 40) });
});

app.post('/api/chat', async (req, res) => {
  const studentId = Number(req.body?.studentId);
  const topicId = String(req.body?.topicId || '');
  const message = String(req.body?.message || '').trim();
  const customKey = String(req.body?.geminiKey || '').trim();
  const imageBase64 = String(req.body?.imageBase64 || '').trim();
  const imageMime = String(req.body?.imageMime || 'image/jpeg').trim();

  if (!studentId || (!message && !imageBase64)) {
    return res.status(400).json({ error: 'Thiếu mã học sinh hoặc nội dung tin nhắn / ảnh bài làm.' });
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (imageBase64 && !allowedMimes.includes(imageMime)) {
    return res.status(400).json({ error: 'Chỉ hỗ trợ định dạng ảnh JPG, PNG hoặc WEBP.' });
  }

  const student = store.getStudentById(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  const effectiveMessage = message || 'Hãy chấm bài làm trong ảnh và chỉ ra lỗi sai giúp em.';
  const now = new Date().toISOString();
  store.insertChatMessage({
    student_id: studentId,
    topic_id: topicId,
    role: 'user',
    content: imageBase64 ? `[Đã gửi ảnh bài làm] ${effectiveMessage}` : effectiveMessage,
    meta_json: JSON.stringify({ hasImage: Boolean(imageBase64) }),
    created_at: now
  });

  const progress = topicId ? store.getTopicProgress(studentId, topicId) : null;
  const recentMistakes = store.getRecentMistakeTags(studentId, topicId || null);

  const { reply, usedAi, needsApiKey } = await generateChatReply({
    student,
    message: effectiveMessage,
    topicId,
    progress,
    recentMistakes,
    customKey,
    imageBase64: imageBase64 || null,
    imageMime
  });

  const replyTime = new Date().toISOString();
  store.insertChatMessage({
    student_id: studentId,
    topic_id: topicId,
    role: 'bot',
    content: reply,
    meta_json: JSON.stringify({ usedAi, gradedImage: Boolean(imageBase64) }),
    created_at: replyTime
  });

  store.touchStudentActive(studentId, replyTime);

  res.json({ reply, usedAi, needsApiKey: Boolean(needsApiKey) });
});

app.post('/api/ai/verify-key', async (req, res) => {
  const key = String(req.body?.apiKey || '').trim();
  const result = await verifyGeminiKey(key);
  if (!result.ok) {
    return res.status(400).json(result);
  }
  res.json({ ok: true, message: 'Kết nối Gemini AI thành công!' });
});

// ==================== TEACHER DASHBOARD ====================
app.post('/api/teacher/login', (req, res) => {
  const pin = String(req.body?.pin || '').trim();
  if (pin !== store.getSetting('teacher_pin')) {
    return res.status(401).json({ error: 'Sai mã PIN giáo viên.' });
  }
  res.json({ ok: true });
});

app.get('/api/teacher/overview', requireTeacher, (req, res) => {
  const students = store.listAllStudents('last_active');
  const allProg = store.getAllTopicProgressRows();
  const allAttempts = store.getAllAttempts();

  const totalAttempts = allAttempts.length;
  const correctAttempts = allAttempts.filter((a) => a.is_correct === 1).length;
  const avgAccuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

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

  const levelDist = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const p of allProg) {
    const lv = p.current_level || 1;
    levelDist[lv] = (levelDist[lv] || 0) + 1;
  }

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
  const student = store.getStudentById(studentId);
  if (!student) {
    return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  }

  const progress = store.getTopicProgressRows(studentId).map((p) => {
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

  res.json({
    student,
    progress,
    attempts: store.getAttemptsByStudent(studentId, 60),
    notes: store.getTeacherNotes(studentId, 50)
  });
});

app.post('/api/teacher/students/:id/note', requireTeacher, (req, res) => {
  const studentId = Number(req.params.id);
  const note = String(req.body?.note || '').trim();
  if (!note) {
    return res.status(400).json({ error: 'Nội dung nhận xét không được để trống.' });
  }
  const now = new Date().toISOString();
  store.insertTeacherNote(studentId, note, now);
  res.json({ notes: store.getTeacherNotes(studentId, 50) });
});

app.get('/api/teacher/export.csv', requireTeacher, (req, res) => {
  const students = store.listAllStudents('class_name');
  const allProg = store.getAllTopicProgressRows();
  const allAttempts = store.getAllAttempts();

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

  const csvContent = '\uFEFF' + lines.join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bao_cao_toan8_kntt.csv"');
  res.send(csvContent);
});

app.get('/api/teacher/settings', requireTeacher, (req, res) => {
  const key = store.getSetting('gemini_api_key');
  res.json({
    hasGeminiKey: Boolean(key),
    geminiKeyMasked: key ? `${key.slice(0, 6)}...${key.slice(-4)}` : '',
    teacherPin: store.getSetting('teacher_pin')
  });
});

app.post('/api/teacher/settings', requireTeacher, (req, res) => {
  if (typeof req.body?.geminiApiKey === 'string') {
    store.setSetting('gemini_api_key', req.body.geminiApiKey.trim());
  }
  if (typeof req.body?.newTeacherPin === 'string' && req.body.newTeacherPin.trim().length >= 4) {
    store.setSetting('teacher_pin', req.body.newTeacherPin.trim());
  }
  res.json({
    ok: true,
    hasGeminiKey: Boolean(store.getSetting('gemini_api_key'))
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Toan 8 KNTT Chatbot server dang chay tai: http://localhost:${PORT}`);
  });
}

module.exports = app;
