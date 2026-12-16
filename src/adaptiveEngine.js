const { getTopicById } = require('./curriculum');

const LEVEL_NAMES = {
  1: 'Mức 1 · Cơ bản (Nhận biết)',
  2: 'Mức 2 · Trung bình (Thông hiểu)',
  3: 'Mức 3 · Khá (Vận dụng)',
  4: 'Mức 4 · Giỏi (Vận dụng cao)'
};

function normalizeAnswer(str) {
  return String(str ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
}

function evaluateAnswer(question, studentAnswer) {
  const raw = String(studentAnswer ?? '').trim();
  if (question.type === 'mcq') {
    const isCorrect = raw === question.correctAnswer;
    let errorTag = '';
    let feedback = '';
    if (!isCorrect) {
      errorTag = (question.errorTags && question.errorTags[raw]) || question.defaultErrorTag || 'Nhầm kiến thức trọng tâm';
      feedback = (question.optionFeedback && question.optionFeedback[raw]) || question.solutionSteps;
    } else {
      feedback = `Chính xác! ${question.solutionSteps}`;
    }
    return { isCorrect, errorTag, feedback };
  }

  // Input / short-answer question
  const norm = normalizeAnswer(raw);
  const accepted = (question.acceptedAnswers || [question.correctAnswer]).map(normalizeAnswer);
  const isCorrect = accepted.includes(norm);
  let errorTag = '';
  let feedback = '';
  if (!isCorrect) {
    errorTag =
      (question.errorTags && question.errorTags[norm]) ||
      question.defaultErrorTag ||
      'Sai kết quả tính toán / biến đổi';
    feedback = `Chưa đúng (đáp án đúng là ${question.correctAnswer}). ${question.solutionSteps}`;
  } else {
    feedback = `Chính xác! ${question.solutionSteps}`;
  }
  return { isCorrect, errorTag, feedback };
}

function computeDiagnosticPlacement(results) {
  const total = results.length;
  const correct = results.filter((r) => r.isCorrect).length;
  const ratio = total > 0 ? correct / total : 0;

  let initialLevel = 1;
  let masteryLabel = 'Cần củng cố nền tảng';
  if (ratio >= 0.85) {
    initialLevel = 4;
    masteryLabel = 'Vững vàng — Sẵn sàng nâng cao';
  } else if (ratio >= 0.65) {
    initialLevel = 3;
    masteryLabel = 'Khá — Cần rèn thêm bài vận dụng';
  } else if (ratio >= 0.4) {
    initialLevel = 2;
    masteryLabel = 'Trung bình — Cần sửa lỗi sai cốt lõi';
  }

  const errorCounts = {};
  for (const r of results) {
    if (!r.isCorrect && r.errorTag) {
      errorCounts[r.errorTag] = (errorCounts[r.errorTag] || 0) + 1;
    }
  }

  return {
    score: correct,
    total,
    ratio,
    initialLevel,
    masteryLabel,
    errorCounts
  };
}

function buildPersonalizedRoadmap(topicId, currentLevel, errorCounts = {}, stats = {}) {
  const topic = getTopicById(topicId);
  const topicName = topic ? topic.name : 'Chuyên đề Toán 8';
  const topErrors = Object.entries(errorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([tag]) => tag);

  const errorFocusText =
    topErrors.length > 0
      ? `Trọng tâm sửa lỗi: ${topErrors.join('; ')}`
      : 'Rèn kỹ năng tính cẩn thận và kiểm tra điều kiện';

  const accuracy =
    stats.totalAttempts > 0 ? Math.round((stats.correctAttempts / stats.totalAttempts) * 100) : 0;

  return [
    {
      stage: 1,
      title: `Chặng 1 · Nắm chắc nền tảng (${topicName})`,
      status: currentLevel >= 2 ? 'done' : 'in_progress',
      targetLevel: 1,
      detail:
        currentLevel >= 2
          ? 'Đã vượt qua các câu hỏi Nhận biết (Mức 1).'
          : 'Làm đúng liên tiếp 2 câu Mức 1 (Cơ bản) để mở khóa Mức 2.'
    },
    {
      stage: 2,
      title: 'Chặng 2 · Khắc phục lỗi sai & Thông hiểu',
      status: currentLevel >= 3 ? 'done' : currentLevel === 2 ? 'in_progress' : 'pending',
      targetLevel: 2,
      detail:
        currentLevel >= 3
          ? `Đã xử lý tốt phần Thông hiểu (tỉ lệ đúng chung: ${accuracy}%).`
          : errorFocusText
    },
    {
      stage: 3,
      title: 'Chặng 3 · Luyện tập Vận dụng (Dạng Khá)',
      status: currentLevel >= 4 ? 'done' : currentLevel === 3 ? 'in_progress' : 'pending',
      targetLevel: 3,
      detail:
        currentLevel >= 4
          ? 'Đã hoàn thành xuất sắc mức Vận dụng.'
          : 'Giải các bài toán phối hợp nhiều bước biến đổi hoặc chứng minh hình học.'
    },
    {
      stage: 4,
      title: 'Chặng 4 · Chinh phục Vận dụng cao (Nâng cao)',
      status: currentLevel >= 4 ? 'in_progress' : 'pending',
      targetLevel: 4,
      detail: 'Thử sức với bài toán tổng hợp, thực tế, tìm GTLN/GTNN hoặc bài toán chứng minh nâng cao.'
    }
  ];
}

function updateAdaptiveState(progressRow, isCorrect) {
  let level = progressRow.current_level || 1;
  let streak = progressRow.streak || 0;
  let levelChange = 0; // +1 promote, -1 demote, 0 stay

  if (isCorrect) {
    streak = streak >= 0 ? streak + 1 : 1;
    // Promote after 2 consecutive correct answers at current level
    if (streak >= 2 && level < 4) {
      level += 1;
      streak = 0;
      levelChange = 1;
    }
  } else {
    streak = streak <= 0 ? streak - 1 : -1;
    // Step down to consolidate after 2 consecutive errors
    if (streak <= -2 && level > 1) {
      level -= 1;
      streak = 0;
      levelChange = -1;
    }
  }

  return { level, streak, levelChange };
}

function selectNextAdaptiveQuestion(topicQuestions, targetLevel, attemptedIds = []) {
  const attemptedSet = new Set(attemptedIds);

  // Prefer unattempted questions at targetLevel, then nearest levels
  const levelOrder = [targetLevel];
  for (let d = 1; d <= 3; d++) {
    if (targetLevel + d <= 4) levelOrder.push(targetLevel + d);
    if (targetLevel - d >= 1) levelOrder.push(targetLevel - d);
  }

  for (const lv of levelOrder) {
    const candidates = topicQuestions.filter((q) => q.level === lv && !attemptedSet.has(q.id));
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }

  // All questions attempted: allow cycling at targetLevel (or nearest available)
  for (const lv of levelOrder) {
    const candidates = topicQuestions.filter((q) => q.level === lv);
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }

  return topicQuestions[0] || null;
}

module.exports = {
  LEVEL_NAMES,
  evaluateAnswer,
  computeDiagnosticPlacement,
  buildPersonalizedRoadmap,
  updateAdaptiveState,
  selectNextAdaptiveQuestion
};
