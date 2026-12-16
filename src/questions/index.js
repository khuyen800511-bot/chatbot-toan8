const { TAP1_QUESTIONS } = require('./tap1');
const { TAP2_QUESTIONS } = require('./tap2');

const ALL_QUESTIONS = [...TAP1_QUESTIONS, ...TAP2_QUESTIONS];

function getQuestionsByTopic(topicId) {
  return ALL_QUESTIONS.filter((q) => q.topicId === topicId);
}

function getQuestionById(questionId) {
  return ALL_QUESTIONS.find((q) => q.id === questionId) || null;
}

/**
 * Tạo bài kiểm tra trình độ đầu vào cho 1 dạng toán (gồm các câu từ Mức 1 -> Mức 4)
 */
function buildDiagnosticSet(topicId) {
  const qs = getQuestionsByTopic(topicId);
  const selected = [];
  for (const lv of [1, 2, 3, 4]) {
    const byLv = qs.filter((q) => q.level === lv);
    if (lv <= 2) {
      // Lấy tối đa 2 câu cho mức 1-2 hoặc ít nhất 1 câu mỗi mức để tổng khoảng 5-6 câu
      selected.push(...byLv.slice(0, lv === 1 ? 2 : 1));
    } else {
      selected.push(...byLv.slice(0, 1));
    }
  }
  // Đảm bảo tối thiểu 5 câu nếu có đủ
  if (selected.length < 5) {
    for (const q of qs) {
      if (!selected.find((s) => s.id === q.id)) {
        selected.push(q);
        if (selected.length >= 5) break;
      }
    }
  }
  return selected;
}

module.exports = {
  ALL_QUESTIONS,
  getQuestionsByTopic,
  getQuestionById,
  buildDiagnosticSet
};
