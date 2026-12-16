/**
 * Ngân hàng câu hỏi Toán 8 - Kết nối tri thức với cuộc sống (Tập 1: Chương I - Chương V)
 * Mỗi topic gồm các câu hỏi từ Mức 1 (Nhận biết) đến Mức 4 (Vận dụng cao), kèm bẫy lỗi sai đặc trưng.
 */

const TAP1_QUESTIONS = [
  // ================= CHƯƠNG I: ĐA THỨC =================
  // Topic ch1_t1: Đơn thức, đa thức và phép cộng trừ đa thức
  {
    id: 'ch1_t1_q1',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 1,
    type: 'mcq',
    prompt: 'Bậc của đơn thức $-5x^2y^3z$ là bao nhiêu?',
    options: ['5', '6', '-5', '3'],
    correctAnswer: '6',
    errorTags: {
      '5': 'Quên cộng số mũ của biến bậc 1',
      '-5': 'Nhầm bậc với hệ số của đơn thức',
      '3': 'Chỉ lấy số mũ lớn nhất thay vì cộng tổng số mũ'
    },
    optionFeedback: {
      '5': 'Em đã quên tính số mũ $1$ của biến $z$ ($z = z^1$). Tổng số mũ là $2 + 3 + 1 = 6$.',
      '-5': '$-5$ là **hệ số** của đơn thức, không phải bậc. Bậc là tổng số mũ của các biến.',
      '3': 'Đơn thức nhiều biến có bậc bằng **tổng** các số mũ ($2+3+1=6$), không phải số mũ lớn nhất.'
    },
    solutionSteps: 'Tổng số mũ của các biến $x, y, z$ là $2 + 3 + 1 = 6$. Vậy bậc của đơn thức là $6$.',
    hint: 'Nhớ rằng $z = z^1$. Hãy cộng tất cả các số mũ của $x, y, z$.'
  },
  {
    id: 'ch1_t1_q2',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 1,
    type: 'mcq',
    prompt: 'Cặp đơn thức nào sau đây là **đơn thức đồng dạng**?',
    options: ['$3x^2y$ và $-7x^2y$', '$3x^2y$ và $3xy^2$', '$2x^2$ và $2x^3$', '$5xy$ và $5xyz$'],
    correctAnswer: '$3x^2y$ và $-7x^2y$',
    errorTags: {
      '$3x^2y$ và $3xy^2$': 'Nhầm phần biến có thứ tự số mũ khác nhau',
      '$2x^2$ và $2x^3$': 'Nhầm hai đơn thức cùng hệ số là đồng dạng',
      '$5xy$ và $5xyz$': 'Nhầm hai đơn thức thiếu/thừa biến là đồng dạng'
    },
    optionFeedback: {
      '$3x^2y$ và $3xy^2$': 'Ở $x^2y$ biến $x$ mũ $2$, còn $xy^2$ biến $x$ mũ $1$. Phần biến khác nhau nên không đồng dạng.',
      '$2x^2$ và $2x^3$': 'Đồng dạng phải có cùng **phần biến** (cùng biến và cùng số mũ), không xét hệ số.',
      '$5xy$ và $5xyz$': 'Đơn thức sau có thêm biến $z$ nên phần biến khác nhau.'
    },
    solutionSteps: 'Hai đơn thức $3x^2y$ và $-7x^2y$ có hệ số khác $0$ và có cùng phần biến là $x^2y$.',
    hint: 'Hai đơn thức đồng dạng khi có hệ số khác $0$ và phần biến giống hệt nhau.'
  },
  {
    id: 'ch1_t1_q3',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 2,
    type: 'mcq',
    prompt: 'Thu gọn đa thức $P = 3x^2y - 2xy^2 + 5x^2y + xy^2 - 4$ ta được:',
    options: ['$8x^2y - xy^2 - 4$', '$8x^2y - 3xy^2 - 4$', '$8x^4y^2 - xy^2 - 4$', '$7x^2y^2 - 4$'],
    correctAnswer: '$8x^2y - xy^2 - 4$',
    errorTags: {
      '$8x^2y - 3xy^2 - 4$': 'Sai dấu khi cộng trừ số nguyên âm',
      '$8x^4y^2 - xy^2 - 4$': 'Cộng nhầm số mũ khi cộng đơn thức đồng dạng',
      '$7x^2y^2 - 4$': 'Cộng gộp các đơn thức không đồng dạng'
    },
    optionFeedback: {
      '$8x^2y - 3xy^2 - 4$': '$-2xy^2 + xy^2 = (-2 + 1)xy^2 = -xy^2$, không phải $-3xy^2$.',
      '$8x^4y^2 - xy^2 - 4$': 'Khi cộng đơn thức đồng dạng ta **giữ nguyên** phần biến $x^2y$, không cộng số mũ.',
      '$7x^2y^2 - 4$': '$x^2y$ và $xy^2$ không đồng dạng nên không thể gộp chung.'
    },
    solutionSteps: '$P = (3x^2y + 5x^2y) + (-2xy^2 + xy^2) - 4 = 8x^2y - xy^2 - 4$.',
    hint: 'Nhóm các hạng tử có phần biến $x^2y$ với nhau và $xy^2$ với nhau.'
  },
  {
    id: 'ch1_t1_q4',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 2,
    type: 'mcq',
    prompt: 'Cho $A = 4x^2 - 3xy + 1$ và $B = x^2 + 2xy - 3$. Kết quả của $A - B$ là:',
    options: ['$3x^2 - 5xy + 4$', '$3x^2 - xy - 2$', '$3x^2 - 5xy - 2$', '$5x^2 - xy - 2$'],
    correctAnswer: '$3x^2 - 5xy + 4$',
    errorTags: {
      '$3x^2 - xy - 2$': 'Quên đổi dấu khi bỏ ngoặc có dấu trừ',
      '$3x^2 - 5xy - 2$': 'Quên đổi dấu hạng tử tự do khi trừ đa thức',
      '$5x^2 - xy - 2$': 'Nhầm phép trừ thành phép cộng đa thức'
    },
    optionFeedback: {
      '$3x^2 - xy - 2$': 'Khi bỏ ngoặc $-(x^2 + 2xy - 3)$ phải đổi dấu thành $-x^2 - 2xy + 3$. Em đã giữ nguyên $+2xy$ và $-3$.',
      '$3x^2 - 5xy - 2$': 'Em đã quên đổi dấu số $-3$: $1 - (-3) = 1 + 3 = 4$.',
      '$5x^2 - xy - 2$': 'Đây là kết quả của $A + B$, đề bài hỏi $A - B$.'
    },
    solutionSteps: '$A - B = (4x^2 - 3xy + 1) - (x^2 + 2xy - 3) = 4x^2 - 3xy + 1 - x^2 - 2xy + 3 = 3x^2 - 5xy + 4$.',
    hint: 'Viết $-(x^2 + 2xy - 3) = -x^2 - 2xy + 3$ rồi thu gọn.'
  },
  {
    id: 'ch1_t1_q5',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 3,
    type: 'input',
    prompt: 'Tìm bậc của đa thức $M = 2x^3y^2 - 4x^2y + 3x^5 - 2x^3y^2 + 7xy^3$ (nhập một số nguyên).',
    correctAnswer: '5',
    acceptedAnswers: ['5'],
    defaultErrorTag: 'Quên thu gọn đa thức trước khi tìm bậc',
    errorTags: {
      '6': 'Quên cộng/triệt tiêu hạng tử bậc 5 hoặc nhầm 2+3+1'
    },
    solutionSteps: 'Thu gọn trước: $M = (2x^3y^2 - 2x^3y^2) + 3x^5 - 4x^2y + 7xy^3 = 3x^5 - 4x^2y + 7xy^3$. Bậc cao nhất của các hạng tử còn lại là $5$ (từ $3x^5$).',
    hint: 'Hãy thu gọn các hạng tử đồng dạng trước, đừng vội kết luận bậc ngay!'
  },
  {
    id: 'ch1_t1_q6',
    topicId: 'ch1_t1',
    chapterId: 'ch1',
    level: 4,
    type: 'input',
    prompt: 'Cho đa thức $C + (2x^2y - 3xy^2 + 5) = 5x^2y + xy^2 - 1$. Hệ số của hạng tử $xy^2$ trong đa thức $C$ là bao nhiêu?',
    correctAnswer: '4',
    acceptedAnswers: ['4', '+4'],
    defaultErrorTag: 'Sai dấu khi chuyển vế đa thức',
    errorTags: {
      '-2': 'Cộng nhầm thay vì chuyển vế đổi dấu',
      '2': 'Sai dấu khi trừ số âm'
    },
    solutionSteps: '$C = (5x^2y + xy^2 - 1) - (2x^2y - 3xy^2 + 5) = 3x^2y + 4xy^2 - 6$. Vậy hệ số của $xy^2$ là $4$.',
    hint: 'Chuyển $(2x^2y - 3xy^2 + 5)$ sang vế phải và đổi dấu.'
  },

  // Topic ch1_t2: Phép nhân và chia đa thức
  {
    id: 'ch1_t2_q1',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 1,
    type: 'mcq',
    prompt: 'Kết quả của phép nhân $2x(3x^2 - 5x + 1)$ là:',
    options: ['$6x^3 - 10x^2 + 2x$', '$6x^3 - 5x + 1$', '$6x^2 - 10x + 2x$', '$5x^3 - 3x^2 + 2x$'],
    correctAnswer: '$6x^3 - 10x^2 + 2x$',
    errorTags: {
      '$6x^3 - 5x + 1$': 'Quên nhân đơn thức với các hạng tử sau',
      '$6x^2 - 10x + 2x$': 'Quên cộng số mũ của biến $x$ khi nhân',
      '$5x^3 - 3x^2 + 2x$': 'Cộng nhầm hệ số thay vì nhân'
    },
    optionFeedback: {
      '$6x^3 - 5x + 1$': 'Cần nhân $2x$ với **từng** hạng tử trong ngoặc.',
      '$6x^2 - 10x + 2x$': '$x \\cdot x^2 = x^3$ và $x \\cdot x = x^2$, em quên cộng số mũ.',
      '$5x^3 - 3x^2 + 2x$': 'Phép nhân hệ số: $2\\cdot 3 = 6$ và $2\\cdot(-5) = -10$, không phải cộng.'
    },
    solutionSteps: '$2x \\cdot 3x^2 - 2x \\cdot 5x + 2x \\cdot 1 = 6x^3 - 10x^2 + 2x$.',
    hint: 'Áp dụng $A(B + C + D) = AB + AC + AD$.'
  },
  {
    id: 'ch1_t2_q2',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 1,
    type: 'mcq',
    prompt: 'Thực hiện phép chia $(12x^4y^2 - 8x^3y^3) : (4x^2y)$ ta được:',
    options: ['$3x^2y - 2xy^2$', '$3x^2y - 2xy$', '$8x^2y - 4xy^2$', '$3x^2y - 8x^3y^3$'],
    correctAnswer: '$3x^2y - 2xy^2$',
    errorTags: {
      '$3x^2y - 2xy$': 'Trừ nhầm số mũ của biến $y$',
      '$8x^2y - 4xy^2$': 'Trừ hệ số thay vì chia hệ số',
      '$3x^2y - 8x^3y^3$': 'Quên chia hạng tử thứ hai'
    },
    optionFeedback: {
      '$3x^2y - 2xy$': '$y^3 : y = y^{3-1} = y^2$.',
      '$8x^2y - 4xy^2$': 'Phải chia hệ số ($12:4=3$, $8:4=2$), không phải lấy $12-4$.',
      '$3x^2y - 8x^3y^3$': 'Phải chia cả hai hạng tử trong ngoặc cho $4x^2y$.'
    },
    solutionSteps: '$(12x^4y^2 : 4x^2y) - (8x^3y^3 : 4x^2y) = 3x^2y - 2xy^2$.',
    hint: 'Chia từng hạng tử cho $4x^2y$: chia hệ số, trừ số mũ.'
  },
  {
    id: 'ch1_t2_q3',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 2,
    type: 'mcq',
    prompt: 'Tích $(x - 2)(x + 5)$ bằng:',
    options: ['$x^2 + 3x - 10$', '$x^2 - 3x - 10$', '$x^2 + 7x - 10$', '$x^2 - 10$'],
    correctAnswer: '$x^2 + 3x - 10$',
    errorTags: {
      '$x^2 - 3x - 10$': 'Sai dấu khi cộng hạng tử đồng dạng',
      '$x^2 + 7x - 10$': 'Quên dấu âm của $-2x$',
      '$x^2 - 10$': 'Nhân thiếu các tích chéo $5x$ và $-2x$'
    },
    optionFeedback: {
      '$x^2 - 3x - 10$': '$5x - 2x = +3x$, không phải $-3x$.',
      '$x^2 + 7x - 10$': '$-2 \\cdot x = -2x$, nên $5x - 2x = 3x$, không phải $7x$.',
      '$x^2 - 10$': 'Em đã thiếu hai tích ở giữa là $5x$ và $-2x$.'
    },
    solutionSteps: '$(x - 2)(x + 5) = x^2 + 5x - 2x - 10 = x^2 + 3x - 10$.',
    hint: 'Nhân từng hạng tử của đa thức thứ nhất với từng hạng tử của đa thức thứ hai.'
  },
  {
    id: 'ch1_t2_q4',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 2,
    type: 'input',
    prompt: 'Rút gọn biểu thức $A = x(x - 3) - x^2 + 5x$. Hệ số của $x$ sau khi rút gọn là bao nhiêu?',
    correctAnswer: '2',
    acceptedAnswers: ['2'],
    defaultErrorTag: 'Sai dấu khi nhân hoặc thu gọn',
    errorTags: {
      '8': 'Nhầm dấu $-3x$ thành $+3x$',
      '-8': 'Sai dấu toàn phần'
    },
    solutionSteps: '$A = x^2 - 3x - x^2 + 5x = 2x$. Vậy hệ số của $x$ là $2$.',
    hint: 'Khai triển $x(x-3) = x^2 - 3x$ rồi cộng với $-x^2 + 5x$.'
  },
  {
    id: 'ch1_t2_q5',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 3,
    type: 'input',
    prompt: 'Tìm $x$ biết $(x + 1)(x - 2) - x(x - 4) = 7$ (nhập giá trị của $x$).',
    correctAnswer: '3',
    acceptedAnswers: ['3'],
    defaultErrorTag: 'Sai dấu khi khai triển biểu thức có dấu trừ phía trước',
    errorTags: {
      '-3': 'Sai dấu khi chuyển vế',
      '-1': 'Nhầm dấu $-x(-4) = -4x$'
    },
    solutionSteps: '$(x^2 - x - 2) - (x^2 - 4x) = 7 \\Leftrightarrow 3x - 2 = 7 \\Leftrightarrow 3x = 9 \\Leftrightarrow x = 3$.',
    hint: 'Chú ý $-x(x - 4) = -x^2 + 4x$.'
  },
  {
    id: 'ch1_t2_q6',
    topicId: 'ch1_t2',
    chapterId: 'ch1',
    level: 4,
    type: 'input',
    prompt: 'Một mảnh vườn hình chữ nhật có chiều dài $(2x + 3)$ m và chiều rộng $(x + 1)$ m. Tại $x = 5$, diện tích mảnh vườn là bao nhiêu $\\text{m}^2$?',
    correctAnswer: '78',
    acceptedAnswers: ['78'],
    defaultErrorTag: 'Tính sai biểu thức tích hoặc thay nhầm giá trị x',
    solutionSteps: 'Diện tích $S = (2x + 3)(x + 1) = 2x^2 + 5x + 3$. Với $x = 5$: $S = (13)\\cdot(6) = 78\\text{ m}^2$.',
    hint: 'Thay $x = 5$ vào chiều dài $2x+3$ và chiều rộng $x+1$ rồi nhân lại để kiểm tra chéo.'
  },

  // ================= CHƯƠNG II: HẰNG ĐẲNG THỨC & PHÂN TÍCH ĐA THỨC =================
  // Topic ch2_t1: 7 Hằng đẳng thức đáng nhớ
  {
    id: 'ch2_t1_q1',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 1,
    type: 'mcq',
    prompt: 'Biểu thức $x^2 - 16$ viết dưới dạng tích là:',
    options: ['$(x - 4)(x + 4)$', '$(x - 4)^2$', '$(x - 8)(x + 8)$', '$(x - 16)(x + 16)$'],
    correctAnswer: '$(x - 4)(x + 4)$',
    errorTags: {
      '$(x - 4)^2$': 'Nhầm $a^2 - b^2$ với $(a - b)^2$',
      '$(x - 8)(x + 8)$': 'Chia đôi $16$ thay vì lấy căn bậc hai',
      '$(x - 16)(x + 16)$': 'Quên viết $16 = 4^2$'
    },
    optionFeedback: {
      '$(x - 4)^2$': '$(x-4)^2 = x^2 - 8x + 16$, còn $x^2 - 16 = x^2 - 4^2 = (x-4)(x+4)$.',
      '$(x - 8)(x + 8)$': '$16 = 4^2$, không phải $8^2$ ($8^2 = 64$).',
      '$(x - 16)(x + 16)$': 'Cần đưa $16$ về dạng $4^2$ trước khi áp dụng $a^2 - b^2$.'
    },
    solutionSteps: 'Ta có $x^2 - 16 = x^2 - 4^2 = (x - 4)(x + 4)$.',
    hint: 'Viết $16 = 4^2$ rồi dùng hiệu hai bình phương $a^2 - b^2 = (a-b)(a+b)$.'
  },
  {
    id: 'ch2_t1_q2',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 1,
    type: 'mcq',
    prompt: 'Khai triển $(x - 3)^2$ ta được:',
    options: ['$x^2 - 6x + 9$', '$x^2 - 9$', '$x^2 - 3x + 9$', '$x^2 + 6x + 9$'],
    correctAnswer: '$x^2 - 6x + 9$',
    errorTags: {
      '$x^2 - 9$': 'Nhầm $(a-b)^2 = a^2 - b^2$',
      '$x^2 - 3x + 9$': 'Quên hệ số 2ab',
      '$x^2 + 6x + 9$': 'Sai dấu biểu thức -2ab'
    },
    optionFeedback: {
      '$x^2 - 9$': 'Đây là lỗi rất hay gặp! $(a-b)^2 = a^2 - 2ab + b^2$, không phải $a^2 - b^2$.',
      '$x^2 - 3x + 9$': 'Thiếu nhân $2$: số hạng giữa phải là $-2 \\cdot x \\cdot 3 = -6x$.',
      '$x^2 + 6x + 9$': 'Dấu của $2ab$ phải cùng dấu trừ với $(x - 3)$.'
    },
    solutionSteps: '$(x - 3)^2 = x^2 - 2\\cdot x\\cdot 3 + 3^2 = x^2 - 6x + 9$.',
    hint: 'Dùng công thức $(a - b)^2 = a^2 - 2ab + b^2$ với $a = x, b = 3$.'
  },
  {
    id: 'ch2_t1_q3',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 2,
    type: 'mcq',
    prompt: 'Khai triển $(2x + 1)^2$ ta được:',
    options: ['$4x^2 + 4x + 1$', '$2x^2 + 4x + 1$', '$4x^2 + 2x + 1$', '$4x^2 + 1$'],
    correctAnswer: '$4x^2 + 4x + 1$',
    errorTags: {
      '$2x^2 + 4x + 1$': 'Quên bình phương hệ số $2$ của $2x$',
      '$4x^2 + 2x + 1$': 'Quên hệ số 2ab',
      '$4x^2 + 1$': 'Quên toàn bộ hạng tử $2ab$'
    },
    optionFeedback: {
      '$2x^2 + 4x + 1$': '$(2x)^2 = 2^2 x^2 = 4x^2$, em quên bình phương số $2$.',
      '$4x^2 + 2x + 1$': '$2ab = 2 \\cdot (2x) \\cdot 1 = 4x$, em thiếu nhân $2$.',
      '$4x^2 + 1$': 'Thiếu hạng tử $2ab = 4x$.'
    },
    solutionSteps: '$(2x + 1)^2 = (2x)^2 + 2\\cdot 2x \\cdot 1 + 1^2 = 4x^2 + 4x + 1$.',
    hint: 'Chú ý $a = 2x$ nên $a^2 = (2x)^2 = 4x^2$.'
  },
  {
    id: 'ch2_t1_q4',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 2,
    type: 'mcq',
    prompt: 'Khai triển $(x - 2)^3$ bằng:',
    options: [
      '$x^3 - 6x^2 + 12x - 8$',
      '$x^3 - 8$',
      '$x^3 - 6x^2 - 12x - 8$',
      '$x^3 - 3x^2 + 6x - 8$'
    ],
    correctAnswer: '$x^3 - 6x^2 + 12x - 8$',
    errorTags: {
      '$x^3 - 8$': 'Nhầm $(a-b)^3$ với $a^3 - b^3$',
      '$x^3 - 6x^2 - 12x - 8$': 'Sai dấu lập phương',
      '$x^3 - 3x^2 + 6x - 8$': 'Quên nhân $b$ và $b^2$ trong $3a^2b$ và $3ab^2$'
    },
    optionFeedback: {
      '$x^3 - 8$': 'Đó là $a^3 - b^3$, còn lập phương một hiệu $(a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$.',
      '$x^3 - 6x^2 - 12x - 8$': 'Số hạng $+3ab^2 = +3x \\cdot 2^2 = +12x$ mang dấu cộng.',
      '$x^3 - 3x^2 + 6x - 8$': '$3a^2b = 3\\cdot x^2 \\cdot 2 = 6x^2$ và $3ab^2 = 3\\cdot x\\cdot 4 = 12x$.'
    },
    solutionSteps: '$(x - 2)^3 = x^3 - 3x^2\\cdot 2 + 3x\\cdot 2^2 - 2^3 = x^3 - 6x^2 + 12x - 8$.',
    hint: 'Dấu của $(a-b)^3$ đan xen: $+, -, +, -$.'
  },
  {
    id: 'ch2_t1_q5',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 3,
    type: 'input',
    prompt: 'Tính nhanh giá trị biểu thức $P = x^2 - 4x + 4$ tại $x = 102$ (nhập một số nguyên).',
    correctAnswer: '10000',
    acceptedAnswers: ['10000', '10.000'],
    defaultErrorTag: 'Chưa nhận ra dạng hằng đẳng thức để tính nhanh',
    solutionSteps: '$P = (x - 2)^2$. Tại $x = 102$: $P = (102 - 2)^2 = 100^2 = 10000$.',
    hint: 'Đưa $x^2 - 4x + 4$ về bình phương của một hiệu $(x - 2)^2$.'
  },
  {
    id: 'ch2_t1_q6',
    topicId: 'ch2_t1',
    chapterId: 'ch2',
    level: 4,
    type: 'input',
    prompt: 'Tìm giá trị nhỏ nhất của biểu thức $M = x^2 - 6x + 14$ (nhập một số nguyên).',
    correctAnswer: '5',
    acceptedAnswers: ['5'],
    defaultErrorTag: 'Tách hằng số chưa đúng khi đưa về dạng (x - a)^2 + c',
    errorTags: {
      '14': 'Chưa tách $14 = 9 + 5$',
      '-5': 'Sai dấu hằng số'
    },
    solutionSteps: '$M = (x^2 - 6x + 9) + 5 = (x - 3)^2 + 5 \\ge 5$ với mọi $x$. Dấu "=" xảy ra khi $x = 3$. Vậy GTNN là $5$.',
    hint: 'Tách $14 = 9 + 5$ để $x^2 - 6x + 9 = (x - 3)^2 \\ge 0$.'
  },

  // Topic ch2_t2: Phân tích đa thức thành nhân tử
  {
    id: 'ch2_t2_q1',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 1,
    type: 'mcq',
    prompt: 'Phân tích đa thức $6x^2y - 12xy^2$ thành nhân tử ta được:',
    options: ['$6xy(x - 2y)$', '$6xy(x - 2)$', '$3xy(2x - 4y)$', '$6x(xy - 2y^2)$'],
    correctAnswer: '$6xy(x - 2y)$',
    errorTags: {
      '$6xy(x - 2)$': 'Đặt thiếu biến trong hạng tử thứ hai',
      '$3xy(2x - 4y)$': 'Đặt nhân tử chung chưa triệt để',
      '$6x(xy - 2y^2)$': 'Chưa đặt biến $y$ ra ngoài'
    },
    optionFeedback: {
      '$6xy(x - 2)$': '$-12xy^2 : 6xy = -2y$, em làm mất biến $y$.',
      '$3xy(2x - 4y)$': '$2x - 4y$ vẫn còn nhân tử chung $2$, cần đặt $6xy$ ra ngoài.',
      '$6x(xy - 2y^2)$': 'Cả hai hạng tử đều có $y$, cần đặt $6xy$ làm nhân tử chung.'
    },
    solutionSteps: '$6x^2y - 12xy^2 = 6xy \\cdot x - 6xy \\cdot 2y = 6xy(x - 2y)$.',
    hint: 'Tìm ƯCLN của hệ số ($6$ và $12$) và số mũ nhỏ nhất của mỗi biến chung.'
  },
  {
    id: 'ch2_t2_q2',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 2,
    type: 'mcq',
    prompt: 'Phân tích đa thức $x^2 - 2xy + y^2 - 9$ thành nhân tử:',
    options: [
      '$(x - y - 3)(x - y + 3)$',
      '$(x - y)^2 - 9$',
      '$(x - y - 9)(x - y + 9)$',
      '$(x + y - 3)(x - y + 3)$'
    ],
    correctAnswer: '$(x - y - 3)(x - y + 3)$',
    errorTags: {
      '$(x - y)^2 - 9$': 'Phân tích chưa triệt để thành tích',
      '$(x - y - 9)(x - y + 9)$': 'Quên đưa $9 = 3^2$',
      '$(x + y - 3)(x - y + 3)$': 'Sai dấu trong nhóm $(x - y)^2$'
    },
    optionFeedback: {
      '$(x - y)^2 - 9$': 'Biểu thức này vẫn là một hiệu, chưa phải dạng tích! Hãy tiếp tục dùng $a^2 - b^2$.',
      '$(x - y - 9)(x - y + 9)$': '$9 = 3^2$, nên $b = 3$ chứ không phải $9$.',
      '$(x + y - 3)(x - y + 3)$': '$x^2 - 2xy + y^2 = (x - y)^2$, giữ nguyên $(x - y)$ ở cả hai ngoặc.'
    },
    solutionSteps: '$(x^2 - 2xy + y^2) - 9 = (x - y)^2 - 3^2 = (x - y - 3)(x - y + 3)$.',
    hint: 'Nhóm 3 hạng tử đầu thành bình phương một hiệu rồi dùng hiệu hai bình phương.'
  },
  {
    id: 'ch2_t2_q3',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 2,
    type: 'mcq',
    prompt: 'Phân tích đa thức $x(x - 5) + 3(5 - x)$ thành nhân tử:',
    options: ['$(x - 5)(x - 3)$', '$(x - 5)(x + 3)$', '$(5 - x)(x + 3)$', '$(x - 5)(3 - x)$'],
    correctAnswer: '$(x - 5)(x - 3)$',
    errorTags: {
      '$(x - 5)(x + 3)$': 'Quên đổi dấu khi đổi $(5-x) = -(x-5)$',
      '$(5 - x)(x + 3)$': 'Đổi dấu sai khi đặt nhân tử chung',
      '$(x - 5)(3 - x)$': 'Sai thứ tự phép trừ'
    },
    optionFeedback: {
      '$(x - 5)(x + 3)$': 'Vì $5 - x = -(x - 5)$ nên $+3(5-x) = -3(x-5)$, dấu phải là $-3$.',
      '$(5 - x)(x + 3)$': '$x(x-5) = -x(5-x)$, khi đặt $(5-x)$ phải là $(5-x)(3-x) = (x-5)(x-3)$.',
      '$(x - 5)(3 - x)$': 'Sai dấu toàn phần khi đổi vị trí.'
    },
    solutionSteps: '$x(x - 5) + 3(5 - x) = x(x - 5) - 3(x - 5) = (x - 5)(x - 3)$.',
    hint: 'Đổi $5 - x = -(x - 5)$ để làm xuất hiện nhân tử chung $(x - 5)$.'
  },
  {
    id: 'ch2_t2_q4',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 3,
    type: 'input',
    prompt: 'Tìm tổng tất cả các giá trị của $x$ thỏa mãn $x^3 - 9x = 0$ (nhập một số nguyên).',
    correctAnswer: '0',
    acceptedAnswers: ['0'],
    defaultErrorTag: 'Bỏ sót nghiệm x = 0 hoặc chỉ lấy nghiệm dương',
    errorTags: {
      '3': 'Chia hai vế cho $x$ làm mất nghiệm $x=0$ và bỏ nghiệm $-3$',
      '6': 'Bỏ sót nghiệm âm $-3$'
    },
    solutionSteps: '$x(x^2 - 9) = 0 \\Leftrightarrow x(x - 3)(x + 3) = 0 \\Rightarrow x \\in \\{0; 3; -3\\}$. Tổng các nghiệm là $0 + 3 + (-3) = 0$.',
    hint: 'Đặt nhân tử chung $x$ trước, không chia hai vế cho $x$.'
  },
  {
    id: 'ch2_t2_q5',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 3,
    type: 'mcq',
    prompt: 'Phân tích đa thức $x^2 - 5x + 6$ thành nhân tử ta được:',
    options: ['$(x - 2)(x - 3)$', '$(x + 2)(x + 3)$', '$(x - 1)(x - 6)$', '$(x + 1)(x - 6)$'],
    correctAnswer: '$(x - 2)(x - 3)$',
    errorTags: {
      '$(x + 2)(x + 3)$': 'Sai dấu khi tách hạng tử bậc nhất',
      '$(x - 1)(x - 6)$': 'Nhầm tích $(-1)(-6) = 6$ nhưng tổng là $-7$',
      '$(x + 1)(x - 6)$': 'Nhầm tích $(1)(-6) = -6 \\neq 6$'
    },
    optionFeedback: {
      '$(x + 2)(x + 3)$': '$(x+2)(x+3) = x^2 + 5x + 6$, dấu của $5x$ phải âm.',
      '$(x - 1)(x - 6)$': '$(-1) + (-6) = -7 \\neq -5$.',
      '$(x + 1)(x - 6)$': '$1 \\cdot (-6) = -6 \\neq +6$.'
    },
    solutionSteps: '$x^2 - 5x + 6 = x^2 - 2x - 3x + 6 = x(x - 2) - 3(x - 2) = (x - 2)(x - 3)$.',
    hint: 'Tách $-5x = -2x - 3x$ (vì $(-2) + (-3) = -5$ và $(-2)(-3) = 6$).'
  },
  {
    id: 'ch2_t2_q6',
    topicId: 'ch2_t2',
    chapterId: 'ch2',
    level: 4,
    type: 'input',
    prompt: 'Với mọi số nguyên $n$, biểu thức $n^3 - n$ luôn chia hết cho số nguyên dương lớn nhất nào? (nhập một số nguyên)',
    correctAnswer: '6',
    acceptedAnswers: ['6'],
    defaultErrorTag: 'Chưa phân tích hết thành tích 3 số nguyên liên tiếp',
    errorTags: {
      '2': 'Mới xét tính chẵn lẻ, chưa xét chia hết cho 3',
      '3': 'Chưa xét chia hết cho 2'
    },
    solutionSteps: '$n^3 - n = n(n^2 - 1) = (n - 1)n(n + 1)$ là tích 3 số nguyên liên tiếp nên chia hết cho $2$ và $3$, suy ra luôn chia hết cho $6$.',
    hint: 'Phân tích $n^3 - n = (n-1)n(n+1)$ — tích của 3 số nguyên liên tiếp.'
  },

  // ================= CHƯƠNG III: TỨ GIÁC =================
  // Topic ch3_t1: Tổng các góc tứ giác, hình thang cân, hình bình hành
  {
    id: 'ch3_t1_q1',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 1,
    type: 'input',
    prompt: 'Cho tứ giác $ABCD$ có $\\widehat{A} = 80^\\circ, \\widehat{B} = 110^\\circ, \\widehat{C} = 75^\\circ$. Số đo góc $\\widehat{D}$ bằng bao nhiêu độ? (chỉ nhập số)',
    correctAnswer: '95',
    acceptedAnswers: ['95', '95°'],
    defaultErrorTag: 'Nhầm tổng các góc tứ giác với tam giác (180°)',
    errorTags: {
      '105': 'Tính nhầm phép trừ 360 - 265'
    },
    solutionSteps: 'Tổng 4 góc của tứ giác bằng $360^\\circ$. Do đó $\\widehat{D} = 360^\\circ - (80^\\circ + 110^\\circ + 75^\\circ) = 360^\\circ - 265^\\circ = 95^\\circ$.',
    hint: 'Tổng số đo 4 góc trong một tứ giác luôn bằng $360^\\circ$.'
  },
  {
    id: 'ch3_t1_q2',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 1,
    type: 'mcq',
    prompt: 'Khẳng định nào sau đây **SAI** về hình thang cân?',
    options: [
      'Hai cạnh đáy bằng nhau',
      'Hai cạnh bên bằng nhau',
      'Hai đường chéo bằng nhau',
      'Hai góc kề một đáy bằng nhau'
    ],
    correctAnswer: 'Hai cạnh đáy bằng nhau',
    errorTags: {
      'Hai cạnh bên bằng nhau': 'Nhớ nhầm tính chất hình thang cân',
      'Hai đường chéo bằng nhau': 'Nhớ nhầm tính chất đường chéo hình thang cân',
      'Hai góc kề một đáy bằng nhau': 'Nhầm định nghĩa hình thang cân'
    },
    optionFeedback: {
      'Hai cạnh bên bằng nhau': 'Tính chất này ĐÚNG với hình thang cân.',
      'Hai đường chéo bằng nhau': 'Tính chất này ĐÚNG với hình thang cân.',
      'Hai góc kề một đáy bằng nhau': 'Tính chất này ĐÚNG theo định nghĩa hình thang cân.'
    },
    solutionSteps: 'Hình thang cân nói chung có hai đáy song song nhưng **không bằng nhau** (nếu hai đáy bằng nhau thì trở thành hình chữ nhật).',
    hint: 'Hình thang cân chỉ có hai cạnh bên bằng nhau, còn hai đáy dài ngắn khác nhau.'
  },
  {
    id: 'ch3_t1_q3',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 2,
    type: 'mcq',
    prompt: 'Cho hình bình hành $ABCD$ có $\\widehat{A} = 65^\\circ$. Số đo góc $\\widehat{B}$ là:',
    options: ['$115^\\circ$', '$65^\\circ$', '$130^\\circ$', '$25^\\circ$'],
    correctAnswer: '$115^\\circ$',
    errorTags: {
      '$65^\\circ$': 'Nhầm hai góc kề nhau bằng nhau (chỉ hai góc đối mới bằng nhau)',
      '$130^\\circ$': 'Nhầm phép tính bù $180^\\circ - 65^\\circ$',
      '$25^\\circ$': 'Nhầm hai góc kề phụ nhau ($90^\\circ$) thay vì bù nhau ($180^\\circ$)'
    },
    optionFeedback: {
      '$65^\\circ$': 'Trong hình bình hành, hai góc **đối** bằng nhau ($\\widehat{C} = 65^\\circ$), còn hai góc kề một cạnh bù nhau.',
      '$130^\\circ$': '$180^\\circ - 65^\\circ = 115^\\circ$, kiểm tra lại phép trừ.',
      '$25^\\circ$': 'Hai góc kề nhau của hình bình hành có tổng bằng $180^\\circ$ (hai góc trong cùng phía), không phải $90^\\circ$.'
    },
    solutionSteps: 'Vì $AD \\parallel BC$ nên $\\widehat{A} + \\widehat{B} = 180^\\circ \\Rightarrow \\widehat{B} = 180^\\circ - 65^\\circ = 115^\\circ$.',
    hint: 'Trong hình bình hành, hai góc kề một cạnh bù nhau (tổng bằng $180^\\circ$).'
  },
  {
    id: 'ch3_t1_q4',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 2,
    type: 'mcq',
    prompt: 'Dấu hiệu nào sau đây **không đủ** để kết luận tứ giác $ABCD$ là hình bình hành?',
    options: [
      'Hai cạnh đối $AB = CD$ và $AD \\parallel BC$',
      'Các cạnh đối $AB = CD$ và $AD = BC$',
      'Hai đường chéo cắt nhau tại trung điểm mỗi đường',
      'Hai cạnh đối $AB \\parallel CD$ và $AB = CD$'
    ],
    correctAnswer: 'Hai cạnh đối $AB = CD$ và $AD \\parallel BC$',
    errorTags: {
      'Các cạnh đối $AB = CD$ và $AD = BC$': 'Nhầm dấu hiệu chuẩn của hình bình hành',
      'Hai đường chéo cắt nhau tại trung điểm mỗi đường': 'Nhầm dấu hiệu đường chéo hình bình hành',
      'Hai cạnh đối $AB \\parallel CD$ và $AB = CD$': 'Nhầm dấu hiệu một cặp cạnh đối vừa song song vừa bằng nhau'
    },
    optionFeedback: {
      'Các cạnh đối $AB = CD$ và $AD = BC$': 'Đây LÀ dấu hiệu đúng của hình bình hành.',
      'Hai đường chéo cắt nhau tại trung điểm mỗi đường': 'Đây LÀ dấu hiệu đúng của hình bình hành.',
      'Hai cạnh đối $AB \\parallel CD$ và $AB = CD$': 'Đây LÀ dấu hiệu đúng của hình bình hành.'
    },
    solutionSteps: 'Nếu $AD \\parallel BC$ và $AB = CD$ thì tứ giác có thể là **hình thang cân** chứ chưa chắc là hình bình hành. Phải là *cùng một cặp cạnh* vừa song song vừa bằng nhau.',
    hint: 'Nghĩ đến hình thang cân: hai đáy song song và hai cạnh bên bằng nhau!'
  },
  {
    id: 'ch3_t1_q5',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 3,
    type: 'input',
    prompt: 'Cho hình bình hành $ABCD$ có chu vi bằng $36\\text{ cm}$ và $AB - BC = 4\\text{ cm}$. Độ dài cạnh $AB$ bằng bao nhiêu cm?',
    correctAnswer: '11',
    acceptedAnswers: ['11', '11cm'],
    defaultErrorTag: 'Quên chia đôi chu vi để được nửa chu vi',
    errorTags: {
      '20': 'Dùng chu vi 36 thay vì nửa chu vi 18'
    },
    solutionSteps: 'Nửa chu vi: $AB + BC = 36 : 2 = 18\\text{ cm}$. Kết hợp $AB - BC = 4\\text{ cm}$ suy ra $AB = (18 + 4) : 2 = 11\\text{ cm}$.',
    hint: 'Chu vi hình bình hành là $2(AB + BC) = 36$, suy ra $AB + BC = 18$.'
  },
  {
    id: 'ch3_t1_q6',
    topicId: 'ch3_t1',
    chapterId: 'ch3',
    level: 4,
    type: 'input',
    prompt: 'Cho hình thang cân $ABCD$ ($AB \\parallel CD, AB < CD$) có $AB = 6\\text{ cm}$, $CD = 14\\text{ cm}$, cạnh bên $BC = 5\\text{ cm}$. Đường cao của hình thang cân bằng bao nhiêu cm?',
    correctAnswer: '3',
    acceptedAnswers: ['3', '3cm'],
    defaultErrorTag: 'Tính nhầm hình chiếu cạnh bên xuống đáy lớn',
    errorTags: {
      '4': 'Nhầm bộ số Pythagore 3-4-5',
      '5': 'Lấy nhầm cạnh bên làm đường cao'
    },
    solutionSteps: 'Hạ $AH, BK \\perp CD$. Khi đó $DH = CK = \\frac{CD - AB}{2} = \\frac{14 - 6}{2} = 4\\text{ cm}$. Theo Pythagore trong $\\triangle BKC$ vuông tại $K$: $BK = \\sqrt{5^2 - 4^2} = 3\\text{ cm}$.',
    hint: 'Hạ hai đường cao từ $A$ và $B$ xuống $CD$, độ dài mỗi đoạn thừa ở hai đầu là $(CD - AB)/2$.'
  },

  // Topic ch3_t2: Hình chữ nhật, hình thoi, hình vuông
  {
    id: 'ch3_t2_q1',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 1,
    type: 'input',
    prompt: 'Cho tam giác $ABC$ vuông tại $A$ có cạnh huyền $BC = 10\\text{ cm}$. Độ dài đường trung tuyến $AM$ ứng với cạnh huyền bằng bao nhiêu cm?',
    correctAnswer: '5',
    acceptedAnswers: ['5', '5cm'],
    defaultErrorTag: 'Quên định lí đường trung tuyến ứng với cạnh huyền',
    solutionSteps: 'Trong tam giác vuông, đường trung tuyến ứng với cạnh huyền bằng nửa cạnh huyền: $AM = \\frac{1}{2} BC = 5\\text{ cm}$.',
    hint: 'Nhớ định lí: đường trung tuyến ứng với cạnh huyền bằng một nửa cạnh huyền.'
  },
  {
    id: 'ch3_t2_q2',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 1,
    type: 'mcq',
    prompt: 'Hình bình hành có **hai đường chéo vuông góc với nhau** là hình gì?',
    options: ['Hình thoi', 'Hình chữ nhật', 'Hình thang cân', 'Chưa đủ điều kiện kết luận'],
    correctAnswer: 'Hình thoi',
    errorTags: {
      'Hình chữ nhật': 'Nhầm dấu hiệu hình chữ nhật (hai đường chéo bằng nhau)',
      'Hình thang cân': 'Nhầm dấu hiệu hình thang cân',
      'Chưa đủ điều kiện kết luận': 'Quên dấu hiệu nhận biết hình thoi'
    },
    optionFeedback: {
      'Hình chữ nhật': 'Hình bình hành có hai đường chéo **bằng nhau** là hình chữ nhật, còn **vuông góc** là hình thoi.',
      'Hình thang cân': 'Hình bình hành đã có các cạnh đối song song.',
      'Chưa đủ điều kiện kết luận': 'Đây là một trong ba dấu hiệu nhận biết hình thoi từ hình bình hành.'
    },
    solutionSteps: 'Theo dấu hiệu nhận biết: Hình bình hành có hai đường chéo vuông góc với nhau là hình thoi.',
    hint: 'Phân biệt: đường chéo bằng nhau -> Hình chữ nhật; đường chéo vuông góc -> Hình thoi.'
  },
  {
    id: 'ch3_t2_q3',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 2,
    type: 'input',
    prompt: 'Một hình thoi có độ dài hai đường chéo lần lượt là $6\\text{ cm}$ và $8\\text{ cm}$. Cạnh của hình thoi đó dài bao nhiêu cm?',
    correctAnswer: '5',
    acceptedAnswers: ['5', '5cm'],
    defaultErrorTag: 'Quên chia đôi độ dài hai đường chéo trước khi dùng Pythagore',
    errorTags: {
      '10': 'Dùng trực tiếp 6 và 8 thay vì nửa đường chéo 3 và 4'
    },
    solutionSteps: 'Hai đường chéo hình thoi vuông góc và cắt nhau tại trung điểm nên tạo thành 4 tam giác vuông có hai cạnh góc vuông là $3\\text{ cm}$ và $4\\text{ cm}$. Cạnh hình thoi là $\\sqrt{3^2 + 4^2} = 5\\text{ cm}$.',
    hint: 'Hai đường chéo cắt nhau tại trung điểm, nên nửa đường chéo là $3\\text{ cm}$ và $4\\text{ cm}$.'
  },
  {
    id: 'ch3_t2_q4',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 2,
    type: 'mcq',
    prompt: 'Hình chữ nhật có thêm điều kiện nào sau đây trở thành **hình vuông**?',
    options: [
      'Hai cạnh kề bằng nhau',
      'Hai đường chéo bằng nhau',
      'Có hai góc đối bằng nhau',
      'Các cạnh đối song song'
    ],
    correctAnswer: 'Hai cạnh kề bằng nhau',
    errorTags: {
      'Hai đường chéo bằng nhau': 'Đưa điều kiện đã có sẵn ở hình chữ nhật',
      'Có hai góc đối bằng nhau': 'Đưa điều kiện đã có sẵn ở hình chữ nhật',
      'Các cạnh đối song song': 'Đưa điều kiện đã có sẵn ở hình chữ nhật'
    },
    optionFeedback: {
      'Hai đường chéo bằng nhau': 'Mọi hình chữ nhật đều đã có hai đường chéo bằng nhau.',
      'Có hai góc đối bằng nhau': 'Mọi hình chữ nhật đều đã có 4 góc vuông.',
      'Các cạnh đối song song': 'Mọi hình chữ nhật đều là hình bình hành nên các cạnh đối đã song song.'
    },
    solutionSteps: 'Hình chữ nhật có hai cạnh kề bằng nhau (hoặc hai đường chéo vuông góc, hoặc một đường chéo là phân giác của một góc) là hình vuông.',
    hint: 'Hình vuông vừa là hình chữ nhật vừa là hình thoi.'
  },
  {
    id: 'ch3_t2_q5',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 3,
    type: 'input',
    prompt: 'Một hình vuông có đường chéo bằng $\\sqrt{18}\\text{ cm}$. Diện tích hình vuông đó bằng bao nhiêu $\\text{cm}^2$?',
    correctAnswer: '9',
    acceptedAnswers: ['9'],
    defaultErrorTag: 'Quên công thức diện tích hình vuông theo đường chéo',
    errorTags: {
      '18': 'Quên chia 2 trong công thức $S = d^2 / 2$'
    },
    solutionSteps: 'Hình vuông cũng là hình thoi có hai đường chéo bằng nhau $d = \\sqrt{18}$. Do đó $S = \\frac{1}{2} d^2 = \\frac{1}{2} \\cdot 18 = 9\\text{ cm}^2$.',
    hint: 'Diện tích hình thoi bằng nửa tích hai đường chéo.'
  },
  {
    id: 'ch3_t2_q6',
    topicId: 'ch3_t2',
    chapterId: 'ch3',
    level: 4,
    type: 'mcq',
    prompt: 'Cho tam giác $ABC$ vuông tại $A$ ($AB < AC$), $M$ là trung điểm $BC$. Kẻ $MD \\perp AB$ ($D \\in AB$), $ME \\perp AC$ ($E \\in AC$). Tứ giác $ADME$ là hình gì và cần thêm điều kiện gì của $\\triangle ABC$ để $ADME$ là hình vuông?',
    options: [
      'Hình chữ nhật; thêm $\\triangle ABC$ vuông cân tại $A$',
      'Hình thoi; thêm $\\triangle ABC$ cân tại $A$',
      'Hình chữ nhật; thêm $\\widehat{B} = 60^\\circ$',
      'Hình bình hành; thêm $AB = BC$'
    ],
    correctAnswer: 'Hình chữ nhật; thêm $\\triangle ABC$ vuông cân tại $A$',
    errorTags: {
      'Hình thoi; thêm $\\triangle ABC$ cân tại $A$': 'Nhầm 3 góc vuông là hình thoi',
      'Hình chữ nhật; thêm $\\widehat{B} = 60^\\circ$': 'Sai điều kiện cạnh bằng nhau',
      'Hình bình hành; thêm $AB = BC$': 'Không tồn tại tam giác vuông có AB = BC'
    },
    optionFeedback: {
      'Hình thoi; thêm $\\triangle ABC$ cân tại $A$': '$ADME$ có 3 góc vuông ($\\widehat{A}=\\widehat{D}=\\widehat{E}=90^\\circ$) nên trước hết là hình chữ nhật.',
      'Hình chữ nhật; thêm $\\widehat{B} = 60^\\circ$': 'Để $AD = AE$ thì $AB = AC$, tức $\\triangle ABC$ phải vuông cân.',
      'Hình bình hành; thêm $AB = BC$': 'Cạnh huyền $BC$ luôn lớn hơn cạnh góc vuông $AB$.'
    },
    solutionSteps: '$ADME$ có $\\widehat{A} = \\widehat{D} = \\widehat{E} = 90^\\circ$ nên là hình chữ nhật. $AD = \\frac{1}{2}AB$, $AE = \\frac{1}{2}AC$ (đường trung bình). Để $ADME$ là hình vuông thì $AD = AE \\Leftrightarrow AB = AC$.',
    hint: '$ADME$ có 3 góc vuông nên là hình chữ nhật; để thành hình vuông cần $AD = AE$.'
  },

  // ================= CHƯƠNG IV: ĐỊNH LÍ THALÈS =================
  {
    id: 'ch4_t1_q1',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 1,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ có $D \\in AB, E \\in AC$ sao cho $DE \\parallel BC$. Biết $AD = 2\\text{ cm}, DB = 4\\text{ cm}, AE = 3\\text{ cm}$. Độ dài $EC$ bằng bao nhiêu cm?',
    correctAnswer: '6',
    acceptedAnswers: ['6', '6cm'],
    defaultErrorTag: 'Lập sai tỉ lệ thức Thalès (nhầm AD/AB với AD/DB)',
    errorTags: {
      '9': 'Nhầm EC với AC (AC = 9 cm)',
      '1.5': 'Viết ngược tỉ số Thalès'
    },
    solutionSteps: 'Vì $DE \\parallel BC$, theo định lí Thalès: $\\frac{AD}{DB} = \\frac{AE}{EC} \\Rightarrow \\frac{2}{4} = \\frac{3}{EC} \\Rightarrow EC = 6\\text{ cm}$.',
    hint: 'Dùng tỉ lệ $\\frac{AD}{DB} = \\frac{AE}{EC}$.'
  },
  {
    id: 'ch4_t1_q2',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 1,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ có $M, N$ lần lượt là trung điểm của $AB, AC$. Biết $BC = 12\\text{ cm}$. Độ dài $MN$ bằng bao nhiêu cm?',
    correctAnswer: '6',
    acceptedAnswers: ['6', '6cm'],
    defaultErrorTag: 'Nhầm tính chất đường trung bình của tam giác',
    errorTags: {
      '24': 'Nhân 2 thay vì chia 2'
    },
    solutionSteps: '$MN$ là đường trung bình của $\\triangle ABC$ nên $MN = \\frac{1}{2}BC = 6\\text{ cm}$.',
    hint: 'Đường trung bình nối trung điểm hai cạnh bằng nửa cạnh thứ ba.'
  },
  {
    id: 'ch4_t1_q3',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 2,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ có $DE \\parallel BC$ ($D \\in AB, E \\in AC$). Biết $AD = 3\\text{ cm}, DB = 6\\text{ cm}, BC = 15\\text{ cm}$. Tính độ dài $DE$ (cm).',
    correctAnswer: '5',
    acceptedAnswers: ['5', '5cm'],
    defaultErrorTag: 'Lập sai tỉ số hệ quả Thalès (dùng AD/DB thay vì AD/AB)',
    errorTags: {
      '7.5': 'Dùng nhầm AD/DB = 3/6 = 1/2 nên tính DE = 15/2 = 7.5'
    },
    solutionSteps: 'Theo hệ quả Thalès: $\\frac{DE}{BC} = \\frac{AD}{AB}$. Vì $AB = 3 + 6 = 9\\text{ cm}$, nên $\\frac{DE}{15} = \\frac{3}{9} = \\frac{1}{3} \\Rightarrow DE = 5\\text{ cm}$.',
    hint: 'Cẩn thận! Với đoạn song song $DE/BC$ phải lấy $AD/AB$, KHÔNG phải $AD/DB$.'
  },
  {
    id: 'ch4_t1_q4',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 2,
    type: 'mcq',
    prompt: 'Cho $\\triangle ABC$ có $AD$ là đường phân giác của góc $A$ ($D \\in BC$). Đẳng thức nào sau đây đúng?',
    options: [
      '$\\frac{DB}{DC} = \\frac{AB}{AC}$',
      '$\\frac{DB}{DC} = \\frac{AC}{AB}$',
      '$\\frac{DB}{BC} = \\frac{AB}{AC}$',
      '$\\frac{AD}{BC} = \\frac{AB}{AC}$'
    ],
    correctAnswer: '$\\frac{DB}{DC} = \\frac{AB}{AC}$',
    errorTags: {
      '$\\frac{DB}{DC} = \\frac{AC}{AB}$': 'Lập ngược tỉ số đường phân giác',
      '$\\frac{DB}{BC} = \\frac{AB}{AC}$': 'Nhầm đoạn $DC$ với cả cạnh $BC$',
      '$\\frac{AD}{BC} = \\frac{AB}{AC}$': 'Nhầm độ dài đường phân giác vào tỉ số'
    },
    optionFeedback: {
      '$\\frac{DB}{DC} = \\frac{AC}{AB}$': 'Đoạn $DB$ kề cạnh $AB$, đoạn $DC$ kề cạnh $AC$, nên $\\frac{DB}{DC} = \\frac{AB}{AC}$.',
      '$\\frac{DB}{BC} = \\frac{AB}{AC}$': 'Phải là $\\frac{DB}{DC} = \\frac{AB}{AC}$.',
      '$\\frac{AD}{BC} = \\frac{AB}{AC}$': 'Tính chất đường phân giác liên hệ hai đoạn $DB, DC$ trên cạnh đối diện.'
    },
    solutionSteps: 'Theo tính chất đường phân giác trong tam giác: $\\frac{DB}{DC} = \\frac{AB}{AC}$.',
    hint: 'Đoạn kề bên nào đi với cạnh bên đó: $DB$ ứng với $AB$, $DC$ ứng với $AC$.'
  },
  {
    id: 'ch4_t1_q5',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 3,
    type: 'mcq',
    prompt: 'Cho $\\triangle ABC$ có $AB = 6, AC = 9$. Lấy $M \\in AB, N \\in AC$ sao cho $AM = 2, AN = 3$. Kết luận nào đúng?',
    options: [
      '$MN \\parallel BC$ theo định lí Thalès đảo',
      '$MN$ không song song với $BC$',
      '$MN$ là đường trung bình của $\\triangle ABC$',
      '$MN = \\frac{1}{2}BC$'
    ],
    correctAnswer: '$MN \\parallel BC$ theo định lí Thalès đảo',
    errorTags: {
      '$MN$ không song song với $BC$': 'Tính nhầm tỉ số $\\frac{AM}{AB}$ và $\\frac{AN}{AC}$',
      '$MN$ là đường trung bình của $\\triangle ABC$': 'Nhầm tỉ lệ 1/3 thành trung điểm 1/2',
      '$MN = \\frac{1}{2}BC$': 'Nhầm tỉ số đồng dạng 1/3 thành 1/2'
    },
    optionFeedback: {
      '$MN$ không song song với $BC$': 'Kiểm tra tỉ số: $\\frac{2}{6} = \\frac{1}{3}$ và $\\frac{3}{9} = \\frac{1}{3}$ nên bằng nhau!',
      '$MN$ là đường trung bình của $\\triangle ABC$': '$AM/AB = 1/3 \\neq 1/2$, nên $M$ không phải trung điểm.',
      '$MN = \\frac{1}{2}BC$': 'Do $AM/AB = 1/3$ nên $MN = \\frac{1}{3}BC$.'
    },
    solutionSteps: 'Ta có $\\frac{AM}{AB} = \\frac{2}{6} = \\frac{1}{3}$ và $\\frac{AN}{AC} = \\frac{3}{9} = \\frac{1}{3}$. Theo định lí Thalès đảo suy ra $MN \\parallel BC$.',
    hint: 'So sánh hai tỉ số $\\frac{AM}{AB}$ và $\\frac{AN}{AC}$.'
  },
  {
    id: 'ch4_t1_q6',
    topicId: 'ch4_t1',
    chapterId: 'ch4',
    level: 4,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ có $AB = 6\\text{ cm}, AC = 9\\text{ cm}, BC = 10\\text{ cm}$. Tia phân giác của góc $A$ cắt $BC$ tại $D$. Tính độ dài $BD$ (cm).',
    correctAnswer: '4',
    acceptedAnswers: ['4', '4cm'],
    defaultErrorTag: 'Nhầm tỉ số đường phân giác khi giải tổng tỉ',
    errorTags: {
      '6': 'Tìm nhầm độ dài cạnh DC thay vì BD'
    },
    solutionSteps: 'Theo tính chất đường phân giác: $\\frac{BD}{DC} = \\frac{AB}{AC} = \\frac{6}{9} = \\frac{2}{3}$. Suy ra $\\frac{BD}{BD + DC} = \\frac{2}{2 + 3} = \\frac{2}{5} \\Rightarrow BD = \\frac{2}{5} \\cdot 10 = 4\\text{ cm}$.',
    hint: 'Từ $\\frac{BD}{DC} = \\frac{2}{3}$ và $BD + DC = 10$, hãy giải bài toán tìm hai số biết tổng và tỉ.'
  },

  // ================= CHƯƠNG V: DỮ LIỆU VÀ BIỂU ĐỒ =================
  {
    id: 'ch5_t1_q1',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 1,
    type: 'mcq',
    prompt: 'Dữ liệu nào sau đây là **dữ liệu định lượng** (số liệu)?',
    options: [
      'Cân nặng (kg) của các bạn học sinh lớp 8A',
      'Môn thể thao yêu thích của các bạn lớp 8A',
      'Xếp loại hạnh kiểm của học sinh',
      'Tên các tỉnh thành của Việt Nam'
    ],
    correctAnswer: 'Cân nặng (kg) của các bạn học sinh lớp 8A',
    errorTags: {
      'Môn thể thao yêu thích của các bạn lớp 8A': 'Nhầm dữ liệu định tính (chữ) là định lượng',
      'Xếp loại hạnh kiểm của học sinh': 'Nhầm dữ liệu phân loại có thứ tự là số liệu',
      'Tên các tỉnh thành của Việt Nam': 'Nhầm dữ liệu danh mục là số liệu'
    },
    optionFeedback: {
      'Môn thể thao yêu thích của các bạn lớp 8A': 'Môn thể thao là chữ (Bóng đá, Cầu lông...) nên là dữ liệu định tính.',
      'Xếp loại hạnh kiểm của học sinh': 'Tốt, Khá, Đạt... không phải số nên là dữ liệu định tính.',
      'Tên các tỉnh thành của Việt Nam': 'Tên gọi là dữ liệu định tính.'
    },
    solutionSteps: 'Cân nặng được biểu diễn bằng các con số thực và có thể tính toán trung bình, cộng trừ nên là dữ liệu định lượng (số liệu).',
    hint: 'Dữ liệu định lượng là dữ liệu được biểu diễn bằng số liệu.'
  },
  {
    id: 'ch5_t1_q2',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 1,
    type: 'mcq',
    prompt: 'Để biểu diễn **tỉ lệ phần trăm** học sinh đạt mức Tốt, Khá, Đạt, Chưa đạt trong một lớp, loại biểu đồ nào thích hợp nhất?',
    options: [
      'Biểu đồ hình quạt tròn',
      'Biểu đồ đoạn thẳng',
      'Biểu đồ tranh',
      'Biểu đồ cột kép'
    ],
    correctAnswer: 'Biểu đồ hình quạt tròn',
    errorTags: {
      'Biểu đồ đoạn thẳng': 'Nhầm công dụng biểu đồ đoạn thẳng (theo thời gian)',
      'Biểu đồ tranh': 'Biểu đồ tranh dùng đếm số lượng đơn giản',
      'Biểu đồ cột kép': 'Biểu đồ cột kép dùng so sánh 2 nhóm'
    },
    optionFeedback: {
      'Biểu đồ đoạn thẳng': 'Biểu đồ đoạn thẳng dùng cho sự thay đổi của dữ liệu **theo thời gian**.',
      'Biểu đồ tranh': 'Biểu đồ tranh khó thể hiện chính xác tỉ lệ phần trăm.',
      'Biểu đồ cột kép': 'Biểu đồ cột kép phù hợp để so sánh hai bộ số liệu cùng tiêu chí.'
    },
    solutionSteps: 'Biểu đồ hình quạt tròn là lựa chọn tối ưu để biểu diễn cơ cấu / tỉ lệ phần trăm của các thành phần trong tổng thể ($100\\%$).',
    hint: 'Nhắc đến "tỉ lệ phần trăm trong tổng thể $100\\%$" -> chọn hình tròn!'
  },
  {
    id: 'ch5_t1_q3',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 2,
    type: 'mcq',
    prompt: 'Để theo dõi sự thay đổi nhiệt độ trung bình hàng tháng trong năm của Hà Nội, nên chọn loại biểu đồ nào?',
    options: [
      'Biểu đồ đoạn thẳng',
      'Biểu đồ hình quạt tròn',
      'Biểu đồ tranh',
      'Biểu đồ cột kép'
    ],
    correctAnswer: 'Biểu đồ đoạn thẳng',
    errorTags: {
      'Biểu đồ hình quạt tròn': 'Nhầm biểu đồ quạt tròn (chỉ dùng cho cơ cấu %)',
      'Biểu đồ tranh': 'Không phù hợp cho chuỗi nhiệt độ theo tháng',
      'Biểu đồ cột kép': 'Chỉ có 1 dãy số liệu theo thời gian'
    },
    optionFeedback: {
      'Biểu đồ hình quạt tròn': 'Nhiệt độ các tháng không cộng lại thành 100% nên không dùng hình quạt tròn.',
      'Biểu đồ tranh': 'Nhiệt độ thường là số thập phân và cần thấy xu hướng tăng/giảm.',
      'Biểu đồ cột kép': 'Cột kép dùng khi so sánh 2 thành phố hoặc 2 nhóm.'
    },
    solutionSteps: 'Biểu đồ đoạn thẳng thể hiện tốt nhất **xu hướng thay đổi theo thời gian** (qua các tháng).',
    hint: 'Dữ liệu thay đổi theo dòng thời gian -> dùng biểu đồ đoạn thẳng.'
  },
  {
    id: 'ch5_t1_q4',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 2,
    type: 'input',
    prompt: 'Lớp 8A có $40$ học sinh. Trong biểu đồ hình quạt tròn về phương tiện đi học, có $35\\%$ học sinh đi xe đạp. Số học sinh đi xe đạp là bao nhiêu bạn?',
    correctAnswer: '14',
    acceptedAnswers: ['14'],
    defaultErrorTag: 'Tính sai tỉ lệ phần trăm từ tổng số',
    solutionSteps: 'Số học sinh đi xe đạp là: $40 \\times 35\\% = 40 \\times \\frac{35}{100} = 14$ (học sinh).',
    hint: 'Lấy tổng số học sinh nhân với $35\\%$.'
  },
  {
    id: 'ch5_t1_q5',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 3,
    type: 'input',
    prompt: 'Một biểu đồ cột kép so sánh số quyển sách đọc được của tổ 1 và tổ 2 trong 3 tháng: Tổ 1 đọc lần lượt 12, 15, 18 quyển; Tổ 2 đọc lần lượt 10, 14, 21 quyển. Trung bình mỗi tháng tổ 2 đọc nhiều hơn tổ 1 bao nhiêu quyển? (chỉ nhập số nguyên)',
    correctAnswer: '0',
    acceptedAnswers: ['0'],
    defaultErrorTag: 'Tính nhầm tổng số liệu trên biểu đồ cột kép',
    solutionSteps: 'Tổng tổ 1: $12 + 15 + 18 = 45$ quyển. Tổng tổ 2: $10 + 14 + 21 = 45$ quyển. Vậy trung bình mỗi tháng cả hai tổ đều đọc $15$ quyển, chênh lệch là $0$.',
    hint: 'Tính tổng số sách mỗi tổ đọc trong 3 tháng rồi chia cho 3.'
  },
  {
    id: 'ch5_t1_q6',
    topicId: 'ch5_t1',
    chapterId: 'ch5',
    level: 4,
    type: 'mcq',
    prompt: 'Trong biểu đồ hình quạt tròn, một khu vực chiếm $25\\%$ tổng thể sẽ có góc ở tâm hình tròn bằng bao nhiêu độ?',
    options: ['$90^\\circ$', '$25^\\circ$', '$45^\\circ$', '$72^\\circ$'],
    correctAnswer: '$90^\\circ$',
    errorTags: {
      '$25^\\circ$': 'Nhầm phần trăm bằng trực tiếp số đo độ',
      '$45^\\circ$': 'Chia nhầm cho $180^\\circ$ thay vì $360^\\circ$',
      '$72^\\circ$': 'Tính nhầm $20\\%$ của $360^\\circ$'
    },
    optionFeedback: {
      '$25^\\circ$': 'Cả hình tròn là $360^\\circ$ ứng với $100\\%$, không phải $100^\\circ$.',
      '$45^\\circ$': 'Cả vòng tròn là $360^\\circ$, không phải $180^\\circ$.',
      '$72^\\circ$': '$72^\\circ$ tương ứng với $20\\%$, còn $25\\% \\cdot 360^\\circ = 90^\\circ$.'
    },
    solutionSteps: 'Góc ở tâm tương ứng với $25\\%$ là: $25\\% \\times 360^\\circ = \\frac{1}{4} \\times 360^\\circ = 90^\\circ$.',
    hint: 'Toàn bộ hình tròn là $360^\\circ$ ứng với $100\\%$.'
  }
];

module.exports = { TAP1_QUESTIONS };
