const { getTopicById } = require('./curriculum');
const { getSetting } = require('./db');
const { LEVEL_NAMES } = require('./adaptiveEngine');

async function callGemini(promptText, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700
        }
      })
    });
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function generateErrorAnalysis({ question, studentAnswer, evaluation, topicId, customKey }) {
  const apiKey = customKey || getSetting('gemini_api_key');
  if (!apiKey) {
    return evaluation.feedback;
  }

  const topic = getTopicById(topicId);
  const prompt = `Bạn là gia sư Toán 8 (bộ sách Kết nối tri thức với cuộc sống).
Chuyên đề: ${topic ? topic.name : 'Toán 8'}.
Câu hỏi: ${question.prompt}
Đáp án của học sinh: ${studentAnswer}
Đáp án đúng: ${question.correctAnswer}
Trạng thái: ${evaluation.isCorrect ? 'Đúng' : `Sai (nhóm lỗi: ${evaluation.errorTag})`}
Lời giải chuẩn: ${question.solutionSteps}

Hãy trả lời ngắn gọn bằng tiếng Việt (tối đa 4-5 câu, dùng $...$ cho công thức Toán):
- Nếu đúng: khen ngắn gọn và nhắc lại 1 mẹo nhớ nhanh.
- Nếu sai: chỉ rõ học sinh đã nhầm ở bước nào vì sao ra kết quả "${studentAnswer}", hướng dẫn từng bước để sửa đúng mà không chê bai.`;

  const aiText = await callGemini(prompt, apiKey);
  return aiText || evaluation.feedback;
}

function buildOfflineTutorReply({ message, topicId, progress, recentMistakes }) {
  const topic = getTopicById(topicId);
  const text = (message || '').toLowerCase();

  if (!topic) {
    return 'Em hãy chọn một **Chương** và **Dạng toán** ở bảng bên trái, sau đó bấm **"Kiểm tra trình độ"** để thầy/cô AI đánh giá năng lực và lập lộ trình học cho em nhé!';
  }

  if (text.includes('gợi ý') || text.includes('hint') || text.includes('không biết làm') || text.includes('khó')) {
    return `Với dạng **${topic.name}**, em hãy kiểm tra lại các công thức cốt lõi sau:\n${topic.keyFormulas
      .map((f) => `• ${f}`)
      .join('\n')}\n\nMẹo nhỏ: Hãy đọc kỹ đề, xác định dữ kiện đã cho và viết từng bước rõ ràng (đặc biệt chú ý dấu âm và điều kiện xác định). Em bấm **"Luyện tập theo lộ trình"** hoặc gửi bài toán cụ thể em đang vướng nhé!`;
  }

  if (text.includes('lộ trình') || text.includes('học thế nào') || text.includes('tiến bộ')) {
    const levelLabel = progress ? LEVEL_NAMES[progress.current_level || 1] : LEVEL_NAMES[1];
    const mistakeSummary =
      recentMistakes && recentMistakes.length > 0
        ? `Các lỗi em cần lưu ý sửa ngay: **${recentMistakes.slice(0, 3).join(', ')}**.`
        : 'Hiện tại em chưa có lỗi lặp lại nghiêm trọng — hãy tiếp tục giữ phong độ!';
    return `Hiện tại ở dạng **${topic.name}**, em đang ở **${levelLabel}**.\n${mistakeSummary}\n\nĐể lên mức tiếp theo, em cần trả lời đúng **2 câu liên tiếp** ở mức hiện tại. Hệ thống sẽ tự động tăng dần độ khó từ Dễ đến Khó phù hợp với tốc độ của em!`;
  }

  if (text.includes('công thức') || text.includes('lý thuyết') || text.includes('tóm tắt')) {
    return `**Tóm tắt kiến thức trọng tâm · ${topic.name}** (${topic.chapterCode}):\n${topic.keyFormulas
      .map((f) => `• ${f}`)
      .join('\n')}\n\nEm muốn làm bài kiểm tra đầu vào hay luyện tập ngay dạng này?`;
  }

  return `Thầy/cô đang hỗ trợ em chuyên đề **${topic.name}** (${topic.chapterCode} - SGK Kết nối tri thức).\n\nEm có thể:\n1. Bấm **"Kiểm tra trình độ"** để đánh giá năng lực & phát hiện lỗi sai.\n2. Bấm **"Luyện tập từ dễ đến khó"** để làm bài theo đúng trình độ.\n3. Hỏi *"Tóm tắt công thức"*, *"Lộ trình của em"*, hoặc *"Gợi ý"* bất cứ lúc nào.\n\n*(Gợi ý: Nếu giáo viên nhập Gemini API Key trong phần Cài đặt, chatbot sẽ giải đáp tự do mọi bài toán tự luận theo từng bước chi tiết.)*`;
}

async function generateChatReply({ student, message, topicId, progress, recentMistakes, customKey }) {
  const apiKey = customKey || getSetting('gemini_api_key');
  const topic = getTopicById(topicId);

  if (!apiKey) {
    return {
      reply: buildOfflineTutorReply({ message, topicId, progress, recentMistakes }),
      usedAi: false
    };
  }

  const levelLabel = progress ? LEVEL_NAMES[progress.current_level || 1] : 'Chưa kiểm tra đầu vào';
  const prompt = `Bạn là Trợ lý Chatbot Gia sư Toán 8 (Bộ sách Kết nối tri thức với cuộc sống).
Học sinh: ${student?.name || 'Học sinh'} (Lớp ${student?.class_name || '8'}).
Chuyên đề đang học: ${topic ? `${topic.chapterCode} - ${topic.name}` : 'Tổng hợp Toán 8'}.
Kiến thức trọng tâm: ${topic ? topic.keyFormulas.join(' | ') : 'Toán 8 KNTT'}.
Trình độ hiện tại: ${levelLabel}.
Các lỗi sai gần đây: ${recentMistakes.length > 0 ? recentMistakes.join(', ') : 'Chưa có'}.

Tin nhắn của học sinh: "${message}"

Hãy trả lời thân thiện, sư phạm, đúng chuẩn Toán 8 Kết nối tri thức (dùng $...$ cho LaTeX). Nếu học sinh hỏi bài tập, hãy gợi ý từng bước hoặc chỉ ra bẫy dễ sai trước khi kết luận.`;

  const aiReply = await callGemini(prompt, apiKey);
  if (aiReply) {
    return { reply: aiReply, usedAi: true };
  }
  return {
    reply: buildOfflineTutorReply({ message, topicId, progress, recentMistakes }),
    usedAi: false
  };
}

module.exports = {
  generateErrorAnalysis,
  generateChatReply
};
