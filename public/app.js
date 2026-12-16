window.AppState = {
  curriculum: [],
  levelNames: {},
  questionCounts: {},
  student: null,
  progressByTopic: {},
  activeTopic: null,
  volumeFilter: 'all',
  topicSearch: '',
  geminiKey: localStorage.getItem('math8_gemini_key') || '',
  diagnosticSession: null,
  practiceQuestion: null,
  pendingAttachment: null,
  cameraStream: null
};

const els = {
  aiStatusPill: document.getElementById('aiStatusPill'),
  tabStudentBtn: document.getElementById('tabStudentBtn'),
  tabTeacherBtn: document.getElementById('tabTeacherBtn'),
  mobilePaneNav: document.getElementById('mobilePaneNav'),
  studentView: document.getElementById('studentView'),
  teacherView: document.getElementById('teacherView'),
  leftPane: document.getElementById('leftPane'),
  centerPane: document.getElementById('centerPane'),
  rightPane: document.getElementById('rightPane'),
  studentLoginModal: document.getElementById('studentLoginModal'),
  studentLoginForm: document.getElementById('studentLoginForm'),
  studentBadge: document.getElementById('studentBadge'),
  studentBadgeText: document.getElementById('studentBadgeText'),
  switchStudentBtn: document.getElementById('switchStudentBtn'),
  topicSearchInput: document.getElementById('topicSearchInput'),
  curriculumList: document.getElementById('curriculumList'),
  activeTopicChapter: document.getElementById('activeTopicChapter'),
  activeTopicTitle: document.getElementById('activeTopicTitle'),
  btnStartDiagnostic: document.getElementById('btnStartDiagnostic'),
  btnStartPractice: document.getElementById('btnStartPractice'),
  levelLadder: document.getElementById('levelLadder'),
  streakPill: document.getElementById('streakPill'),
  chatStream: document.getElementById('chatStream'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  imageUploadInput: document.getElementById('imageUploadInput'),
  cameraFallbackInput: document.getElementById('cameraFallbackInput'),
  btnUploadImage: document.getElementById('btnUploadImage'),
  btnCaptureCamera: document.getElementById('btnCaptureCamera'),
  attachmentPreview: document.getElementById('attachmentPreview'),
  attachmentThumb: document.getElementById('attachmentThumb'),
  attachmentName: document.getElementById('attachmentName'),
  btnRemoveAttachment: document.getElementById('btnRemoveAttachment'),
  cameraModal: document.getElementById('cameraModal'),
  cameraVideo: document.getElementById('cameraVideo'),
  closeCameraModal: document.getElementById('closeCameraModal'),
  btnSwitchToFile: document.getElementById('btnSwitchToFile'),
  btnSnapPhoto: document.getElementById('btnSnapPhoto'),
  roadmapStatusBadge: document.getElementById('roadmapStatusBadge'),
  roadmapList: document.getElementById('roadmapList'),
  studentErrorsBox: document.getElementById('studentErrorsBox'),
  formulasBox: document.getElementById('formulasBox'),
  teacherNotesForStudent: document.getElementById('teacherNotesForStudent'),
  settingsModal: document.getElementById('settingsModal'),
  settingsForm: document.getElementById('settingsForm'),
  settingGeminiKey: document.getElementById('settingGeminiKey'),
  closeSettingsModal: document.getElementById('closeSettingsModal'),
  btnQuickApiKey: document.getElementById('btnQuickApiKey')
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSimpleMarkdown(str) {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function renderMathIn(node) {
  if (typeof window.renderMathInElement === 'function' && node) {
    window.renderMathInElement(node, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }
}

function scrollChatBottom() {
  els.chatStream.scrollTop = els.chatStream.scrollHeight;
}

function appendMessage(role, htmlContent) {
  const row = document.createElement('div');
  row.className = `msg-row ${role === 'user' ? 'user' : 'bot'}`;

  const avatar = document.createElement('div');
  avatar.className = `chat-avatar ${role === 'user' ? 'user' : 'bot'}`;
  avatar.textContent = role === 'user' ? 'EM' : 'AI';

  const bubble = document.createElement('div');
  bubble.className = `msg ${role === 'user' ? 'msg-user' : 'msg-bot'}`;
  bubble.innerHTML = htmlContent;

  row.appendChild(avatar);
  row.appendChild(bubble);
  els.chatStream.appendChild(row);
  renderMathIn(bubble);
  scrollChatBottom();
  return { row, bubble };
}

function appendTypingIndicator(label = 'Gia sư AI đang phân tích...') {
  return appendMessage(
    'bot',
    `<div style="display:flex;align-items:center;gap:8px"><div class="typing-dots"><span></span><span></span><span></span></div><span class="muted small">${escapeHtml(
      label
    )}</span></div>`
  );
}

function appendNode(node) {
  els.chatStream.appendChild(node);
  renderMathIn(node);
  scrollChatBottom();
}

function switchMobilePane(pane) {
  const panes = { left: els.leftPane, center: els.centerPane, right: els.rightPane };
  Object.values(panes).forEach((p) => p && p.classList.remove('active-mobile-pane'));
  if (panes[pane]) panes[pane].classList.add('active-mobile-pane');

  document.querySelectorAll('.mobile-pane-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.pane === pane);
  });
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Lỗi kết nối máy chủ');
  }
  return data;
}

function updateAiPill(serverAiEnabled) {
  const active = Boolean(serverAiEnabled || window.AppState.geminiKey);
  els.aiStatusPill.textContent = active
    ? 'AI Gemini đã bật · Sẵn sàng chấm ảnh'
    : 'Chưa có Gemini Key · Bấm để nhập';
  els.aiStatusPill.className = `pill pill-btn ${active ? 'pill-ai' : 'pill-muted'}`;
}

async function initApp() {
  const data = await apiJson('/api/curriculum');
  window.AppState.curriculum = data.curriculum;
  window.AppState.levelNames = data.levelNames;
  window.AppState.questionCounts = data.questionCounts;
  updateAiPill(data.aiEnabled);
  renderCurriculum();

  const savedStudent = localStorage.getItem('math8_student');
  if (savedStudent) {
    try {
      const parsed = JSON.parse(savedStudent);
      await loginStudent(parsed.name, parsed.class_name, parsed.student_code, true);
    } catch {
      localStorage.removeItem('math8_student');
    }
  }
}

function renderCurriculum() {
  const container = els.curriculumList;
  container.innerHTML = '';
  const filter = window.AppState.volumeFilter;
  const search = (window.AppState.topicSearch || '').trim().toLowerCase();

  for (const ch of window.AppState.curriculum) {
    if (filter !== 'all' && String(ch.volume) !== filter) continue;

    const matchingTopics = ch.topics.filter((t) => {
      if (!search) return true;
      return (
        t.name.toLowerCase().includes(search) ||
        ch.title.toLowerCase().includes(search) ||
        ch.code.toLowerCase().includes(search)
      );
    });
    if (matchingTopics.length === 0) continue;

    const group = document.createElement('div');
    group.className = 'chapter-group';
    group.innerHTML = `
      <div class="chapter-title">
        <span>${escapeHtml(ch.code)}: ${escapeHtml(ch.title)}</span>
        <span class="vol-tag">Tập ${ch.volume}</span>
      </div>
    `;

    for (const topic of matchingTopics) {
      const prog = window.AppState.progressByTopic[topic.id];
      const qCount = window.AppState.questionCounts[topic.id] || 0;
      const lv = prog?.current_level || 0;
      const isActive = window.AppState.activeTopic?.id === topic.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `topic-item ${isActive ? 'active' : ''}`;
      btn.innerHTML = `
        <div class="topic-item-name">${escapeHtml(topic.name)}</div>
        <div class="topic-item-meta">
          <span>${qCount} câu (Mức 1→4)</span>
          ${
            lv > 0
              ? `<span class="lv-pill lv-${lv}">Mức ${lv}</span>`
              : `<span class="muted">Chưa test</span>`
          }
        </div>
      `;
      btn.addEventListener('click', () => {
        selectTopic(ch, topic);
        switchMobilePane('center');
      });
      group.appendChild(btn);
    }
    container.appendChild(group);
  }

  if (container.children.length === 0) {
    container.innerHTML = '<p class="muted small" style="padding:12px">Không tìm thấy chuyên đề phù hợp.</p>';
  }
}

function selectTopic(chapter, topic) {
  window.AppState.activeTopic = {
    ...topic,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    volume: chapter.volume
  };
  window.AppState.diagnosticSession = null;
  window.AppState.practiceQuestion = null;

  els.activeTopicChapter.textContent = `Tập ${chapter.volume} · ${chapter.code}: ${chapter.title}`;
  els.activeTopicTitle.textContent = topic.name;
  els.btnStartDiagnostic.disabled = false;
  els.btnStartPractice.disabled = false;

  renderCurriculum();
  refreshRightSidebar();

  const prog = window.AppState.progressByTopic[topic.id];
  const greeting = prog?.diagnostic_done
    ? `Em đã chọn chuyên đề **${topic.name}**.\n• Kết quả kiểm tra đầu vào gần nhất: **${prog.diagnostic_score}/${prog.diagnostic_total}**.\n• Trình độ hiện tại: **${window.AppState.levelNames[prog.current_level]}**.\n\nEm có thể bấm **"2. Luyện tập (Dễ → Khó)"** để tiếp tục lộ trình hoặc **"1. Kiểm tra trình độ"** để đánh giá lại!`
    : `Em đã chọn chuyên đề **${topic.name}** (${chapter.code}).\n${topic.description}\n\nHãy bấm **"1. Kiểm tra trình độ"** để Chatbot chấm điểm năng lực, phân tích lỗi sai và mở lộ trình từ Dễ đến Khó cho em nhé!`;

  appendMessage('bot', formatSimpleMarkdown(greeting));
}

function refreshRightSidebar() {
  const topic = window.AppState.activeTopic;
  if (!topic) return;

  els.formulasBox.innerHTML = topic.keyFormulas
    .map((f) => `<div class="formula-item">${formatSimpleMarkdown(f)}</div>`)
    .join('');
  renderMathIn(els.formulasBox);

  const prog = window.AppState.progressByTopic[topic.id];
  if (!prog) {
    els.levelLadder.classList.add('hidden');
    els.roadmapStatusBadge.className = 'badge badge-neutral';
    els.roadmapStatusBadge.textContent = 'Chưa test';
    els.roadmapList.innerHTML =
      '<p class="muted small">Hãy làm bài <strong>Kiểm tra trình độ</strong> để hệ thống lập lộ trình 4 chặng cho chuyên đề này.</p>';
    els.studentErrorsBox.innerHTML = '<p class="muted small">Chưa ghi nhận lỗi sai ở chuyên đề này.</p>';
    return;
  }

  const lv = prog.current_level || 1;
  els.levelLadder.classList.remove('hidden');
  els.levelLadder.querySelectorAll('.ladder-step').forEach((step) => {
    const stepLv = Number(step.dataset.lv);
    step.classList.toggle('active', stepLv === lv);
    step.classList.toggle('passed', stepLv < lv);
  });
  els.streakPill.textContent = `Chuỗi đúng: ${Math.max(0, prog.streak || 0)}/2`;

  els.roadmapStatusBadge.className = `badge ${lv >= 4 ? 'badge-done' : 'badge-progress'}`;
  els.roadmapStatusBadge.textContent = `Mức ${lv}/4`;
  const roadmap = prog.roadmap || [];
  els.roadmapList.innerHTML = roadmap
    .map(
      (r) => `
      <div class="roadmap-step ${escapeHtml(r.status)}">
        <div class="roadmap-step-title">
          ${r.status === 'done' ? '✓ ' : r.status === 'in_progress' ? '▶ ' : '○ '}
          ${escapeHtml(r.title)}
        </div>
        <div class="muted">${formatSimpleMarkdown(r.detail)}</div>
      </div>`
    )
    .join('');
  renderMathIn(els.roadmapList);

  const errEntries = Object.entries(prog.errorCounts || {}).sort((a, b) => b[1] - a[1]);
  if (errEntries.length === 0) {
    els.studentErrorsBox.innerHTML = '<p class="muted small">Chưa phát hiện lỗi sai lặp lại!</p>';
  } else {
    els.studentErrorsBox.innerHTML = errEntries
      .map(
        ([tag, count]) =>
          `<div class="error-row"><span>${escapeHtml(tag)}</span><span>${count} lần</span></div>`
      )
      .join('');
  }
}

async function refreshStudentProgress() {
  if (!window.AppState.student) return;
  let data;
  try {
    data = await apiJson(`/api/student/${window.AppState.student.id}/progress`);
  } catch {
    // Recover seamlessly if serverless instance restarted
    const s = window.AppState.student;
    const relogin = await apiJson('/api/student/login', {
      method: 'POST',
      body: JSON.stringify({ name: s.name, className: s.class_name, studentCode: s.student_code })
    });
    window.AppState.student = relogin.student;
    localStorage.setItem('math8_student', JSON.stringify(relogin.student));
    data = await apiJson(`/api/student/${relogin.student.id}/progress`);
  }
  window.AppState.progressByTopic = data.progressByTopic;
  renderCurriculum();
  refreshRightSidebar();

  if (data.teacherNotes && data.teacherNotes.length > 0) {
    els.teacherNotesForStudent.innerHTML = data.teacherNotes
      .map(
        (n) =>
          `<div class="note-item"><div>${escapeHtml(n.note)}</div><div class="muted small">${new Date(
            n.created_at
          ).toLocaleString('vi-VN')}</div></div>`
      )
      .join('');
  } else {
    els.teacherNotesForStudent.innerHTML = '<p class="muted small">Chưa có nhận xét mới từ giáo viên.</p>';
  }
}

function renderWelcomeHeroCard(studentName) {
  const card = document.createElement('div');
  card.className = 'hero-chat-card';
  card.innerHTML = `
    <h4>Chào mừng ${escapeHtml(studentName)} đến với Chatbot Gia Sư Toán 8 KNTT</h4>
    <div class="small muted">Sản phẩm hỗ trợ học tập của cô <strong>Lê Thị Kim Khuyên</strong> · Trường <strong>THCS Trưng Vương, Quang Minh, Hà Nội</strong></div>
    <div class="hero-steps">
      <div class="hero-step"><strong>Bước 1 · Kiểm tra trình độ</strong>Chọn 1 dạng toán ở cột trái rồi làm 5 câu đánh giá đầu vào.</div>
      <div class="hero-step"><strong>Bước 2 · Phân tích lỗi sai</strong>Xem ngay nhóm lỗi sai hay gặp và lời giải từng bước.</div>
      <div class="hero-step"><strong>Bước 3 · Lộ trình Dễ → Khó</strong>Luyện tập nâng cấp từ Mức 1 đến Mức 4 và hỏi đáp AI bất kỳ lúc nào.</div>
    </div>
  `;
  appendNode(card);
}

async function loginStudent(name, className, studentCode, silent = false) {
  const data = await apiJson('/api/student/login', {
    method: 'POST',
    body: JSON.stringify({ name, className, studentCode })
  });
  window.AppState.student = data.student;
  window.AppState.progressByTopic = data.progressByTopic;
  localStorage.setItem('math8_student', JSON.stringify(data.student));

  els.studentLoginModal.classList.add('hidden');
  els.studentBadge.classList.remove('hidden');
  els.studentBadgeText.textContent = `${data.student.name} · ${data.student.class_name} (${data.student.student_code})`;

  renderCurriculum();
  await refreshStudentProgress();

  if (!silent || els.chatStream.children.length === 0) {
    els.chatStream.innerHTML = '';
    renderWelcomeHeroCard(data.student.name);
  }
}

// ==================== DIAGNOSTIC QUIZ FLOW ====================
async function startDiagnostic() {
  const topic = window.AppState.activeTopic;
  if (!topic || !window.AppState.student) return;

  const data = await apiJson('/api/diagnostic/start', {
    method: 'POST',
    body: JSON.stringify({ topicId: topic.id })
  });

  window.AppState.diagnosticSession = {
    topicId: topic.id,
    questions: data.questions,
    currentIdx: 0,
    answers: []
  };
  window.AppState.practiceQuestion = null;

  appendMessage(
    'bot',
    formatSimpleMarkdown(
      `Bắt đầu **Bài kiểm tra trình độ** dạng **${topic.name}** gồm **${data.questions.length} câu hỏi** (từ Nhận biết → Vận dụng cao). Em hãy chọn đáp án đúng nhất nhé!`
    )
  );
  renderNextDiagnosticQuestion();
}

function renderNextDiagnosticQuestion() {
  const session = window.AppState.diagnosticSession;
  if (!session) return;

  const q = session.questions[session.currentIdx];
  const progressPct = Math.round(((session.currentIdx + 1) / session.questions.length) * 100);
  const card = buildQuestionCard({
    badgeText: `Kiểm tra trình độ · Câu ${session.currentIdx + 1}/${session.questions.length}`,
    progressPct,
    question: q,
    submitLabel: session.currentIdx + 1 === session.questions.length ? 'Nộp bài & Phân tích' : 'Câu tiếp theo →',
    onSubmit: async (answer, cardEl) => {
      cardEl.querySelectorAll('button, input').forEach((el) => (el.disabled = true));
      session.answers.push({ questionId: q.id, answer });
      session.currentIdx += 1;

      if (session.currentIdx < session.questions.length) {
        renderNextDiagnosticQuestion();
      } else {
        await submitDiagnosticSession();
      }
    }
  });
  appendNode(card);
}

async function submitDiagnosticSession() {
  const session = window.AppState.diagnosticSession;
  if (!session) return;

  const loading = appendTypingIndicator('Đang chấm bài, phân tích các lỗi sai và lập lộ trình...');
  try {
    const data = await apiJson('/api/diagnostic/submit', {
      method: 'POST',
      body: JSON.stringify({
        studentId: window.AppState.student.id,
        topicId: session.topicId,
        answers: session.answers,
        geminiKey: window.AppState.geminiKey
      })
    });
    loading.row.remove();

    window.AppState.progressByTopic = data.progressByTopic;
    window.AppState.diagnosticSession = null;
    renderCurriculum();
    refreshRightSidebar();

    renderDiagnosticReportCard(data);
  } catch (err) {
    loading.bubble.textContent = `Lỗi khi chấm bài: ${err.message}`;
  }
}

function renderDiagnosticReportCard(data) {
  const { placement, results } = data;
  const errEntries = Object.entries(placement.errorCounts || {});

  const card = document.createElement('div');
  card.className = 'report-card';
  card.innerHTML = `
    <div class="quiz-meta">
      <span>PHIẾU PHÂN TÍCH KẾT QUẢ &amp; LỖI SAI</span>
      <span class="lv-pill lv-${placement.initialLevel}">${escapeHtml(placement.levelName)}</span>
    </div>
    <div class="report-grid">
      <div class="report-stat"><strong>${placement.score}/${placement.total}</strong><span class="small muted">Số câu đúng</span></div>
      <div class="report-stat"><strong>${Math.round(placement.ratio * 100)}%</strong><span class="small muted">Độ chính xác</span></div>
      <div class="report-stat"><strong>Mức ${placement.initialLevel}/4</strong><span class="small muted">${escapeHtml(placement.masteryLabel)}</span></div>
    </div>
    ${
      errEntries.length > 0
        ? `<div style="margin-bottom:10px"><strong>Các lỗi sai phát hiện:</strong> ${errEntries
            .map(([tag, c]) => `<span class="tag-err">${escapeHtml(tag)} (${c})</span>`)
            .join(' ')}</div>`
        : `<div style="margin-bottom:10px"><span class="tag-ok">Tuyệt vời! Em không mắc lỗi sai hệ thống nào.</span></div>`
    }
    <div>
      ${results
        .map(
          (r, i) => `
        <div class="report-item">
          <div>
            <strong>Câu ${i + 1} (${escapeHtml(r.levelName)}):</strong>
            ${r.isCorrect ? '<span class="tag-ok">Đúng</span>' : `<span class="tag-err">Sai · ${escapeHtml(r.errorTag)}</span>`}
          </div>
          <div style="margin:4px 0">${formatSimpleMarkdown(r.prompt)}</div>
          <div class="small">Em chọn: <strong>${escapeHtml(r.studentAnswer)}</strong> · Đáp án đúng: <strong>${escapeHtml(r.correctAnswer)}</strong></div>
          <div class="small muted" style="margin-top:3px">${formatSimpleMarkdown(r.feedback)}</div>
        </div>`
        )
        .join('')}
    </div>
    <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap">
      <button type="button" class="btn btn-accent js-start-adaptive-after-report">Luyện tập theo lộ trình (từ Mức ${placement.initialLevel}) →</button>
    </div>
  `;

  card.querySelector('.js-start-adaptive-after-report').addEventListener('click', () => {
    startAdaptivePractice();
  });
  appendNode(card);
}

// ==================== ADAPTIVE PRACTICE (EASY -> HARD) ====================
async function startAdaptivePractice(preferredLevel = null) {
  const topic = window.AppState.activeTopic;
  if (!topic || !window.AppState.student) return;

  window.AppState.diagnosticSession = null;
  const data = await apiJson('/api/practice/next', {
    method: 'POST',
    body: JSON.stringify({
      studentId: window.AppState.student.id,
      topicId: topic.id,
      preferredLevel
    })
  });

  window.AppState.practiceQuestion = data.question;
  const card = buildQuestionCard({
    badgeText: `Luyện tập thích ứng · ${data.levelName}`,
    progressPct: (data.currentLevel / 4) * 100,
    question: data.question,
    submitLabel: 'Kiểm tra đáp án',
    onSubmit: async (answer, cardEl) => {
      cardEl.querySelectorAll('button, input').forEach((el) => (el.disabled = true));
      await submitPracticeAnswer(data.question.id, answer);
    }
  });
  appendNode(card);
}

async function submitPracticeAnswer(questionId, answer) {
  const topic = window.AppState.activeTopic;
  const res = await apiJson('/api/practice/submit', {
    method: 'POST',
    body: JSON.stringify({
      studentId: window.AppState.student.id,
      topicId: topic.id,
      questionId,
      answer,
      geminiKey: window.AppState.geminiKey
    })
  });

  window.AppState.progressByTopic = res.progressByTopic;
  renderCurriculum();
  refreshRightSidebar();

  const fb = document.createElement('div');
  fb.className = `feedback-card ${res.isCorrect ? 'ok' : 'wrong'}`;

  let levelNote = '';
  if (res.levelChange > 0) {
    levelNote = `<div style="margin-top:6px"><strong>Chúc mừng!</strong> Em làm đúng 2 câu liên tiếp nên đã được nâng lên <strong>${escapeHtml(
      res.newLevelName
    )}</strong>!</div>`;
  } else if (res.levelChange < 0) {
    levelNote = `<div style="margin-top:6px">Hệ thống tạm lùi về <strong>${escapeHtml(
      res.newLevelName
    )}</strong> để em củng cố chắc chắn trước khi tăng độ khó trở lại.</div>`;
  }

  fb.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px">
      <strong>${res.isCorrect ? '✓ Chính xác!' : '✗ Chưa đúng'}</strong>
      ${res.errorTag ? `<span class="tag-err">${escapeHtml(res.errorTag)}</span>` : `<span class="lv-pill lv-${res.newLevel}">${escapeHtml(res.newLevelName)}</span>`}
    </div>
    <div>${formatSimpleMarkdown(res.feedback)}</div>
    ${levelNote}
    <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap">
      <button type="button" class="btn btn-primary js-next-practice">Làm câu tiếp theo (${escapeHtml(res.newLevelName)}) →</button>
      ${
        res.newLevel > 1
          ? `<button type="button" class="btn btn-outline js-easier-practice">Ôn lại câu dễ hơn (Mức ${res.newLevel - 1})</button>`
          : ''
      }
    </div>
  `;

  fb.querySelector('.js-next-practice').addEventListener('click', () => startAdaptivePractice());
  const easierBtn = fb.querySelector('.js-easier-practice');
  if (easierBtn) {
    easierBtn.addEventListener('click', () => startAdaptivePractice(res.newLevel - 1));
  }
  appendNode(fb);
}

// ==================== SHARED QUESTION CARD BUILDER ====================
function buildQuestionCard({ badgeText, progressPct = 0, question, submitLabel, onSubmit }) {
  const card = document.createElement('div');
  card.className = 'quiz-card';
  const letters = ['A', 'B', 'C', 'D'];
  let selectedVal = '';

  card.innerHTML = `
    ${
      progressPct > 0
        ? `<div class="quiz-progress-track"><div class="quiz-progress-fill" style="width:${progressPct}%"></div></div>`
        : ''
    }
    <div class="quiz-meta">
      <span>${escapeHtml(badgeText)}</span>
      <span class="lv-pill lv-${question.level}">Mức ${question.level}</span>
    </div>
    <div class="quiz-prompt">${formatSimpleMarkdown(question.prompt)}</div>
    <div class="quiz-body"></div>
    <div class="hint-box hidden">${formatSimpleMarkdown(question.hint || 'Hãy đọc kỹ đề bài và kiểm tra lại điều kiện.')}</div>
    <div class="quiz-footer">
      <button type="button" class="btn btn-outline js-hint-btn">Xem gợi ý</button>
      <button type="button" class="btn btn-primary js-submit-q" disabled>${escapeHtml(submitLabel)}</button>
    </div>
  `;

  const bodyEl = card.querySelector('.quiz-body');
  const submitBtn = card.querySelector('.js-submit-q');
  const hintBtn = card.querySelector('.js-hint-btn');
  const hintBox = card.querySelector('.hint-box');

  hintBtn.addEventListener('click', () => {
    hintBox.classList.toggle('hidden');
    renderMathIn(hintBox);
  });

  if (question.type === 'mcq' && Array.isArray(question.options)) {
    const optsWrap = document.createElement('div');
    optsWrap.className = 'quiz-options';
    question.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.innerHTML = `<span class="opt-letter">${letters[idx] || idx + 1}</span><span>${formatSimpleMarkdown(opt)}</span>`;
      btn.addEventListener('click', () => {
        optsWrap.querySelectorAll('.opt-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedVal = opt;
        submitBtn.disabled = false;
      });
      optsWrap.appendChild(btn);
    });
    bodyEl.appendChild(optsWrap);
  } else {
    const row = document.createElement('div');
    row.className = 'quiz-input-row';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'Nhập đáp số của em (VD: 5 hoặc 0.5 hoặc 3/4)...';
    inp.addEventListener('input', () => {
      selectedVal = inp.value.trim();
      submitBtn.disabled = selectedVal.length === 0;
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && selectedVal) {
        e.preventDefault();
        onSubmit(selectedVal, card);
      }
    });
    row.appendChild(inp);
    bodyEl.appendChild(row);
  }

  submitBtn.addEventListener('click', () => {
    if (selectedVal) onSubmit(selectedVal, card);
  });

  return card;
}

// ==================== IMAGE ATTACHMENT & CAMERA ====================
function clearAttachment() {
  window.AppState.pendingAttachment = null;
  els.attachmentPreview.classList.add('hidden');
  els.attachmentThumb.src = '';
  els.imageUploadInput.value = '';
  els.cameraFallbackInput.value = '';
}

function setAttachment({ dataUrl, base64, mime, name }) {
  window.AppState.pendingAttachment = { dataUrl, base64, mime, name };
  els.attachmentThumb.src = dataUrl;
  els.attachmentName.textContent = name || 'Ảnh bài làm của em';
  els.attachmentPreview.classList.remove('hidden');
}

function compressImageBlob(fileOrBlob, fileName = 'bai_lam.jpg') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải là ảnh hợp lệ.'));
      img.onload = () => {
        const maxSide = 1280;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1];
        resolve({ dataUrl, base64, mime: 'image/jpeg', name: fileName });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

async function handleImageSelected(file) {
  if (!file) return;
  try {
    const compressed = await compressImageBlob(file, file.name || 'bai_lam.jpg');
    setAttachment(compressed);
    els.chatInput.focus();
  } catch (err) {
    appendMessage('bot', escapeHtml(err.message));
  }
}

function stopCameraStream() {
  if (window.AppState.cameraStream) {
    window.AppState.cameraStream.getTracks().forEach((t) => t.stop());
    window.AppState.cameraStream = null;
  }
  els.cameraVideo.srcObject = null;
}

function closeCameraModal() {
  stopCameraStream();
  els.cameraModal.classList.add('hidden');
}

async function openCameraModal() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    els.cameraFallbackInput.click();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    window.AppState.cameraStream = stream;
    els.cameraVideo.srcObject = stream;
    els.cameraModal.classList.remove('hidden');
  } catch {
    // Fallback to native file/camera picker if webcam unavailable or blocked
    els.cameraFallbackInput.click();
  }
}

// ==================== CHAT INTERACTION ====================
async function sendChatMessage(text) {
  const att = window.AppState.pendingAttachment;
  const trimmed = String(text || '').trim();
  if (!window.AppState.student || (!trimmed && !att)) return;

  const displayMsg = trimmed || 'Hãy chấm bài làm trong ảnh này và chỉ ra lỗi sai giúp em.';
  let userHtml = '';
  if (att) {
    userHtml += `<img class="chat-img-thumb" src="${att.dataUrl}" alt="Ảnh bài làm" />`;
  }
  userHtml += escapeHtml(displayMsg);
  appendMessage('user', userHtml);

  const payload = {
    studentId: window.AppState.student.id,
    topicId: window.AppState.activeTopic?.id || '',
    message: displayMsg,
    geminiKey: window.AppState.geminiKey,
    imageBase64: att ? att.base64 : '',
    imageMime: att ? att.mime : ''
  };
  clearAttachment();

  const pending = appendTypingIndicator(
    att ? 'AI đang đọc ảnh bài làm và chấm từng bước...' : 'Gia sư AI đang soạn câu trả lời...'
  );

  try {
    const data = await apiJson('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    pending.bubble.innerHTML = formatSimpleMarkdown(data.reply);
    if (data.needsApiKey) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.style.marginTop = '10px';
      btn.textContent = 'Nhập Gemini API Key ngay';
      btn.addEventListener('click', () => els.btnQuickApiKey.click());
      pending.bubble.appendChild(document.createElement('br'));
      pending.bubble.appendChild(btn);
    }
    renderMathIn(pending.bubble);
    scrollChatBottom();
  } catch (err) {
    pending.bubble.textContent = `Lỗi: ${err.message}`;
  }
}

// ==================== EVENT LISTENERS ====================
els.studentLoginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('loginName').value.trim();
  const className = document.getElementById('loginClass').value.trim();
  const studentCode = document.getElementById('loginCode').value.trim();
  await loginStudent(name, className, studentCode);
});

document.querySelectorAll('[data-demo-code]').forEach((btn) => {
  btn.addEventListener('click', () => {
    loginStudent(btn.dataset.demoName, btn.dataset.demoClass, btn.dataset.demoCode);
  });
});

els.switchStudentBtn.addEventListener('click', () => {
  els.studentLoginModal.classList.remove('hidden');
});

document.querySelectorAll('.vol-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.vol-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    window.AppState.volumeFilter = btn.dataset.vol;
    renderCurriculum();
  });
});

els.topicSearchInput.addEventListener('input', () => {
  window.AppState.topicSearch = els.topicSearchInput.value;
  renderCurriculum();
});

document.querySelectorAll('.mobile-pane-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchMobilePane(btn.dataset.pane));
});

els.btnStartDiagnostic.addEventListener('click', startDiagnostic);
els.btnStartPractice.addEventListener('click', () => startAdaptivePractice());

els.chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = els.chatInput.value.trim();
  if (!text && !window.AppState.pendingAttachment) return;
  els.chatInput.value = '';
  sendChatMessage(text);
});

els.btnUploadImage.addEventListener('click', () => els.imageUploadInput.click());
els.imageUploadInput.addEventListener('change', (e) => handleImageSelected(e.target.files[0]));
els.cameraFallbackInput.addEventListener('change', (e) => handleImageSelected(e.target.files[0]));
els.btnRemoveAttachment.addEventListener('click', clearAttachment);

els.btnCaptureCamera.addEventListener('click', openCameraModal);
els.closeCameraModal.addEventListener('click', closeCameraModal);
els.btnSwitchToFile.addEventListener('click', () => {
  closeCameraModal();
  els.imageUploadInput.click();
});
els.btnSnapPhoto.addEventListener('click', () => {
  const video = els.cameraVideo;
  if (!video.videoWidth || !video.videoHeight) return;
  const maxSide = 1280;
  let w = video.videoWidth;
  let h = video.videoHeight;
  if (w > maxSide || h > maxSide) {
    if (w >= h) {
      h = Math.round((h * maxSide) / w);
      w = maxSide;
    } else {
      w = Math.round((w * maxSide) / h);
      h = maxSide;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(video, 0, 0, w, h);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = dataUrl.split(',')[1];
  setAttachment({ dataUrl, base64, mime: 'image/jpeg', name: `anh_chup_${Date.now()}.jpg` });
  closeCameraModal();
  els.chatInput.focus();
});

els.chatInput.addEventListener('paste', (e) => {
  const items = e.clipboardData?.items || [];
  for (const item of items) {
    if (item.type && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        handleImageSelected(file);
        break;
      }
    }
  }
});

document.querySelectorAll('.prompt-chip').forEach((chip) => {
  chip.addEventListener('click', () => sendChatMessage(chip.dataset.prompt));
});

// Tabs: Student <-> Teacher
els.tabStudentBtn.addEventListener('click', () => {
  els.tabStudentBtn.classList.add('active');
  els.tabTeacherBtn.classList.remove('active');
  els.studentView.classList.remove('hidden');
  els.mobilePaneNav.classList.remove('hidden');
  els.teacherView.classList.add('hidden');
  if (window.AppState.student) els.studentBadge.classList.remove('hidden');
  refreshStudentProgress();
});

els.tabTeacherBtn.addEventListener('click', () => {
  els.tabTeacherBtn.classList.add('active');
  els.tabStudentBtn.classList.remove('active');
  els.teacherView.classList.remove('hidden');
  els.studentView.classList.add('hidden');
  els.mobilePaneNav.classList.add('hidden');
  els.studentBadge.classList.add('hidden');
  if (typeof window.onOpenTeacherTab === 'function') {
    window.onOpenTeacherTab();
  }
});

// Quick API Key Modal
function openQuickApiKeyModal() {
  document.getElementById('teacherOnlySettings').classList.add('hidden');
  document.getElementById('apiVerifyStatus').classList.add('hidden');
  els.settingGeminiKey.value = window.AppState.geminiKey || '';
  els.settingsModal.classList.remove('hidden');
}

els.btnQuickApiKey.addEventListener('click', openQuickApiKeyModal);
els.aiStatusPill.addEventListener('click', openQuickApiKeyModal);

document.getElementById('btnVerifyGeminiKey').addEventListener('click', async () => {
  const key = els.settingGeminiKey.value.trim();
  const statusEl = document.getElementById('apiVerifyStatus');
  statusEl.classList.remove('hidden');
  statusEl.style.color = '#334155';
  statusEl.textContent = 'Đang kiểm tra kết nối tới Gemini AI...';
  try {
    const res = await apiJson('/api/ai/verify-key', {
      method: 'POST',
      body: JSON.stringify({ apiKey: key })
    });
    statusEl.style.color = '#15803d';
    statusEl.textContent = `✓ ${res.message}`;
  } catch (err) {
    statusEl.style.color = '#dc2626';
    statusEl.textContent = `✗ ${err.message}`;
  }
});

document.getElementById('btnClearGeminiKey').addEventListener('click', () => {
  els.settingGeminiKey.value = '';
  window.AppState.geminiKey = '';
  localStorage.removeItem('math8_gemini_key');
  const statusEl = document.getElementById('apiVerifyStatus');
  statusEl.classList.remove('hidden');
  statusEl.style.color = '#64748b';
  statusEl.textContent = 'Đã xóa Gemini API Key khỏi trình duyệt.';
  updateAiPill(false);
});

els.closeSettingsModal.addEventListener('click', () => {
  els.settingsModal.classList.add('hidden');
});

els.settingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const key = els.settingGeminiKey.value.trim();
  const newPin = document.getElementById('settingNewPin').value.trim();

  if (window.TeacherState?.pin && !document.getElementById('teacherOnlySettings').classList.contains('hidden')) {
    await apiJson('/api/teacher/settings', {
      method: 'POST',
      headers: { 'x-teacher-pin': window.TeacherState.pin },
      body: JSON.stringify({ geminiApiKey: key, newTeacherPin: newPin })
    });
    if (newPin.length >= 4) {
      window.TeacherState.pin = newPin;
    }
  } else {
    window.AppState.geminiKey = key;
    localStorage.setItem('math8_gemini_key', key);
  }
  updateAiPill(Boolean(key));
  els.settingsModal.classList.add('hidden');
});

initApp();
