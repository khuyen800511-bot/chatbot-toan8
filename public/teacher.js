window.TeacherState = {
  pin: sessionStorage.getItem('math8_teacher_pin') || '',
  overview: null,
  levelChart: null,
  errorChart: null
};

const tEls = {
  authBox: document.getElementById('teacherAuthBox'),
  loginForm: document.getElementById('teacherLoginForm'),
  pinInput: document.getElementById('teacherPinInput'),
  authError: document.getElementById('teacherAuthError'),
  content: document.getElementById('teacherDashboardContent'),
  btnRefresh: document.getElementById('btnRefreshTeacher'),
  btnOpenSettings: document.getElementById('btnOpenSettings'),
  btnExportCsv: document.getElementById('btnExportCsv'),
  kpiStudents: document.getElementById('kpiStudents'),
  kpiDiagnostics: document.getElementById('kpiDiagnostics'),
  kpiAttempts: document.getElementById('kpiAttempts'),
  kpiAccuracy: document.getElementById('kpiAccuracy'),
  studentsBody: document.getElementById('teacherStudentsBody'),
  topicsBody: document.getElementById('teacherTopicsBody'),
  searchInput: document.getElementById('teacherSearchInput'),
  detailModal: document.getElementById('studentDetailModal'),
  detailTitle: document.getElementById('detailStudentTitle'),
  detailSub: document.getElementById('detailStudentSub'),
  detailBody: document.getElementById('detailStudentBody'),
  closeDetailModal: document.getElementById('closeDetailModal')
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function teacherFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      'x-teacher-pin': window.TeacherState.pin,
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Lỗi truy cập giáo viên');
  }
  return data;
}

window.onOpenTeacherTab = function () {
  if (window.TeacherState.pin) {
    loadTeacherOverview();
  }
};

tEls.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  tEls.authError.classList.add('hidden');
  const pin = tEls.pinInput.value.trim();

  try {
    await fetch('/api/teacher/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin })
    }).then(async (r) => {
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || 'Sai mã PIN');
      }
    });
    window.TeacherState.pin = pin;
    sessionStorage.setItem('math8_teacher_pin', pin);
    await loadTeacherOverview();
  } catch (err) {
    tEls.authError.textContent = err.message;
    tEls.authError.classList.remove('hidden');
  }
});

async function loadTeacherOverview() {
  try {
    const data = await teacherFetch('/api/teacher/overview');
    window.TeacherState.overview = data;
    tEls.authBox.classList.add('hidden');
    tEls.content.classList.remove('hidden');
    tEls.btnExportCsv.href = `/api/teacher/export.csv?pin=${encodeURIComponent(window.TeacherState.pin)}`;

    tEls.kpiStudents.textContent = data.summary.totalStudents;
    tEls.kpiDiagnostics.textContent = data.summary.totalDiagnostics;
    tEls.kpiAttempts.textContent = data.summary.totalAttempts;
    tEls.kpiAccuracy.textContent = `${data.summary.avgAccuracy}%`;

    renderTeacherCharts(data);
    renderStudentsTable(data.students);
    renderTopicsTable(data.topicStats);
  } catch (err) {
    window.TeacherState.pin = '';
    sessionStorage.removeItem('math8_teacher_pin');
    tEls.authBox.classList.remove('hidden');
    tEls.content.classList.add('hidden');
    tEls.authError.textContent = err.message;
    tEls.authError.classList.remove('hidden');
  }
}

function renderTeacherCharts(data) {
  if (typeof window.Chart !== 'function') return;

  const lvCtx = document.getElementById('levelChart').getContext('2d');
  if (window.TeacherState.levelChart) window.TeacherState.levelChart.destroy();
  window.TeacherState.levelChart = new window.Chart(lvCtx, {
    type: 'bar',
    data: {
      labels: ['Mức 1 (Cơ bản)', 'Mức 2 (TB)', 'Mức 3 (Khá)', 'Mức 4 (Giỏi)'],
      datasets: [
        {
          label: 'Số lượt chuyên đề',
          data: [data.levelDist[1] || 0, data.levelDist[2] || 0, data.levelDist[3] || 0, data.levelDist[4] || 0],
          backgroundColor: ['#f59e0b', '#3b82f6', '#0d9488', '#16a34a'],
          borderRadius: 8
        }
      ]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  const formatChartLabel = (s) =>
    String(s ?? '')
      .replace(/\^2/g, '²')
      .replace(/\^3/g, '³')
      .replace(/\\neq/g, '≠');

  const errCtx = document.getElementById('errorChart').getContext('2d');
  if (window.TeacherState.errorChart) window.TeacherState.errorChart.destroy();
  const topErrs = data.topErrors || [];
  window.TeacherState.errorChart = new window.Chart(errCtx, {
    type: 'bar',
    data: {
      labels: topErrs.length ? topErrs.map((e) => formatChartLabel(e.tag)) : ['Chưa có lỗi sai'],
      datasets: [
        {
          label: 'Số lần mắc lỗi',
          data: topErrs.length ? topErrs.map((e) => e.count) : [0],
          backgroundColor: '#ef4444',
          borderRadius: 6
        }
      ]
    },
    options: {
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}

function renderStudentsTable(students) {
  const query = (tEls.searchInput.value || '').trim().toLowerCase();
  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      s.student_code.toLowerCase().includes(query) ||
      s.class_name.toLowerCase().includes(query)
  );

  tEls.studentsBody.innerHTML = filtered
    .map(
      (s) => `
      <tr>
        <td><code>${esc(s.student_code)}</code></td>
        <td><strong>${esc(s.name)}</strong> ${s.is_demo ? '<span class="badge badge-neutral">Mẫu</span>' : ''}</td>
        <td>${esc(s.class_name)}</td>
        <td>${s.topicsStudied}</td>
        <td>${s.diagnosticsDone}</td>
        <td>${s.avgLevel ? `<span class="lv-pill lv-${Math.round(s.avgLevel)}">Mức ${s.avgLevel}</span>` : '—'}</td>
        <td>${s.totalAttempts} câu (${s.accuracy}%)</td>
        <td>${s.mainError !== 'Chưa có' ? `<span class="tag-err">${esc(s.mainError)}</span>` : '<span class="muted">Không</span>'}</td>
        <td><button type="button" class="btn btn-outline js-view-student" data-id="${s.id}">Xem chi tiết</button></td>
      </tr>`
    )
    .join('');

  tEls.studentsBody.querySelectorAll('.js-view-student').forEach((btn) => {
    btn.addEventListener('click', () => openStudentDetail(Number(btn.dataset.id)));
  });
}

function renderTopicsTable(topicStats) {
  tEls.topicsBody.innerHTML = topicStats
    .map(
      (t) => `
      <tr>
        <td><strong>${esc(t.chapterCode)}</strong></td>
        <td>${esc(t.name)}</td>
        <td>${t.studentsCount}</td>
        <td>${t.attemptsCount}</td>
        <td>${t.attemptsCount > 0 ? `<strong>${t.accuracy}%</strong>` : '<span class="muted">Chưa có</span>'}</td>
      </tr>`
    )
    .join('');
}

async function openStudentDetail(studentId) {
  const data = await teacherFetch(`/api/teacher/students/${studentId}`);
  const { student, progress, attempts, notes } = data;

  tEls.detailTitle.textContent = `${student.name} (${student.student_code})`;
  tEls.detailSub.textContent = `Lớp ${student.class_name} · Hoạt động gần nhất: ${new Date(
    student.last_active_at
  ).toLocaleString('vi-VN')}`;

  tEls.detailBody.innerHTML = `
    <div>
      <h3>1. Tiến độ &amp; Lộ trình theo từng dạng toán</h3>
      ${
        progress.length === 0
          ? '<p class="muted small">Học sinh chưa làm bài ở chuyên đề nào.</p>'
          : progress
              .map(
                (p) => `
        <div class="quiz-card" style="margin-bottom:10px">
          <div class="quiz-meta">
            <span>${esc(p.chapterCode)} · ${esc(p.topicName)}</span>
            <span class="lv-pill lv-${p.current_level}">${esc(p.levelName)}</span>
          </div>
          <div class="small">
            Đầu vào: <strong>${p.diagnostic_done ? `${p.diagnostic_score}/${p.diagnostic_total}` : 'Chưa làm'}</strong> ·
            Luyện tập: <strong>${p.correct_attempts}/${p.total_attempts} câu đúng</strong>
          </div>
          <div style="margin-top:6px">
            ${Object.entries(p.errorCounts || {})
              .map(([k, v]) => `<span class="tag-err">${esc(k)} (${v})</span>`)
              .join(' ')}
          </div>
          <div style="margin-top:8px; display:grid; gap:4px">
            ${(p.roadmap || [])
              .map(
                (r) =>
                  `<div class="small">${r.status === 'done' ? '✓' : r.status === 'in_progress' ? '▶' : '○'} <strong>${esc(
                    r.title
                  )}</strong>: ${esc(r.detail)}</div>`
              )
              .join('')}
          </div>
        </div>`
              )
              .join('')
      }
    </div>

    <div>
      <h3>2. Nhận xét &amp; Dặn dò của Giáo viên</h3>
      <form id="teacherNoteForm" class="chat-composer" style="margin-bottom:10px">
        <input id="teacherNoteInput" type="text" placeholder="Nhập nhận xét hoặc bài tập giao thêm cho học sinh..." required />
        <button class="btn btn-primary" type="submit">Gửi nhận xét</button>
      </form>
      <div id="detailNotesList" class="notes-box">
        ${
          notes.length === 0
            ? '<p class="muted small">Chưa có nhận xét nào.</p>'
            : notes
                .map(
                  (n) =>
                    `<div class="note-item">${esc(n.note)} <span class="muted small">(${new Date(
                      n.created_at
                    ).toLocaleString('vi-VN')})</span></div>`
                )
                .join('')
        }
      </div>
    </div>

    <div>
      <h3>3. Lịch sử làm bài gần nhất (${attempts.length} lượt)</h3>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>Chế độ</th>
              <th>Mức</th>
              <th>Câu hỏi</th>
              <th>HS trả lời</th>
              <th>Kết quả / Lỗi sai</th>
            </tr>
          </thead>
          <tbody>
            ${attempts
              .map(
                (a) => `
              <tr>
                <td>${a.mode === 'diagnostic' ? 'Test đầu vào' : 'Luyện tập'}</td>
                <td>Mức ${a.level}</td>
                <td>${esc(a.question_prompt)}</td>
                <td>${esc(a.student_answer)}</td>
                <td>${a.is_correct ? '<span class="tag-ok">Đúng</span>' : `<span class="tag-err">${esc(a.error_tag)}</span>`}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  if (typeof window.renderMathInElement === 'function') {
    window.renderMathInElement(tEls.detailBody, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }

  document.getElementById('teacherNoteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = document.getElementById('teacherNoteInput');
    const note = inp.value.trim();
    if (!note) return;
    const res = await teacherFetch(`/api/teacher/students/${studentId}/note`, {
      method: 'POST',
      body: JSON.stringify({ note })
    });
    inp.value = '';
    document.getElementById('detailNotesList').innerHTML = res.notes
      .map(
        (n) =>
          `<div class="note-item">${esc(n.note)} <span class="muted small">(${new Date(
            n.created_at
          ).toLocaleString('vi-VN')})</span></div>`
      )
      .join('');
  });

  tEls.detailModal.classList.remove('hidden');
}

tEls.closeDetailModal.addEventListener('click', () => {
  tEls.detailModal.classList.add('hidden');
});

tEls.searchInput.addEventListener('input', () => {
  if (window.TeacherState.overview) {
    renderStudentsTable(window.TeacherState.overview.students);
  }
});

tEls.btnRefresh.addEventListener('click', loadTeacherOverview);

tEls.btnOpenSettings.addEventListener('click', async () => {
  const s = await teacherFetch('/api/teacher/settings');
  document.getElementById('teacherOnlySettings').classList.remove('hidden');
  document.getElementById('settingGeminiKey').value = '';
  document.getElementById('settingGeminiKey').placeholder = s.hasGeminiKey
    ? `Đã lưu key (${s.geminiKeyMasked}) - nhập mới để thay`
    : 'AIza...';
  document.getElementById('settingNewPin').value = '';
  document.getElementById('settingsModal').classList.remove('hidden');
});
