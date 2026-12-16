window.AppState = {
  curriculum: [],
  levelNames: {},
  questionCounts: {},
  student: null,
  progressByTopic: {},
  activeChapter: null,
  activeTopic: null,
  volumeFilter: 0,
  collapsedChapters: new Set(),
  geminiKey: localStorage.getItem('math8_gemini_key') || '',
  serverAiEnabled: false,
  view: 'student',
  diagnosticSession: null,
  practiceQuestion: null,
  pendingAttachment: null,
  cameraStream: null
};

const $ = (id) => document.getElementById(id);

const levelLabels = ['Nền tảng', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSimpleMarkdown(str) {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function normalizeText(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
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

let toastTimer;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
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

function scrollBottom() {
  requestAnimationFrame(() => {
    const conv = $('conversation');
    if (conv) conv.scrollTop = conv.scrollHeight;
  });
}

function addMessage(who, htmlContent, scroll = true) {
  const row = document.createElement('div');
  row.className = `message ${who === 'user' ? 'user' : 'bot'}`;
  row.innerHTML = `
    <div class="${who === 'user' ? 'avatar' : 'bot-avatar'}">${who === 'user' ? 'HS' : '∑'}</div>
    <div class="bubble-wrap">
      <div class="message-name">${who === 'user' ? 'Em' : 'Gia sư Toán 8'}</div>
      <div class="bubble">${htmlContent}</div>
    </div>
  `;
  $('messages').appendChild(row);
  const bubble = row.querySelector('.bubble');
  renderMathIn(bubble);
  if (scroll) scrollBottom();
  return { row, bubble };
}

function addTypingMessage(label = 'Gia sư AI đang phân tích...') {
  return addMessage(
    'bot',
    `<div style="display:flex;align-items:center;gap:8px"><div class="typing-dots"><span></span><span></span><span></span></div><span style="font-size:12px;color:var(--muted)">${escapeHtml(
      label
    )}</span></div>`
  );
}

function updateAiStatusUI() {
  const active = Boolean(window.AppState.serverAiEnabled || window.AppState.geminiKey);
  const pill = $('aiStatusPill');
  const foot = $('sidebarFootText');
  if (active) {
    pill.textContent = 'AI Gemini đã bật · Chấm ảnh';
    pill.classList.add('active');
    foot.textContent = 'AI Gemini đã bật · Ngân hàng 90 câu';
  } else {
    pill.textContent = 'Chưa có Gemini Key · Nhập Key';
    pill.classList.remove('active');
    foot.textContent = 'Ngân hàng 90 câu · Nhập Key để dùng AI';
  }
}

function updateProfileUI() {
  const st = window.AppState.student;
  const name = st?.name || 'Học sinh';
  const cls = st?.class_name || '8A1';
  $('studentName').innerHTML = `${escapeHtml(name)}<br><small style="font-weight:400;color:var(--muted)">Lớp ${escapeHtml(
    cls
  )}</small>`;
  $('greeting').textContent = st?.name && st.name !== 'Học sinh'
    ? `Chào ${st.name}! Cùng khám phá Toán 8.`
    : 'Chào em! Cùng khám phá Toán 8.';
}

async function ensureStudentSession(name = 'Học sinh', className = '8A1', studentCode = '') {
  const data = await apiJson('/api/student/login', {
    method: 'POST',
    body: JSON.stringify({ name, className, studentCode })
  });
  window.AppState.student = data.student;
  window.AppState.progressByTopic = data.progressByTopic;
  localStorage.setItem('math8_student', JSON.stringify(data.student));
  updateProfileUI();
  return data.student;
}

async function refreshStudentProgress() {
  if (!window.AppState.student) return;
  let data;
  try {
    data = await apiJson(`/api/student/${window.AppState.student.id}/progress`);
  } catch {
    const s = window.AppState.student;
    await ensureStudentSession(s.name, s.class_name, s.student_code);
    data = await apiJson(`/api/student/${window.AppState.student.id}/progress`);
  }
  window.AppState.progressByTopic = data.progressByTopic;
  renderChapters();
  renderInsights(data.teacherNotes || []);
}

// ==================== CHAPTERS & TOPICS ====================
function renderChapters() {
  const term = normalizeText($('search').value.trim());
  let html = '';

  window.AppState.curriculum.forEach((ch, idx) => {
    if (window.AppState.volumeFilter && window.AppState.volumeFilter !== ch.volume) return;
    const chMatch = normalizeText(ch.title).includes(term) || normalizeText(ch.code).includes(term);
    const topics = ch.topics.filter((t) => chMatch || normalizeText(t.name).includes(term));
    if (!topics.length) return;

    const roman = ch.code.replace('Chương ', '').trim() || String(idx + 1);
    const isCollapsed = window.AppState.collapsedChapters.has(ch.id) && !term;

    html += `
      <div class="chapter ${isCollapsed ? 'collapsed' : ''}">
        <button class="chapter-toggle" type="button" data-ch-id="${escapeHtml(ch.id)}">
          <span class="chapter-num">${escapeHtml(roman)}</span>
          <span>${escapeHtml(ch.title)}</span>
          <span class="chevron">⌄</span>
        </button>
        <div class="topics">
          ${topics
            .map((t) => {
              const prog = window.AppState.progressByTopic[t.id];
              const qCount = window.AppState.questionCounts[t.id] || 6;
              const active = window.AppState.activeTopic?.id === t.id;
              const done = Boolean(prog?.diagnostic_done);
              return `
                <button class="topic ${active ? 'active' : ''}" type="button" data-ch-id="${escapeHtml(
                ch.id
              )}" data-topic-id="${escapeHtml(t.id)}">
                  ${escapeHtml(t.name)}
                  <span class="topic-meta">
                    <span>${qCount} câu hỏi (Mức 1→4)</span>
                    <span class="${done ? 'done' : ''}">${done ? `Đã test · Mức ${prog.current_level}` : 'Chưa kiểm tra'}</span>
                  </span>
                </button>`;
            })
            .join('')}
        </div>
      </div>`;
  });

  const container = $('chapters');
  container.innerHTML = html || '<div class="empty">Không tìm thấy chuyên đề phù hợp.</div>';

  container.querySelectorAll('.chapter-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.chId;
      if (window.AppState.collapsedChapters.has(id)) {
        window.AppState.collapsedChapters.delete(id);
      } else {
        window.AppState.collapsedChapters.add(id);
      }
      renderChapters();
    });
  });

  container.querySelectorAll('.topic').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = window.AppState.curriculum.find((c) => c.id === btn.dataset.chId);
      const t = ch?.topics.find((x) => x.id === btn.dataset.topicId);
      if (ch && t) selectTopic(ch, t);
    });
  });
}

function selectTopic(chapter, topic) {
  if (window.AppState.diagnosticSession && !confirm('Em có muốn dừng bài kiểm tra đang làm để đổi chuyên đề không?')) {
    return;
  }
  window.AppState.activeChapter = chapter;
  window.AppState.activeTopic = {
    ...topic,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    volume: chapter.volume
  };
  window.AppState.diagnosticSession = null;
  window.AppState.practiceQuestion = null;

  $('breadcrumb').textContent = `Tập ${chapter.volume}  /  ${chapter.code} · ${chapter.title}`;
  $('topicTitle').textContent = topic.name;
  $('messages').innerHTML = '';

  renderChapters();
  refreshStudentProgress();

  const qCount = window.AppState.questionCounts[topic.id] || 6;
  const prog = window.AppState.progressByTopic[topic.id];
  const introExtra = prog?.diagnostic_done
    ? `<p>Kết quả kiểm tra gần nhất: <strong>${prog.diagnostic_score}/${prog.diagnostic_total}</strong> · Trình độ hiện tại: <strong>Cấp ${prog.current_level} (${levelLabels[prog.current_level - 1]})</strong>.</p>`
    : `<p>Hãy bắt đầu bằng bài kiểm tra trình độ để đánh giá năng lực, hoặc em có thể tải/chụp ảnh bài làm lên để AI chấm từng bước.</p>`;

  addMessage(
    'bot',
    `<p>Chào em! Gia sư AI đang đồng hành với em ở chuyên đề <strong>${escapeHtml(topic.name)}</strong> (${qCount} câu hỏi).</p>
     <p>${escapeHtml(topic.description)}</p>
     ${introExtra}
     <div class="quick-actions">
       <button class="chip js-quick" data-q="Tóm tắt công thức">Tóm tắt công thức</button>
       <button class="chip js-quick" data-q="Gợi ý cách làm dạng này">Gợi ý cách học</button>
       <button class="chip js-quick" data-q="Lộ trình của em">Lộ trình của em</button>
       <button class="chip js-open-key">Cài đặt Gemini API Key</button>
     </div>`,
    false
  );
  $('conversation').scrollTop = 0;
  document.querySelector('.syllabus').classList.remove('mobile-open');
}

function renderInsights(teacherNotes = null) {
  const topic = window.AppState.activeTopic;
  if (!topic) return;

  const prog = window.AppState.progressByTopic[topic.id];
  const done = Boolean(prog?.diagnostic_done);
  const pct = done && prog.diagnostic_total ? Math.round((prog.diagnostic_score / prog.diagnostic_total) * 100) : 0;
  const currentLv = prog?.current_level || 1;

  $('testStatus').textContent = done ? `Đã kiểm tra · Cấp ${currentLv}` : 'Chưa kiểm tra';
  $('progressValue').textContent = `${pct}%`;
  $('progressFraction').textContent = done ? `${prog.diagnostic_score}/${prog.diagnostic_total} câu` : '—';
  $('progressBar').style.width = `${pct}%`;

  $('progressDescription').textContent = done
    ? `Trình độ hiện tại: Cấp ${currentLv} · ${levelLabels[currentLv - 1]}. Làm đúng 2 câu liên tiếp để tăng cấp!`
    : 'Hãy kiểm tra trình độ để xác định bước học phù hợp với em.';

  $('levels').innerHTML = levelLabels
    .map(
      (label, i) => `
      <div class="level ${done && i + 1 <= currentLv ? 'unlocked' : ''}">
        <span>${i + 1}</span>
        <span>Cấp ${i + 1} · ${label}</span>
        ${done && i + 1 === currentLv ? '<span class="level-current">Hiện tại</span>' : ''}
      </div>`
    )
    .join('');

  const errEntries = Object.entries(prog?.errorCounts || {}).sort((a, b) => b[1] - a[1]);
  $('errors').innerHTML = errEntries.length
    ? errEntries
        .map(
          ([tag, count]) =>
            `<div class="error-item"><strong>${escapeHtml(tag)}</strong><br>Gặp phải: ${count} lần</div>`
        )
        .join('')
    : '<p>Chưa ghi nhận lỗi sai ở chuyên đề này.</p>';

  const knEl = $('knowledge');
  knEl.innerHTML = (topic.keyFormulas || [])
    .map((f) => `<div class="knowledge">${formatSimpleMarkdown(f)}</div>`)
    .join('');
  renderMathIn(knEl);

  if (teacherNotes !== null) {
    $('noteBox').innerHTML = teacherNotes.length
      ? teacherNotes
          .map(
            (n) =>
              `<div class="teacher-note-item"><div>${escapeHtml(n.note)}</div><small style="color:var(--muted)">${new Date(
                n.created_at
              ).toLocaleString('vi-VN')}</small></div>`
          )
          .join('')
      : 'Chưa có nhận xét ở chuyên đề này.';
  }
}

// ==================== DIAGNOSTIC QUIZ FLOW ====================
async function startDiagnostic() {
  const topic = window.AppState.activeTopic;
  if (!topic) return;
  if (window.AppState.view !== 'student') setView('student');

  if (window.AppState.diagnosticSession && !confirm('Bài kiểm tra hiện tại chưa hoàn thành. Bắt đầu bài mới?')) {
    return;
  }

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

  addMessage('user', 'Em muốn làm bài kiểm tra trình độ.');
  renderDiagnosticQuestionCard();
}

function renderDiagnosticQuestionCard() {
  const session = window.AppState.diagnosticSession;
  if (!session) return;
  const q = session.questions[session.currentIdx];
  const pct = Math.round(((session.currentIdx + 1) / session.questions.length) * 100);

  const card = buildQuizCard({
    title: `KIỂM TRA TRÌNH ĐỘ · MỨC ${q.level}`,
    metaRight: `Câu ${session.currentIdx + 1}/${session.questions.length}`,
    progressPct: pct,
    question: q,
    submitLabel: session.currentIdx + 1 === session.questions.length ? 'Nộp bài & Phân tích' : 'Câu tiếp theo →',
    onSubmit: async (answer, wrapper) => {
      wrapper.querySelectorAll('button, input').forEach((el) => (el.disabled = true));
      session.answers.push({ questionId: q.id, answer });
      session.currentIdx += 1;
      if (session.currentIdx < session.questions.length) {
        renderDiagnosticQuestionCard();
      } else {
        await submitDiagnosticSession();
      }
    }
  });
  addMessage('bot', '');
  const lastBubble = $('messages').lastElementChild.querySelector('.bubble');
  lastBubble.innerHTML = '';
  lastBubble.appendChild(card);
  renderMathIn(lastBubble);
  scrollBottom();
  setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40);
}

async function submitDiagnosticSession() {
  const session = window.AppState.diagnosticSession;
  if (!session) return;
  const loading = addTypingMessage('Đang chấm bài, phân tích lỗi sai và lập lộ trình...');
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
    renderChapters();
    renderInsights();

    const { placement, results } = data;
    const errTags = Object.entries(placement.errorCounts || {});
    const reportHtml = `
      <div class="quiz-card">
        <div class="quiz-title">
          <span>KẾT QUẢ KIỂM TRA TRÌNH ĐỘ</span>
          <span>Cấp ${placement.initialLevel}/4 · ${escapeHtml(levelLabels[placement.initialLevel - 1])}</span>
        </div>
        <div class="progress-value">${placement.score}/${placement.total} câu đúng · ${Math.round(placement.ratio * 100)}%</div>
        <p>${escapeHtml(placement.masteryLabel)}</p>
        ${
          errTags.length
            ? errTags.map(([k, v]) => `<div class="error-item"><strong>${escapeHtml(k)}</strong> (${v} lần)</div>`).join('')
            : '<div class="feedback">Tuyệt vời! Em không mắc lỗi sai hệ thống nào.</div>'
        }
        ${results
          .map(
            (r, i) => `
          <div class="feedback ${r.isCorrect ? '' : 'wrong'}">
            <strong>Câu ${i + 1}: ${r.isCorrect ? 'Đúng' : `Sai (${escapeHtml(r.errorTag)})`}</strong><br>
            ${formatSimpleMarkdown(r.feedback)}
          </div>`
          )
          .join('')}
        <div class="quick-actions">
          <button class="chip js-start-practice" data-lv="${placement.initialLevel}">Luyện tập từ Cấp ${placement.initialLevel} →</button>
          <button class="chip js-quick" data-q="Lộ trình của em">Xem lộ trình</button>
        </div>
      </div>
    `;
    addMessage('bot', reportHtml);
  } catch (err) {
    loading.bubble.textContent = `Lỗi khi chấm bài: ${err.message}`;
  }
}

// ==================== ADAPTIVE PRACTICE ====================
async function startAdaptivePractice(preferredLevel = null) {
  const topic = window.AppState.activeTopic;
  if (!topic) return;
  if (window.AppState.view !== 'student') setView('student');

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
  const card = buildQuizCard({
    title: `LUYỆN TẬP · CẤP ${data.currentLevel} (${levelLabels[data.currentLevel - 1]})`,
    metaRight: `Chuỗi đúng: ${Math.max(0, data.streak || 0)}/2`,
    progressPct: (data.currentLevel / 4) * 100,
    question: data.question,
    submitLabel: 'Kiểm tra đáp án',
    onSubmit: async (answer, wrapper) => {
      wrapper.querySelectorAll('button, input').forEach((el) => (el.disabled = true));
      await submitPracticeAnswer(data.question.id, answer);
    }
  });
  const msg = addMessage('bot', '');
  msg.bubble.innerHTML = '';
  msg.bubble.appendChild(card);
  renderMathIn(msg.bubble);
  scrollBottom();
  setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40);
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
  renderChapters();
  renderInsights();

  let levelMsg = '';
  if (res.levelChange > 0) {
    levelMsg = `<p><strong>🎉 Chúc mừng!</strong> Em làm đúng 2 câu liên tiếp nên đã lên <strong>Cấp ${res.newLevel} (${levelLabels[res.newLevel - 1]})</strong>!</p>`;
  } else if (res.levelChange < 0) {
    levelMsg = `<p>Hệ thống tạm chuyển về <strong>Cấp ${res.newLevel} (${levelLabels[res.newLevel - 1]})</strong> để em củng cố chắc chắn hơn.</p>`;
  }

  addMessage(
    'bot',
    `<div class="feedback ${res.isCorrect ? '' : 'wrong'}">
      <strong>${res.isCorrect ? '✓ Chính xác!' : `✗ Chưa đúng · ${escapeHtml(res.errorTag)}`}</strong><br>
      ${formatSimpleMarkdown(res.feedback)}
    </div>
    ${levelMsg}
    <div class="quick-actions">
      <button class="chip js-start-practice">Làm câu tiếp theo (Cấp ${res.newLevel}) →</button>
      ${res.newLevel > 1 ? `<button class="chip js-start-practice" data-lv="${res.newLevel - 1}">Ôn câu dễ hơn (Cấp ${res.newLevel - 1})</button>` : ''}
    </div>`
  );
}

function buildQuizCard({ title, metaRight, progressPct, question, submitLabel, onSubmit }) {
  const card = document.createElement('div');
  card.className = 'quiz-card';
  let selected = '';

  card.innerHTML = `
    <div class="quiz-title"><span>${escapeHtml(title)}</span><span>${escapeHtml(metaRight)}</span></div>
    <div class="bar"><span style="width:${progressPct}%"></span></div>
    <div class="question">${formatSimpleMarkdown(question.prompt)}</div>
    <div class="choices"></div>
    <div class="quiz-controls">
      <button class="btn primary js-submit" type="button" disabled>${escapeHtml(submitLabel)}</button>
      <button class="btn js-hint" type="button">Gợi ý</button>
    </div>
    <div class="js-hint-box"></div>
  `;

  const choicesEl = card.querySelector('.choices');
  const submitBtn = card.querySelector('.js-submit');
  const hintBtn = card.querySelector('.js-hint');
  const hintBox = card.querySelector('.js-hint-box');

  hintBtn.addEventListener('click', () => {
    hintBox.innerHTML = `<div class="feedback" style="background:#e8f4ff;color:#245b87">${formatSimpleMarkdown(
      question.hint || 'Hãy đọc kỹ đề bài và kiểm tra công thức trọng tâm.'
    )}</div>`;
    renderMathIn(hintBox);
  });

  if (question.type === 'mcq' && Array.isArray(question.options)) {
    question.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.innerHTML = `${String.fromCharCode(65 + i)}. ${formatSimpleMarkdown(opt)}`;
      btn.addEventListener('click', () => {
        choicesEl.querySelectorAll('.choice').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selected = opt;
        submitBtn.disabled = false;
      });
      choicesEl.appendChild(btn);
    });
  } else {
    const row = document.createElement('div');
    row.className = 'quiz-input-row';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'Nhập đáp số của em (VD: 5 hoặc 0.5 hoặc 3/4)...';
    inp.addEventListener('input', () => {
      selected = inp.value.trim();
      submitBtn.disabled = !selected;
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && selected) {
        e.preventDefault();
        onSubmit(selected, card);
      }
    });
    row.appendChild(inp);
    choicesEl.appendChild(row);
  }

  submitBtn.addEventListener('click', () => {
    if (selected) onSubmit(selected, card);
  });

  return card;
}

// ==================== IMAGE UPLOAD / CAMERA / PASTE ====================
function clearAttachment() {
  window.AppState.pendingAttachment = null;
  $('attachmentPreview').classList.add('hidden');
  $('attachmentThumb').src = '';
  $('imageUploadInput').value = '';
  $('cameraFallbackInput').value = '';
}

function setAttachment({ dataUrl, base64, mime, name }) {
  window.AppState.pendingAttachment = { dataUrl, base64, mime, name };
  $('attachmentThumb').src = dataUrl;
  $('attachmentName').textContent = name || 'Ảnh bài làm của em';
  $('attachmentPreview').classList.remove('hidden');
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
        resolve({ dataUrl, base64: dataUrl.split(',')[1], mime: 'image/jpeg', name: fileName });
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
    $('query').focus();
  } catch (err) {
    showToast(err.message);
  }
}

function stopCameraStream() {
  if (window.AppState.cameraStream) {
    window.AppState.cameraStream.getTracks().forEach((t) => t.stop());
    window.AppState.cameraStream = null;
  }
  $('cameraVideo').srcObject = null;
}

function closeCameraModal() {
  stopCameraStream();
  $('cameraModal').classList.remove('open');
}

async function openCameraModal() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $('cameraFallbackInput').click();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    window.AppState.cameraStream = stream;
    $('cameraVideo').srcObject = stream;
    $('cameraModal').classList.add('open');
  } catch {
    $('cameraFallbackInput').click();
  }
}

// ==================== CHATBOT QUERY ====================
async function sendChat(text) {
  if (window.AppState.view !== 'student') setView('student');
  const att = window.AppState.pendingAttachment;
  const trimmed = String(text || '').trim();
  if (!trimmed && !att) return;

  const displayMsg = trimmed || 'Hãy chấm bài làm trong ảnh này và chỉ ra lỗi sai giúp em.';
  let userHtml = '';
  if (att) {
    userHtml += `<img class="chat-img-thumb" src="${att.dataUrl}" alt="Ảnh bài làm" />`;
  }
  userHtml += `<p>${escapeHtml(displayMsg)}</p>`;
  addMessage('user', userHtml);

  const payload = {
    studentId: window.AppState.student.id,
    topicId: window.AppState.activeTopic?.id || '',
    message: displayMsg,
    geminiKey: window.AppState.geminiKey,
    imageBase64: att ? att.base64 : '',
    imageMime: att ? att.mime : ''
  };
  clearAttachment();

  const pending = addTypingMessage(
    att ? 'AI đang đọc ảnh bài làm và chấm từng bước...' : 'Gia sư AI đang soạn câu trả lời...'
  );

  try {
    const data = await apiJson('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    pending.bubble.innerHTML = formatSimpleMarkdown(data.reply);
    if (data.needsApiKey) {
      const wrap = document.createElement('div');
      wrap.className = 'quick-actions';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn primary small';
      btn.textContent = 'Nhập Gemini API Key ngay';
      btn.addEventListener('click', () => openSettings());
      wrap.appendChild(btn);
      pending.bubble.appendChild(wrap);
    }
    renderMathIn(pending.bubble);
    scrollBottom();
  } catch (err) {
    pending.bubble.textContent = `Lỗi: ${err.message}`;
  }
}

// ==================== VIEW & SETTINGS DIALOG ====================
function setView(v) {
  window.AppState.view = v;
  $('studentTab').classList.toggle('active', v === 'student');
  $('teacherTab').classList.toggle('active', v === 'teacher');
  ['mainHeader', 'conversation', 'compose'].forEach((id) => {
    $(id).style.display = v === 'student' ? '' : 'none';
  });
  $('teacherPanel').style.display = v === 'teacher' ? 'block' : 'none';
  if (v === 'teacher' && typeof window.onOpenTeacherTab === 'function') {
    window.onOpenTeacherTab();
  } else if (v === 'student') {
    refreshStudentProgress();
  }
}

function openSettings(teacherMode = false) {
  const st = window.AppState.student;
  $('nameInput').value = st?.name && st.name !== 'Học sinh' ? st.name : '';
  $('classInput').value = st?.class_name || '8A1';
  $('codeInput').value = st?.student_code || '';
  $('geminiKeyInput').value = window.AppState.geminiKey || '';
  $('apiVerifyStatus').classList.add('hidden');
  $('newTeacherPinInput').value = '';
  $('teacherPinConfigBox').classList.toggle('hidden', !(teacherMode && window.TeacherState?.pin));
  $('settings').classList.add('open');
}
window.openSettings = openSettings;

function closeSettings() {
  $('settings').classList.remove('open');
}

// ==================== INITIALIZATION & LISTENERS ====================
async function initApp() {
  const cur = await apiJson('/api/curriculum');
  window.AppState.curriculum = cur.curriculum;
  window.AppState.levelNames = cur.levelNames;
  window.AppState.questionCounts = cur.questionCounts;
  window.AppState.serverAiEnabled = Boolean(cur.aiEnabled);
  updateAiStatusUI();

  const saved = localStorage.getItem('math8_student');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      await ensureStudentSession(parsed.name, parsed.class_name, parsed.student_code);
    } catch {
      await ensureStudentSession('Học sinh', '8A1', '');
    }
  } else {
    await ensureStudentSession('Học sinh', '8A1', '');
  }

  if (window.AppState.curriculum.length > 0 && window.AppState.curriculum[0].topics.length > 0) {
    selectTopic(window.AppState.curriculum[0], window.AppState.curriculum[0].topics[0]);
  }
}

$('filters').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-vol]');
  if (!btn) return;
  window.AppState.volumeFilter = Number(btn.dataset.vol);
  [...$('filters').children].forEach((b) => b.classList.toggle('active', b === btn));
  renderChapters();
});

$('search').addEventListener('input', renderChapters);
$('studentTab').addEventListener('click', () => setView('student'));
$('teacherTab').addEventListener('click', () => setView('teacher'));
$('btnBackToStudentAuth').addEventListener('click', () => setView('student'));
$('btnOpenSettingsTop').addEventListener('click', () => openSettings(false));
$('aiStatusPill').addEventListener('click', () => openSettings(false));
$('btnCloseSettings').addEventListener('click', closeSettings);

$('btnStartDiagnostic').addEventListener('click', startDiagnostic);
$('btnStartPractice').addEventListener('click', () => startAdaptivePractice());
$('btnQuickFormula').addEventListener('click', () => sendChat('Tóm tắt công thức'));
$('btnViewRoadmap').addEventListener('click', () => sendChat('Lộ trình của em'));

$('btnSendQuery').addEventListener('click', () => {
  const q = $('query').value;
  $('query').value = '';
  sendChat(q);
});

$('query').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    const q = $('query').value;
    $('query').value = '';
    sendChat(q);
  }
});

$('query').addEventListener('paste', (e) => {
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

$('btnUploadImage').addEventListener('click', () => $('imageUploadInput').click());
$('imageUploadInput').addEventListener('change', (e) => handleImageSelected(e.target.files[0]));
$('cameraFallbackInput').addEventListener('change', (e) => handleImageSelected(e.target.files[0]));
$('btnRemoveAttachment').addEventListener('click', clearAttachment);
$('btnCaptureCamera').addEventListener('click', openCameraModal);
$('closeCameraModal').addEventListener('click', closeCameraModal);
$('btnSwitchToFile').addEventListener('click', () => {
  closeCameraModal();
  $('imageUploadInput').click();
});

$('btnSnapPhoto').addEventListener('click', () => {
  const video = $('cameraVideo');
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
  setAttachment({ dataUrl, base64: dataUrl.split(',')[1], mime: 'image/jpeg', name: `anh_chup_${Date.now()}.jpg` });
  closeCameraModal();
  $('query').focus();
});

// Delegated quick-action buttons inside chat messages
$('messages').addEventListener('click', (e) => {
  const qBtn = e.target.closest('.js-quick');
  if (qBtn) {
    sendChat(qBtn.dataset.q);
    return;
  }
  const pBtn = e.target.closest('.js-start-practice');
  if (pBtn) {
    const lv = pBtn.dataset.lv ? Number(pBtn.dataset.lv) : null;
    startAdaptivePractice(lv);
    return;
  }
  if (e.target.closest('.js-open-key')) {
    openSettings(false);
  }
});

// Settings & Demo Profile buttons
document.querySelectorAll('[data-demo-code]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    $('nameInput').value = btn.dataset.demoName;
    $('classInput').value = btn.dataset.demoClass;
    $('codeInput').value = btn.dataset.demoCode;
    await ensureStudentSession(btn.dataset.demoName, btn.dataset.demoClass, btn.dataset.demoCode);
    renderChapters();
    renderInsights();
    closeSettings();
    showToast(`Đã chuyển sang hồ sơ ${btn.dataset.demoName}.`);
  });
});

$('btnVerifyGeminiKey').addEventListener('click', async () => {
  const key = $('geminiKeyInput').value.trim();
  const statusEl = $('apiVerifyStatus');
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
    statusEl.style.color = '#c2410c';
    statusEl.textContent = `✗ ${err.message}`;
  }
});

$('btnClearGeminiKey').addEventListener('click', () => {
  $('geminiKeyInput').value = '';
  window.AppState.geminiKey = '';
  localStorage.removeItem('math8_gemini_key');
  const statusEl = $('apiVerifyStatus');
  statusEl.classList.remove('hidden');
  statusEl.style.color = '#64748b';
  statusEl.textContent = 'Đã xóa Gemini API Key khỏi trình duyệt.';
  updateAiStatusUI();
});

$('btnSaveSettings').addEventListener('click', async () => {
  const name = $('nameInput').value.trim() || 'Học sinh';
  const className = $('classInput').value.trim() || '8A1';
  const code = $('codeInput').value.trim();
  const key = $('geminiKeyInput').value.trim();
  const newPin = $('newTeacherPinInput').value.trim();

  await ensureStudentSession(name, className, code);

  if (window.TeacherState?.pin && !$('teacherPinConfigBox').classList.contains('hidden')) {
    await apiJson('/api/teacher/settings', {
      method: 'POST',
      headers: { 'x-teacher-pin': window.TeacherState.pin },
      body: JSON.stringify({ geminiApiKey: key, newTeacherPin: newPin })
    });
    if (newPin.length >= 4) window.TeacherState.pin = newPin;
    window.AppState.serverAiEnabled = Boolean(key);
  } else {
    window.AppState.geminiKey = key;
    if (key) localStorage.setItem('math8_gemini_key', key);
    else localStorage.removeItem('math8_gemini_key');
  }

  updateAiStatusUI();
  renderChapters();
  renderInsights();
  closeSettings();
  showToast('Đã lưu hồ sơ & cấu hình.');
});

$('settings').addEventListener('click', (e) => {
  if (e.target === $('settings')) closeSettings();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSettings();
    closeCameraModal();
  }
});

initApp();
