const { getTopicById } = require('./curriculum');
const { getSetting } = require('./db');
const { LEVEL_NAMES } = require('./adaptiveEngine');

async function callGemini(parts, apiKey, maxOutputTokens = 2048) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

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

const KATEX_RULES = `Quy tắc trình bày công thức Toán học (bắt buộc để hiển thị KaTeX):
- Độ dài câu trả lời: ngắn gọn, súc tích, tối đa **dưới 1000 từ**.
- Mọi biểu thức, số mũ, phân số, căn thức, góc, tam giác, phương trình PHẢI đặt trong cặp dấu LaTeX:
  + Dùng \`$...$\` cho công thức trong dòng, ví dụ: \`$(a + b)^2 = a^2 + 2ab + b^2$\`, \`$\\frac{x - 1}{x + 2}$\`, \`$\\widehat{A} = 90^\\circ$\`, \`$\\triangle ABC \\sim \\triangle DEF$\`.
  + Dùng \`$$...$$\` đặt trên dòng riêng cho các phương trình, bước biến đổi quan trọng hoặc kết luận.
- KHÔNG viết công thức thô kiểu \`x^2\` hay \`a/b\` bên ngoài dấu \`$\`.`;

async function generateErrorAnalysis({ question, studentAnswer, evaluation, topicId }) {
  const apiKey = getSetting('gemini_api_key');
  if (!apiKey) {
    return evaluation.feedback;
  }

  const topic = getTopicById(topicId);
  const prompt = `Bạn là Cô Gia sư Toán 8 (bộ sách Kết nối tri thức với cuộc sống, Trường THCS Trưng Vương).
Chuyên đề: ${topic ? topic.name : 'Toán 8'}.
Câu hỏi: ${question.prompt}
Đáp án của học sinh: ${studentAnswer}
Đáp án đúng: ${question.correctAnswer}
Trạng thái: ${evaluation.isCorrect ? 'Đúng' : `Sai (nhóm lỗi: ${evaluation.errorTag})`}
Lời giải chuẩn: ${question.solutionSteps}

${KATEX_RULES}

Hãy trả lời bằng tiếng Việt (4–6 câu ngắn):
- Nếu đúng: khen ngắn gọn và nhắc lại 1 mẹo nhớ nhanh.
- Nếu sai: chỉ rõ học sinh đã nhầm ở bước nào vì sao ra kết quả "${studentAnswer}", hướng dẫn từng bước để sửa đúng mà không chê bai.`;

  const aiText = await callGemini([{ text: prompt }], apiKey, 1024);
  return aiText || evaluation.feedback;
}

function buildOfflineTutorReply({ message, topicId, progress, recentMistakes }) {
  const topic = getTopicById(topicId);
  const text = (message || '').toLowerCase();

  if (!topic) {
    return 'Em hãy chọn một **Chương** và **Dạng toán** ở cột bên trái, sau đó bấm **"✓ Kiểm tra trình độ"** để Gia sư đánh giá năng lực và lập lộ trình học cho em nhé!';
  }

  if (text.includes('gợi ý') || text.includes('hint') || text.includes('không biết làm') || text.includes('khó')) {
    return `Với dạng **${topic.name}**, em hãy kiểm tra lại các công thức cốt lõi sau:\n${topic.keyFormulas
      .map((f) => `• ${f}`)
      .join('\n')}\n\nMẹo nhỏ: Hãy đọc kỹ đề, xác định dữ kiện đã cho và viết từng bước rõ ràng (chú ý dấu âm và điều kiện xác định). Em bấm **"▷ Luyện tập từ dễ đến khó"** để thực hành ngay nhé!`;
  }

  if (text.includes('lộ trình') || text.includes('học thế nào') || text.includes('tiến bộ')) {
    const levelLabel = progress ? LEVEL_NAMES[progress.current_level || 1] : LEVEL_NAMES[1];
    const mistakeSummary =
      recentMistakes && recentMistakes.length > 0
        ? `Các lỗi em cần lưu ý sửa ngay: **${recentMistakes.slice(0, 3).join(', ')}**.`
        : 'Hiện tại em chưa có lỗi lặp lại nghiêm trọng — hãy tiếp tục giữ phong độ!';
    return `Hiện tại ở dạng **${topic.name}**, em đang ở **${levelLabel}**.\n${mistakeSummary}\n\nĐể lên cấp tiếp theo, em cần trả lời đúng **2 câu liên tiếp** ở mức hiện tại. Hệ thống sẽ tự động tăng dần độ khó từ Dễ đến Khó phù hợp với tốc độ của em!`;
  }

  if (text.includes('công thức') || text.includes('lý thuyết') || text.includes('tóm tắt')) {
    return `**Tóm tắt kiến thức trọng tâm · ${topic.name}** (${topic.chapterCode}):\n${topic.keyFormulas
      .map((f) => `• ${f}`)
      .join('\n')}\n\nEm muốn làm bài kiểm tra trình độ hay luyện tập ngay dạng này?`;
  }

  return `Cô đang hỗ trợ em chuyên đề **${topic.name}** (${topic.chapterCode} - SGK Kết nối tri thức).\n\nEm có thể:\n1. Bấm **"✓ Kiểm tra trình độ"** để đánh giá năng lực & phát hiện lỗi sai.\n2. Bấm **"▷ Luyện tập từ dễ đến khó"** để làm bài theo đúng trình độ.\n3. Nhập trực tiếp đề bài, hỏi công thức hoặc **tải/chụp ảnh bài làm** để được hướng dẫn chi tiết.`;
}

async function generateChatReply({
  student,
  message,
  topicId,
  progress,
  recentMistakes,
  imageBase64,
  imageMime
}) {
  const apiKey = getSetting('gemini_api_key');
  const topic = getTopicById(topicId);

  if (imageBase64) {
    if (!apiKey) {
      return {
        reply:
          'Hệ thống đã nhận được ảnh bài làm của em, nhưng dịch vụ AI chấm ảnh trên máy chủ hiện chưa sẵn sàng. Em hãy thử lại sau hoặc nhập nội dung câu hỏi dạng chữ để được hỗ trợ nhé.',
        usedAi: false
      };
    }

    const visionPrompt = `Bạn là Cô Gia sư Toán 8 (bộ sách Kết nối tri thức với cuộc sống, Trường THCS Trưng Vương).
Học sinh: ${student?.name || 'Học sinh'} (Lớp ${student?.class_name || '8'}).
Chuyên đề đang học: ${topic ? `${topic.chapterCode} - ${topic.name}` : 'Toán 8 KNTT'}.
Yêu cầu của học sinh: "${message || 'Hãy chấm bài làm trong ảnh và chỉ ra lỗi sai giúp em.'}"

${KATEX_RULES}

Hãy xem kỹ ảnh bài làm (có thể là ảnh chụp vở viết tay hoặc ảnh chụp đề bài) và trả lời rõ ràng bằng tiếng Việt (dưới 1000 từ):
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
      2048
    );

    if (aiReply) {
      return { reply: aiReply, usedAi: true };
    }
    return {
      reply:
        'Hiện chưa đọc được ảnh bài làm lúc này. Em hãy chụp lại ảnh rõ nét, đủ ánh sáng hơn rồi gửi lại nhé.',
      usedAi: false
    };
  }

  if (!apiKey) {
    return {
      reply: buildOfflineTutorReply({ message, topicId, progress, recentMistakes }),
      usedAi: false
    };
  }

  const levelLabel = progress ? LEVEL_NAMES[progress.current_level || 1] : 'Chưa kiểm tra đầu vào';
  const prompt = `Bạn là Trợ lý Chatbot Gia sư Toán 8 (Bộ sách Kết nối tri thức với cuộc sống, Trường THCS Trưng Vương).
Học sinh: ${student?.name || 'Học sinh'} (Lớp ${student?.class_name || '8'}).
Chuyên đề đang học: ${topic ? `${topic.chapterCode} - ${topic.name}` : 'Tổng hợp Toán 8'}.
Kiến thức trọng tâm: ${topic ? topic.keyFormulas.join(' | ') : 'Toán 8 KNTT'}.
Trình độ hiện tại: ${levelLabel}.
Các lỗi sai gần đây: ${recentMistakes.length > 0 ? recentMistakes.join(', ') : 'Chưa có'}.

Tin nhắn của học sinh: "${message}"

${KATEX_RULES}

Hãy trả lời thân thiện, sư phạm, đúng chuẩn Toán 8 Kết nối tri thức (dưới 1000 từ). Nếu học sinh hỏi bài tập, hãy hướng dẫn từng bước rõ ràng, chỉ ra bẫy dễ sai và trình bày lời giải mạch lạc bằng công thức KaTeX.`;

  const aiReply = await callGemini([{ text: prompt }], apiKey, 2048);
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
