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
  btnOpenSettings: document.getElementById('btnOpenTeacherSettings'),
  btnExportCsv: document.getElementById('btnExportCsv'),
  countStudents: document.getElementById('countStudents'),
  countTest: document.getElementById('countTest'),
  avgScore: document.getElementById('avgScore'),
  countAttempts: document.getElementById('countAttempts'),
  rowsBody: document.getElementById('teacherRows'),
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

    tEls.countStudents.textContent = data.summary.totalStudents;
    tEls.countTest.textContent = data.summary.totalDiagnostics;
    tEls.avgScore.textContent = data.summary.totalAttempts ? `${data.summary.avgAccuracy}%` : '—';
    tEls.countAttempts.textContent = data.summary.totalAttempts;

    renderTeacherCharts(data);
    renderStudentsTable(data.students);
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
      labels: ['Cấp 1 (Nền tảng)', 'Cấp 2 (Thông hiểu)', 'Cấp 3 (Vận dụng)', 'Cấp 4 (Nâng cao)'],
      datasets: [
        {
          label: 'Số lượt chuyên đề',
          data: [data.levelDist[1] || 0, data.levelDist[2] || 0, data.levelDist[3] || 0, data.levelDist[4] || 0],
          backgroundColor: ['#f59e0b', '#3b82f6', '#087e91', '#24866f'],
          borderRadius: 7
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
          backgroundColor: '#dd985d',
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

  tEls.rowsBody.innerHTML = filtered
    .map(
      (s) => `
      <tr>
        <td><code>${esc(s.student_code)}</code></td>
        <td><strong>${esc(s.name)}</strong></td>
        <td>${esc(s.class_name)}</td>
        <td>${s.diagnosticsDone}</td>
        <td>${s.avgLevel ? `Cấp ${s.avgLevel}` : '—'}</td>
        <td>${s.totalAttempts} (${s.accuracy}%)</td>
        <td>${esc(s.mainError)}</td>
        <td><button type="button" class="btn small js-view-student" data-id="${s.id}">Xem</button></td>
      </tr>`
    )
    .join('');

  tEls.rowsBody.querySelectorAll('.js-view-student').forEach((btn) => {
    btn.addEventListener('click', () => openStudentDetail(Number(btn.dataset.id)));
  });
}

async function openStudentDetail(studentId) {
  const data = await teacherFetch(`/api/teacher/students/${studentId}`);
  const { student, progress, attempts, notes } = data;

  tEls.detailTitle.textContent = `${student.name} (${student.student_code})`;
  tEls.detailSub.textContent = `Lớp ${student.class_name} · Hoạt động gần nhất: ${new Date(
    student.last_active_at
  ).toLocaleString('vi-VN')}`;

  tEls.detailBody.innerHTML = `
    <div style="margin-bottom:14px">
      <h3 style="margin:0 0 8px;font-size:15px">1. Tiến độ &amp; Lộ trình theo từng dạng toán</h3>
      ${
        progress.length === 0
          ? '<p>Học sinh chưa làm bài ở chuyên đề nào.</p>'
          : progress
              .map(
                (p) => `
        <div class="quiz-card">
          <div class="quiz-title">
            <span>${esc(p.chapterCode)} · ${esc(p.topicName)}</span>
            <span>${esc(p.levelName)}</span>
          </div>
          <div style="font-size:12px;margin-top:4px">
            Đầu vào: <strong>${p.diagnostic_done ? `${p.diagnostic_score}/${p.diagnostic_total}` : 'Chưa làm'}</strong> ·
            Luyện tập: <strong>${p.correct_attempts}/${p.total_attempts} câu đúng</strong>
          </div>
          <div style="margin-top:6px">
            ${Object.entries(p.errorCounts || {})
              .map(([k, v]) => `<div class="error-item">${esc(k)} (${v} lần)</div>`)
              .join('')}
          </div>
        </div>`
              )
              .join('')
      }
    </div>

    <div style="margin-bottom:14px">
      <h3 style="margin:0 0 8px;font-size:15px">2. Nhận xét của Giáo viên</h3>
      <form id="teacherNoteForm" style="display:flex;gap:8px;margin-bottom:8px">
        <input id="teacherNoteInput" type="text" placeholder="Nhập nhận xét cho học sinh..." required />
        <button class="btn primary" type="submit" style="flex:none">Gửi nhận xét</button>
      </form>
      <div id="detailNotesList">
        ${
          notes.length === 0
            ? '<p>Chưa có nhận xét nào.</p>'
            : notes
                .map(
                  (n) =>
                    `<div class="teacher-note-item">${esc(n.note)} <small style="color:var(--muted)">(${new Date(
                      n.created_at
                    ).toLocaleString('vi-VN')})</small></div>`
                )
                .join('')
        }
      </div>
    </div>

    <div>
      <h3 style="margin:0 0 8px;font-size:15px">3. Lịch sử làm bài gần nhất (${attempts.length} lượt)</h3>
      <div style="overflow:auto">
        <table class="results-table">
          <thead>
            <tr>
              <th>Chế độ</th>
              <th>Mức</th>
              <th>Câu hỏi</th>
              <th>HS trả lời</th>
              <th>Kết quả</th>
            </tr>
          </thead>
          <tbody>
            ${attempts
              .map(
                (a) => `
              <tr>
                <td>${a.mode === 'diagnostic' ? 'Test đầu vào' : 'Luyện tập'}</td>
                <td>Cấp ${a.level}</td>
                <td>${esc(a.question_prompt)}</td>
                <td>${esc(a.student_answer)}</td>
                <td>${a.is_correct ? '<strong style="color:#15803d">Đúng</strong>' : `<span style="color:#c2410c">${esc(a.error_tag)}</span>`}</td>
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
          `<div class="teacher-note-item">${esc(n.note)} <small style="color:var(--muted)">(${new Date(
            n.created_at
          ).toLocaleString('vi-VN')})</small></div>`
      )
      .join('');
  });

  tEls.detailModal.classList.add('open');
}

tEls.closeDetailModal.addEventListener('click', () => {
  tEls.detailModal.classList.remove('open');
});

tEls.searchInput.addEventListener('input', () => {
  if (window.TeacherState.overview) {
    renderStudentsTable(window.TeacherState.overview.students);
  }
});

tEls.btnRefresh.addEventListener('click', loadTeacherOverview);

tEls.btnOpenSettings.addEventListener('click', async () => {
  const s = await teacherFetch('/api/teacher/settings');
  if (typeof window.openSettings === 'function') {
    window.openSettings(true);
  }
  document.getElementById('geminiKeyInput').placeholder = s.hasGeminiKey
    ? `Đã lưu key (${s.geminiKeyMasked}) - nhập mới để thay`
    : 'Dán mã AIza... vào đây';
});
