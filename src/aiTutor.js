const { getTopicById } = require('./curriculum');
const { getSetting } = require('./db');
const { LEVEL_NAMES } = require('./adaptiveEngine');

async function callGemini(parts, apiKey, maxOutputTokens = 900) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens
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

async function verifyGeminiKey(apiKey) {
  const key = String(apiKey || '').trim();
  if (!key) {
    return { ok: false, error: 'Vui lòng nhập Gemini API Key.' };
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    key
  )}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Trả lời ngắn: OK' }] }],
        generationConfig: { maxOutputTokens: 10 }
      })
    });
    if (res.ok) {
      return { ok: true };
    }
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || `HTTP ${res.status}`;
    return { ok: false, error: `Key không hợp lệ hoặc bị giới hạn (${msg}).` };
  } catch (err) {
    return { ok: false, error: 'Không kết nối được tới máy chủ Gemini.' };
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

  const aiText = await callGemini([{ text: prompt }], apiKey, 700);
  return aiText || evaluation.feedback;
}

function buildOfflineTutorReply({ message, topicId, progress, recentMistakes }) {
  const topic = getTopicById(topicId);
  const text = (message || '').toLowerCase();

  if (!topic) {
    return 'Em hãy chọn một **Chương** và **Dạng toán** ở bảng bên trái, sau đó bấm **"1. Kiểm tra trình độ"** để Chatbot đánh giá năng lực và lập lộ trình học cho em nhé!';
  }

  if (text.includes('gợi ý') || text.includes('hint') || text.includes('không biết làm') || text.includes('khó')) {
    return `Với dạng **${topic.name}**, em hãy kiểm tra lại các công thức cốt lõi sau:\n${topic.keyFormulas
      .map((f) => `• ${f}`)
      .join('\n')}\n\nMẹo nhỏ: Hãy đọc kỹ đề, xác định dữ kiện đã cho và viết từng bước rõ ràng (đặc biệt chú ý dấu âm và điều kiện xác định). Em bấm **"2. Luyện tập (Dễ → Khó)"** hoặc gửi bài toán cụ thể em đang vướng nhé!`;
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

  return `Thầy/cô đang hỗ trợ em chuyên đề **${topic.name}** (${topic.chapterCode} - SGK Kết nối tri thức).\n\nEm có thể:\n1. Bấm **"1. Kiểm tra trình độ"** để đánh giá năng lực & phát hiện lỗi sai.\n2. Bấm **"2. Luyện tập (Dễ → Khó)"** để làm bài theo đúng trình độ.\n3. Hỏi *"Tóm tắt công thức"*, *"Lộ trình của em"*, hoặc **Tải ảnh / Chụp ảnh bài làm** để AI chấm từng bước.\n\n*(Gợi ý: Nhập Gemini API Key trong phần Cài đặt để bật AI chấm ảnh bài viết tay và giải đáp tự luận chi tiết.)*`;
}

async function generateChatReply({
  student,
  message,
  topicId,
  progress,
  recentMistakes,
  customKey,
  imageBase64,
  imageMime
}) {
  const apiKey = customKey || getSetting('gemini_api_key');
  const topic = getTopicById(topicId);

  if (imageBase64) {
    if (!apiKey) {
      return {
        reply:
          'Chatbot đã nhận được ảnh bài làm của em! Tuy nhiên để **đọc chữ viết tay trong ảnh và chấm từng bước giải**, hệ thống cần **Gemini API Key**.\n\nEm hãy bấm nút **"Cấu hình Gemini API Key"** bên dưới (hoặc nhờ thầy/cô nhập trong Cài đặt Giáo viên) rồi gửi lại ảnh nhé.',
        usedAi: false,
        needsApiKey: true
      };
    }

    const visionPrompt = `Bạn là Cô Gia sư Toán 8 (bộ sách Kết nối tri thức với cuộc sống, Trường THCS Trưng Vương).
Học sinh: ${student?.name || 'Học sinh'} (Lớp ${student?.class_name || '8'}).
Chuyên đề đang học: ${topic ? `${topic.chapterCode} - ${topic.name}` : 'Toán 8 KNTT'}.
Yêu cầu của học sinh: "${message || 'Hãy chấm bài làm trong ảnh và chỉ ra lỗi sai giúp em.'}"

Hãy xem kỹ ảnh bài làm (có thể là ảnh chụp vở viết tay hoặc ảnh chụp đề bài) và trả lời theo cấu trúc rõ ràng bằng tiếng Việt (dùng $...$ cho công thức Toán):
1. **Nhận diện đề bài & bài làm**: Tóm tắt ngắn gọn đề bài và hướng làm của học sinh trong ảnh. Nếu ảnh bị mờ/không rõ chữ, hãy nói rõ chỗ nào chưa đọc được.
2. **Chấm từng bước**: Chỉ rõ từng dòng/bước đúng hay sai; nếu sai, nêu chính xác **lỗi sai** (sai dấu, quên hệ số $2ab$, quên ĐKXĐ, sai biến đổi...).
3. **Điểm đánh giá & Lời giải chuẩn**: Chấm điểm khích lệ (thang 10) nếu là bài giải hoàn chỉnh, và viết lại các bước sửa đúng thật dễ hiểu.
4. **Gợi ý luyện tập tiếp theo**: Khuyên học sinh nên ôn lại điểm nào để không lặp lại lỗi sai này.`;

    const aiReply = await callGemini(
      [
        { text: visionPrompt },
        {
          inline_data: {
            mime_type: imageMime || 'image/jpeg',
            data: imageBase64
          }
        }
      ],
      apiKey,
      1400
    );

    if (aiReply) {
      return { reply: aiReply, usedAi: true, needsApiKey: false };
    }
    return {
      reply:
        'Không thể kết nối tới Gemini Vision để đọc ảnh lúc này (kiểm tra lại Gemini API Key hoặc kết nối mạng). Em thử gửi lại ảnh rõ nét hơn hoặc kiểm tra API Key nhé.',
      usedAi: false,
      needsApiKey: true
    };
  }

  if (!apiKey) {
    const isStandardQuickCmd =
      message.toLowerCase().includes('công thức') ||
      message.toLowerCase().includes('lộ trình') ||
      message.toLowerCase().includes('gợi ý');
    return {
      reply: buildOfflineTutorReply({ message, topicId, progress, recentMistakes }),
      usedAi: false,
      needsApiKey: !isStandardQuickCmd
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

  const aiReply = await callGemini([{ text: prompt }], apiKey, 900);
  if (aiReply) {
    return { reply: aiReply, usedAi: true, needsApiKey: false };
  }
  return {
    reply: buildOfflineTutorReply({ message, topicId, progress, recentMistakes }),
    usedAi: false,
    needsApiKey: false
  };
}

module.exports = {
  verifyGeminiKey,
  generateErrorAnalysis,
  generateChatReply
};
