/**
 * Ngân hàng câu hỏi Toán 8 - Kết nối tri thức với cuộc sống (Tập 2: Chương VI - Chương X)
 */

const TAP2_QUESTIONS = [
  // ================= CHƯƠNG VI: PHÂN THỨC ĐẠI SỐ =================
  // Topic ch6_t1: ĐKXĐ, rút gọn và tính chất phân thức
  {
    id: 'ch6_t1_q1',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 1,
    type: 'mcq',
    prompt: 'Điều kiện xác định của phân thức $\\frac{x + 2}{x - 3}$ là:',
    options: ['$x \\neq 3$', '$x \\neq -2$', '$x \\neq -3$', '$x \\neq 3$ và $x \\neq -2$'],
    correctAnswer: '$x \\neq 3$',
    errorTags: {
      '$x \\neq -2$': 'Nhầm điều kiện cho tử thức khác 0',
      '$x \\neq -3$': 'Sai dấu khi giải phương trình $x - 3 = 0$',
      '$x \\neq 3$ và $x \\neq -2$': 'Đặt điều kiện thừa cho tử thức bằng 0'
    },
    optionFeedback: {
      '$x \\neq -2$': 'Tử thức $x + 2$ có thể bằng $0$. Chỉ **mẫu thức** mới cần khác $0$.',
      '$x \\neq -3$': '$x - 3 \\neq 0 \\Leftrightarrow x \\neq 3$, không phải $-3$.',
      '$x \\neq 3$ và $x \\neq -2$': 'Phân thức $\\frac{A}{B}$ chỉ cần $B \\neq 0$, tử thức $A$ không cần khác $0$.'
    },
    solutionSteps: 'Phân thức xác định khi mẫu thức khác $0$: $x - 3 \\neq 0 \\Leftrightarrow x \\neq 3$.',
    hint: 'Phân thức $\\frac{A}{B}$ xác định khi mẫu $B \\neq 0$.'
  },
  {
    id: 'ch6_t1_q2',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 1,
    type: 'mcq',
    prompt: 'Rút gọn phân thức $\\frac{4x^2y}{6xy^2}$ (với $x, y \\neq 0$) ta được:',
    options: ['$\\frac{2x}{3y}$', '$\\frac{2}{3}xy$', '$\\frac{2x^2}{3y^2}$', '$\\frac{4x}{6y}$'],
    correctAnswer: '$\\frac{2x}{3y}$',
    errorTags: {
      '$\\frac{2}{3}xy$': 'Chia nhầm số mũ biến ở mẫu đưa lên tử',
      '$\\frac{2x^2}{3y^2}$': 'Quên rút gọn phần biến $xy$',
      '$\\frac{4x}{6y}$': 'Chưa rút gọn hết hệ số $4$ và $6$'
    },
    optionFeedback: {
      '$\\frac{2}{3}xy$': '$y : y^2 = \\frac{1}{y}$, nên $y$ phải nằm ở mẫu.',
      '$\\frac{2x^2}{3y^2}$': 'Cả tử và mẫu đều có nhân tử chung $2xy$, chưa rút gọn $xy$.',
      '$\\frac{4x}{6y}$': 'Tử và mẫu còn chia hết cho $2$.'
    },
    solutionSteps: 'Chia cả tử và mẫu cho nhân tử chung $2xy$: $\\frac{4x^2y}{6xy^2} = \\frac{2x}{3y}$.',
    hint: 'Tìm nhân tử chung của $4x^2y$ và $6xy^2$ là $2xy$.'
  },
  {
    id: 'ch6_t1_q3',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 2,
    type: 'mcq',
    prompt: 'Rút gọn phân thức $\\frac{x^2 - 9}{x^2 + 3x}$ (với $x \\neq 0, x \\neq -3$) ta được:',
    options: ['$\\frac{x - 3}{x}$', '$\\frac{-9}{3x}$', '$\\frac{x + 3}{x}$', '$x - 3$'],
    correctAnswer: '$\\frac{x - 3}{x}$',
    errorTags: {
      '$\\frac{-9}{3x}$': 'Rút gọn sai kiểu gạch số hạng tổng thay vì nhân tử',
      '$\\frac{x + 3}{x}$': 'Rút nhầm nhân tử $(x - 3)$',
      '$x - 3$': 'Làm mất mẫu thức $x$'
    },
    optionFeedback: {
      '$\\frac{-9}{3x}$': 'Tuyệt đối KHÔNG gạch $x^2$ ở dạng tổng $x^2 - 9$ và $x^2 + 3x$! Phải phân tích thành nhân tử trước.',
      '$\\frac{x + 3}{x}$': 'Nhân tử chung là $(x + 3)$ nên sau khi rút gọn tử còn $(x - 3)$.',
      '$x - 3$': 'Ở mẫu còn nhân tử $x$ chưa bị triệt tiêu.'
    },
    solutionSteps: '$\\frac{x^2 - 9}{x^2 + 3x} = \\frac{(x - 3)(x + 3)}{x(x + 3)} = \\frac{x - 3}{x}$.',
    hint: 'Phân tích tử thành $(x-3)(x+3)$ và mẫu thành $x(x+3)$ trước khi rút gọn.'
  },
  {
    id: 'ch6_t1_q4',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 2,
    type: 'mcq',
    prompt: 'Mẫu thức chung đơn giản nhất của hai phân thức $\\frac{1}{x^2 - 4}$ và $\\frac{3}{x + 2}$ là:',
    options: ['$(x - 2)(x + 2)$', '$(x^2 - 4)(x + 2)$', '$x + 2$', '$(x - 2)^2(x + 2)$'],
    correctAnswer: '$(x - 2)(x + 2)$',
    errorTags: {
      '$(x^2 - 4)(x + 2)$': 'Nhân cả hai mẫu thay vì phân tích tìm MTC nhỏ nhất',
      '$x + 2$': 'Thiếu nhân tử $(x - 2)$',
      '$(x - 2)^2(x + 2)$': 'Thừa lũy thừa nhân tử'
    },
    optionFeedback: {
      '$(x^2 - 4)(x + 2)$': 'Vì $x^2 - 4 = (x-2)(x+2)$ đã chứa $(x+2)$, nên MTC chỉ cần $(x-2)(x+2)$.',
      '$x + 2$': '$x + 2$ không chia hết cho $x^2 - 4$.',
      '$(x - 2)^2(x + 2)$': 'Số mũ lớn nhất của $(x - 2)$ trong các mẫu chỉ là $1$.'
    },
    solutionSteps: 'Ta có $x^2 - 4 = (x - 2)(x + 2)$, chia hết cho $x + 2$. Vậy MTC là $(x - 2)(x + 2)$.',
    hint: 'Phân tích $x^2 - 4$ thành nhân tử trước.'
  },
  {
    id: 'ch6_t1_q5',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 3,
    type: 'input',
    prompt: 'Có bao nhiêu giá trị của $x$ làm cho phân thức $\\frac{x^2 - 1}{x^2 - 2x + 1}$ **không xác định**? (nhập số lượng giá trị)',
    correctAnswer: '1',
    acceptedAnswers: ['1'],
    defaultErrorTag: 'Chưa phân tích mẫu thành bình phương hoặc đếm nhầm nghiệm kép',
    errorTags: {
      '2': 'Nhầm phương trình $(x-1)^2 = 0$ có 2 nghiệm phân biệt hoặc xét nhầm cả tử thức'
    },
    solutionSteps: 'Mẫu thức $x^2 - 2x + 1 = (x - 1)^2 = 0 \\Leftrightarrow x = 1$. Chỉ có $1$ giá trị $x = 1$ làm phân thức không xác định.',
    hint: 'Đưa mẫu thức $x^2 - 2x + 1$ về bình phương của một hiệu.'
  },
  {
    id: 'ch6_t1_q6',
    topicId: 'ch6_t1',
    chapterId: 'ch6',
    level: 4,
    type: 'input',
    prompt: 'Tìm giá trị nguyên dương lớn nhất của $x$ để phân thức $A = \\frac{5}{x - 2}$ nhận giá trị là một số nguyên.',
    correctAnswer: '7',
    acceptedAnswers: ['7'],
    defaultErrorTag: 'Quên xét ước dương lớn nhất của 5',
    errorTags: {
      '5': 'Nhầm $x = 5$ thay vì $x - 2 = 5$'
    },
    solutionSteps: 'Để $A \\in \\mathbb{Z}$ thì $x - 2 \\in \\text{Ư}(5) = \\{\\pm 1; \\pm 5\\}$. Suy ra $x \\in \\{3; 1; 7; -3\\}$. Giá trị nguyên dương lớn nhất là $x = 7$.',
    hint: '$x - 2$ phải là ước của $5$, tức là $x - 2 \\in \\{-5, -1, 1, 5\\}$.'
  },

  // Topic ch6_t2: Các phép toán phân thức
  {
    id: 'ch6_t2_q1',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 1,
    type: 'mcq',
    prompt: 'Kết quả của phép cộng $\\frac{2x - 1}{x + 1} + \\frac{x + 4}{x + 1}$ (với $x \\neq -1$) là:',
    options: ['$3$', '$\\frac{3x + 3}{2x + 2}$', '$\\frac{3x + 5}{x + 1}$', '$\\frac{x - 5}{x + 1}$'],
    correctAnswer: '$3$',
    errorTags: {
      '$\\frac{3x + 3}{2x + 2}$': 'Cộng cả mẫu thức với mẫu thức',
      '$\\frac{3x + 5}{x + 1}$': 'Cộng nhầm $-1 + 4 = 5$',
      '$\\frac{x - 5}{x + 1}$': 'Nhầm phép cộng thành phép trừ'
    },
    optionFeedback: {
      '$\\frac{3x + 3}{2x + 2}$': 'Khi cộng hai phân thức cùng mẫu, ta cộng tử và **giữ nguyên mẫu**!',
      '$\\frac{3x + 5}{x + 1}$': '$-1 + 4 = +3$, sau đó $\\frac{3x+3}{x+1} = \\frac{3(x+1)}{x+1} = 3$.',
      '$\\frac{x - 5}{x + 1}$': 'Đề bài là phép cộng, không phải phép trừ.'
    },
    solutionSteps: '$\\frac{(2x - 1) + (x + 4)}{x + 1} = \\frac{3x + 3}{x + 1} = \\frac{3(x + 1)}{x + 1} = 3$.',
    hint: 'Giữ nguyên mẫu $x + 1$, cộng hai tử thức rồi rút gọn kết quả.'
  },
  {
    id: 'ch6_t2_q2',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 2,
    type: 'mcq',
    prompt: 'Kết quả phép trừ $\\frac{3x + 1}{x - 2} - \\frac{x - 3}{x - 2}$ (với $x \\neq 2$) là:',
    options: ['$\\frac{2x + 4}{x - 2}$', '$\\frac{2x - 2}{x - 2}$', '$2$', '$\\frac{4x - 2}{x - 2}$'],
    correctAnswer: '$\\frac{2x + 4}{x - 2}$',
    errorTags: {
      '$\\frac{2x - 2}{x - 2}$': 'Quên đổi dấu hạng tử $-3$ khi trừ phân thức',
      '$2$': 'Rút gọn sai từ $\\frac{2x - 2}{x - 2}$',
      '$\\frac{4x - 2}{x - 2}$': 'Cộng nhầm $3x + x$'
    },
    optionFeedback: {
      '$\\frac{2x - 2}{x - 2}$': 'Khi trừ tử thức: $(3x + 1) - (x - 3) = 3x + 1 - x + 3 = 2x + 4$. Em quên đổi dấu $-3$ thành $+3$!',
      '$2$': '$2x + 4 = 2(x + 2)$ không rút gọn được với $(x - 2)$.',
      '$\\frac{4x - 2}{x - 2}$': 'Đây là phép trừ nên $3x - x = 2x$.'
    },
    solutionSteps: '$\\frac{(3x + 1) - (x - 3)}{x - 2} = \\frac{3x + 1 - x + 3}{x - 2} = \\frac{2x + 4}{x - 2}$.',
    hint: 'Đặt tử thứ hai trong ngoặc: $(3x+1) - (x-3)$ rồi mới bỏ ngoặc.'
  },
  {
    id: 'ch6_t2_q3',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 2,
    type: 'mcq',
    prompt: 'Thực hiện phép chia $\\frac{x^2 - 4}{x} : \\frac{x + 2}{x^2}$ (với $x \\neq 0, x \\neq -2$) ta được:',
    options: ['$x(x - 2)$', '$\\frac{x - 2}{x}$', '$\\frac{x + 2}{x}$', '$\\frac{(x-2)(x+2)^2}{x^3}$'],
    correctAnswer: '$x(x - 2)$',
    errorTags: {
      '$\\frac{x - 2}{x}$': 'Rút gọn nhầm $x^2$ và $x$',
      '$\\frac{x + 2}{x}$': 'Rút gọn nhầm nhân tử $(x - 2)$',
      '$\\frac{(x-2)(x+2)^2}{x^3}$': 'Quên nghịch đảo phân thức chia'
    },
    optionFeedback: {
      '$\\frac{x - 2}{x}$': 'Khi nghịch đảo thành $\\cdot \\frac{x^2}{x+2}$, ta có $\\frac{x^2}{x} = x$ ở trên tử.',
      '$\\frac{x + 2}{x}$': 'Nhân tử $(x + 2)$ triệt tiêu cho nhau.',
      '$\\frac{(x-2)(x+2)^2}{x^3}$': 'Phép chia phân thức phải **nhân với nghịch đảo**.'
    },
    solutionSteps: '$\\frac{(x-2)(x+2)}{x} \\cdot \\frac{x^2}{x+2} = x(x - 2)$.',
    hint: 'Nhân với phân thức nghịch đảo $\\frac{x^2}{x + 2}$ rồi phân tích $x^2 - 4$.'
  },
  {
    id: 'ch6_t2_q4',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 3,
    type: 'mcq',
    prompt: 'Rút gọn biểu thức $P = \\frac{1}{x - 1} + \\frac{1}{1 - x}$ (với $x \\neq 1$) ta được:',
    options: ['$0$', '$\\frac{2}{x - 1}$', '$\\frac{2}{1 - x}$', '$1$'],
    correctAnswer: '$0$',
    errorTags: {
      '$\\frac{2}{x - 1}$': 'Đổi dấu mẫu nhưng quên đổi dấu tử hoặc dấu phép tính',
      '$\\frac{2}{1 - x}$': 'Cộng hai tử mà không quy đổi mẫu đối nhau',
      '$1$': 'Nhầm hai phân thức nghịch đảo với đối nhau'
    },
    optionFeedback: {
      '$\\frac{2}{x - 1}$': 'Vì $1 - x = -(x - 1)$ nên $\\frac{1}{1-x} = -\\frac{1}{x-1}$. Tổng hai phân thức đối nhau bằng $0$.',
      '$\\frac{2}{1 - x}$': 'Hai mẫu $x - 1$ và $1 - x$ đối nhau chứ không giống nhau.',
      '$1$': 'Đây là phép cộng hai phân thức đối nhau.'
    },
    solutionSteps: '$P = \\frac{1}{x - 1} - \\frac{1}{x - 1} = 0$.',
    hint: 'Áp dụng quy tắc đổi dấu: $\\frac{1}{1 - x} = \\frac{-1}{x - 1}$.'
  },
  {
    id: 'ch6_t2_q5',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 3,
    type: 'input',
    prompt: 'Cho biểu thức $B = \\left(\\frac{2x}{x^2 - 9} + \\frac{1}{x + 3}\\right) : \\frac{1}{x - 3}$ (với $x \\neq \\pm 3$). Giá trị của $B$ khi $x = 9$ là bao nhiêu?',
    correctAnswer: '2',
    acceptedAnswers: ['2'],
    defaultErrorTag: 'Quy đồng sai mẫu hoặc quên nghịch đảo khi chia',
    solutionSteps: 'Quy đồng trong ngoặc: $\\frac{2x + (x - 3)}{(x-3)(x+3)} = \\frac{3(x - 1)}{(x-3)(x+3)}$. Nhân nghịch đảo với $(x - 3)$ ta được $B = \\frac{3(x - 1)}{x + 3}$. Thay $x = 9$: $B = \\frac{3 \\cdot 8}{12} = 2$.',
    hint: 'Quy đồng biểu thức trong ngoặc với mẫu chung $(x-3)(x+3)$, sau đó nhân với $(x-3)$.'
  },
  {
    id: 'ch6_t2_q6',
    topicId: 'ch6_t2',
    chapterId: 'ch6',
    level: 4,
    type: 'input',
    prompt: 'Tính giá trị biểu thức $Q = \\frac{1}{1\\cdot 2} + \\frac{1}{2\\cdot 3} + \\frac{1}{3\\cdot 4} + \\dots + \\frac{1}{9\\cdot 10}$ (nhập dạng phân số a/b hoặc số thập phân).',
    correctAnswer: '0.9',
    acceptedAnswers: ['0.9', '9/10', '0,9'],
    defaultErrorTag: 'Chưa biết tách $\\frac{1}{n(n+1)} = \\frac{1}{n} - \\frac{1}{n+1}$',
    solutionSteps: 'Tách $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$. Khi cộng dồn các số hạng giữa triệt tiêu hết: $Q = 1 - \\frac{1}{10} = \\frac{9}{10} = 0.9$.',
    hint: 'Áp dụng $\\frac{1}{n(n+1)} = \\frac{1}{n} - \\frac{1}{n+1}$ cho từng phân số.'
  },

  // ================= CHƯƠNG VII: PHƯƠNG TRÌNH BẬC NHẤT & HÀM SỐ BẬC NHẤT =================
  // Topic ch7_t1: Phương trình bậc nhất & giải toán bằng cách lập PT
  {
    id: 'ch7_t1_q1',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 1,
    type: 'input',
    prompt: 'Nghiệm của phương trình $3x - 12 = 0$ là $x =$ bao nhiêu?',
    correctAnswer: '4',
    acceptedAnswers: ['4'],
    defaultErrorTag: 'Quên đổi dấu khi chuyển vế',
    errorTags: {
      '-4': 'Quên đổi dấu $-12$ thành $+12$ khi chuyển sang vế phải'
    },
    solutionSteps: '$3x - 12 = 0 \\Leftrightarrow 3x = 12 \\Leftrightarrow x = 4$.',
    hint: 'Chuyển $-12$ sang vế phải đổi dấu thành $+12$, sau đó chia cho $3$.'
  },
  {
    id: 'ch7_t1_q2',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 1,
    type: 'mcq',
    prompt: 'Phương trình nào sau đây là **phương trình bậc nhất một ẩn**?',
    options: ['$2x - 5 = 0$', '$0x + 3 = 0$', '$x^2 - 4 = 0$', '$\\frac{1}{x} + 2 = 0$'],
    correctAnswer: '$2x - 5 = 0$',
    errorTags: {
      '$0x + 3 = 0$': 'Quên điều kiện hệ số $a \\neq 0$',
      '$x^2 - 4 = 0$': 'Nhầm phương trình bậc hai thành bậc nhất',
      '$\\frac{1}{x} + 2 = 0$': 'Nhầm phương trình chứa ẩn ở mẫu là bậc nhất'
    },
    optionFeedback: {
      '$0x + 3 = 0$': 'Phương trình bậc nhất $ax + b = 0$ bắt buộc phải có $a \\neq 0$.',
      '$x^2 - 4 = 0$': 'Số mũ của $x$ là $2$ nên đây là phương trình bậc hai.',
      '$\\frac{1}{x} + 2 = 0$': 'Ẩn $x$ nằm ở mẫu thức nên không phải dạng $ax + b = 0$.'
    },
    solutionSteps: 'Phương trình bậc nhất một ẩn có dạng $ax + b = 0$ với $a \\neq 0$. Chỉ có $2x - 5 = 0$ thỏa mãn ($a = 2 \\neq 0, b = -5$).',
    hint: 'Kiểm tra dạng $ax + b = 0$ với điều kiện quan trọng: $a \\neq 0$!'
  },
  {
    id: 'ch7_t1_q3',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 2,
    type: 'input',
    prompt: 'Giải phương trình $5x - 3 = 2x + 9$. Nhập nghiệm $x$ tìm được:',
    correctAnswer: '4',
    acceptedAnswers: ['4'],
    defaultErrorTag: 'Quên đổi dấu khi chuyển vế',
    errorTags: {
      '2': 'Cộng nhầm $-3$ và $9$ thành $6$ hoặc chuyển $2x$ không đổi dấu',
      '-4': 'Sai dấu khi chia'
    },
    solutionSteps: '$5x - 2x = 9 + 3 \\Leftrightarrow 3x = 12 \\Leftrightarrow x = 4$.',
    hint: 'Chuyển các hạng tử chứa $x$ sang vế trái, hằng số sang vế phải và nhớ đổi dấu.'
  },
  {
    id: 'ch7_t1_q4',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 2,
    type: 'input',
    prompt: 'Giải phương trình $2(x - 3) - (x + 1) = 4$. Nhập nghiệm $x$:',
    correctAnswer: '11',
    acceptedAnswers: ['11'],
    defaultErrorTag: 'Sai dấu khi bỏ ngoặc có dấu trừ phía trước',
    errorTags: {
      '9': 'Quên đổi dấu $+1$ thành $-1$ khi bỏ ngoặc $-(x + 1)$',
      '5': 'Quên nhân $2$ với $-3$'
    },
    solutionSteps: '$2x - 6 - x - 1 = 4 \\Leftrightarrow x - 7 = 4 \\Leftrightarrow x = 11$.',
    hint: 'Chú ý $-(x + 1) = -x - 1$.'
  },
  {
    id: 'ch7_t1_q5',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 3,
    type: 'input',
    prompt: 'Một ô tô đi từ A đến B với vận tốc $50\\text{ km/h}$, lúc về đi với vận tốc $40\\text{ km/h}$. Thời gian về nhiều hơn thời gian đi là $30\\text{ phút}$ ($0{,}5\\text{ giờ}$). Quãng đường AB dài bao nhiêu km?',
    correctAnswer: '100',
    acceptedAnswers: ['100', '100km'],
    defaultErrorTag: 'Quên đổi phút sang giờ hoặc lập ngược phương trình hiệu thời gian',
    errorTags: {
      '6000': 'Quên đổi 30 phút thành 0,5 giờ (dùng trực tiếp số 30)'
    },
    solutionSteps: 'Gọi quãng đường AB là $x$ (km, $x > 0$). Ta có $\\frac{x}{40} - \\frac{x}{50} = 0{,}5 \\Leftrightarrow \\frac{x}{200} = 0{,}5 \\Leftrightarrow x = 100\\text{ km}$.',
    hint: 'Đổi $30\\text{ phút} = 0{,}5\\text{ giờ}$. Vận tốc nhỏ hơn thì thời gian đi nhiều hơn: $t_{\\text{về}} - t_{\\text{đi}} = 0{,}5$.'
  },
  {
    id: 'ch7_t1_q6',
    topicId: 'ch7_t1',
    chapterId: 'ch7',
    level: 4,
    type: 'input',
    prompt: 'Giải phương trình $\\frac{x - 1}{2} + \\frac{x - 2}{3} = \\frac{x + 5}{6}$. Nhập nghiệm $x$ tìm được:',
    correctAnswer: '3',
    acceptedAnswers: ['3'],
    defaultErrorTag: 'Quy đồng thiếu hạng tử hoặc sai dấu sau khi khử mẫu',
    solutionSteps: 'Quy đồng với mẫu chung $6$: $3(x - 1) + 2(x - 2) = x + 5 \\Leftrightarrow 3x - 3 + 2x - 4 = x + 5 \\Leftrightarrow 4x = 12 \\Leftrightarrow x = 3$.',
    hint: 'Nhân cả hai vế với mẫu chung $6$ để khử mẫu.'
  },

  // Topic ch7_t2: Hàm số bậc nhất, đồ thị, hệ số góc
  {
    id: 'ch7_t2_q1',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 1,
    type: 'input',
    prompt: 'Cho hàm số $y = 2x - 3$. Tính giá trị của $y$ khi $x = 4$.',
    correctAnswer: '5',
    acceptedAnswers: ['5'],
    defaultErrorTag: 'Thay sai giá trị biến x vào công thức hàm số',
    solutionSteps: 'Thay $x = 4$ vào công thức: $y = 2\\cdot 4 - 3 = 8 - 3 = 5$.',
    hint: 'Thay $x = 4$ vào $2x - 3$.'
  },
  {
    id: 'ch7_t2_q2',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 1,
    type: 'mcq',
    prompt: 'Hệ số góc của đường thẳng $y = -3x + 7$ là:',
    options: ['$-3$', '$7$', '$3$', '$-3x$'],
    correctAnswer: '$-3$',
    errorTags: {
      '$7$': 'Nhầm hệ số góc $a$ với tung độ gốc $b$',
      '$3$': 'Quên dấu âm của hệ số $a$',
      '$-3x$': 'Viết thừa biến $x$ vào hệ số góc'
    },
    optionFeedback: {
      '$7$': '$7$ là tung độ gốc $b$, còn hệ số góc của $y = ax + b$ là $a = -3$.',
      '$3$': 'Hệ số của $x$ mang dấu âm: $a = -3$.',
      '$-3x$': 'Hệ số góc chỉ là con số $a = -3$, không kèm $x$.'
    },
    solutionSteps: 'Đường thẳng $y = ax + b$ có hệ số góc là $a$. Với $y = -3x + 7$ thì $a = -3$.',
    hint: 'So sánh với dạng chuẩn $y = ax + b$: hệ số góc chính là $a$.'
  },
  {
    id: 'ch7_t2_q3',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 2,
    type: 'mcq',
    prompt: 'Hai đường thẳng $y = 2x + 3$ và $y = 2x - 5$ có vị trí tương đối nào?',
    options: ['Song song với nhau', 'Cắt nhau', 'Trùng nhau', 'Vuông góc với nhau'],
    correctAnswer: 'Song song với nhau',
    errorTags: {
      'Cắt nhau': 'Nhầm điều kiện cắt nhau ($a \\neq a\'$)',
      'Trùng nhau': 'Quên kiểm tra $b \\neq b\'$',
      'Vuông góc với nhau': 'Nhầm tích hệ số góc bằng $-1$'
    },
    optionFeedback: {
      'Cắt nhau': 'Hai đường thẳng chỉ cắt nhau khi hệ số góc khác nhau ($a \\neq a\'$), ở đây $a = a\' = 2$.',
      'Trùng nhau': 'Trùng nhau cần $a = a\'$ VÀ $b = b\'$. Ở đây $3 \\neq -5$.',
      'Vuông góc với nhau': 'Hai đường thẳng có cùng hệ số góc thì song song (hoặc trùng).'
    },
    solutionSteps: 'Vì $a = a\' = 2$ và $b = 3 \\neq -5 = b\'$ nên hai đường thẳng song song với nhau.',
    hint: 'So sánh $a$ với $a\'$ và $b$ với $b\'$.'
  },
  {
    id: 'ch7_t2_q4',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 2,
    type: 'mcq',
    prompt: 'Đồ thị hàm số $y = 2x - 6$ cắt trục hoành $Ox$ tại điểm có tọa độ:',
    options: ['$(3; 0)$', '$(0; -6)$', '$(-3; 0)$', '$(0; 3)$'],
    correctAnswer: '$(3; 0)$',
    errorTags: {
      '$(0; -6)$': 'Nhầm giao điểm với trục tung $Oy$',
      '$(-3; 0)$': 'Sai dấu khi giải $2x - 6 = 0$',
      '$(0; 3)$': 'Viết ngược thứ tự tọa độ $(x; y)$'
    },
    optionFeedback: {
      '$(0; -6)$': '$(0; -6)$ là giao điểm với trục tung $Oy$ (khi $x = 0$).',
      '$(-3; 0)$': '$2x - 6 = 0 \\Leftrightarrow x = 3$, không phải $-3$.',
      '$(0; 3)$': 'Điểm trên trục $Ox$ có tung độ $y = 0$, viết hoành độ trước: $(3; 0)$.'
    },
    solutionSteps: 'Giao điểm với trục $Ox$ có $y = 0 \\Rightarrow 2x - 6 = 0 \\Rightarrow x = 3$. Vậy điểm đó là $(3; 0)$.',
    hint: 'Điểm nằm trên trục $Ox$ thì có tung độ $y = 0$.'
  },
  {
    id: 'ch7_t2_q5',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 3,
    type: 'input',
    prompt: 'Tìm giá trị của $m$ để đồ thị hàm số $y = (m - 1)x + 3$ song song với đường thẳng $y = 4x - 2$ (nhập giá trị $m$).',
    correctAnswer: '5',
    acceptedAnswers: ['5'],
    defaultErrorTag: 'Nhầm điều kiện song song $a = a\'$',
    errorTags: {
      '3': 'Giải nhầm $m - 1 = 4$ thành $4 - 1 = 3$'
    },
    solutionSteps: 'Hai đường thẳng song song khi $m - 1 = 4$ và $3 \\neq -2$ (luôn đúng). Suy ra $m = 5$.',
    hint: 'Cho hệ số góc hai đường thẳng bằng nhau: $m - 1 = 4$.'
  },
  {
    id: 'ch7_t2_q6',
    topicId: 'ch7_t2',
    chapterId: 'ch7',
    level: 4,
    type: 'input',
    prompt: 'Đường thẳng $y = 2x + 4$ cắt hai trục $Ox, Oy$ lần lượt tại $A$ và $B$. Diện tích tam giác $OAB$ (đơn vị diện tích) bằng bao nhiêu?',
    correctAnswer: '4',
    acceptedAnswers: ['4'],
    defaultErrorTag: 'Quên lấy trị tuyệt đối hoành độ âm hoặc quên chia 2 khi tính diện tích tam giác',
    errorTags: {
      '-4': 'Quên độ dài đoạn thẳng $OA = |-2| = 2$ luôn dương',
      '8': 'Quên chia 2 trong công thức $S = \\frac{1}{2} OA \\cdot OB$'
    },
    solutionSteps: 'Giao $Ox$: $A(-2; 0) \\Rightarrow OA = 2$. Giao $Oy$: $B(0; 4) \\Rightarrow OB = 4$. Tam giác $OAB$ vuông tại $O$ nên $S = \\frac{1}{2} OA \\cdot OB = \\frac{1}{2} \\cdot 2 \\cdot 4 = 4$.',
    hint: 'Tìm tọa độ $A, B$ rồi tính độ dài dương $OA = |x_A|$, $OB = |y_B|$.'
  },

  // ================= CHƯƠNG VIII: XÁC SUẤT CỦA BIẾN CỐ =================
  {
    id: 'ch8_t1_q1',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 1,
    type: 'mcq',
    prompt: 'Gieo một con xúc xắc cân đối đồng chất 6 mặt một lần. Xác suất của biến cố "Mặt xuất hiện có số chấm là số chẵn" là:',
    options: ['$\\frac{1}{2}$', '$\\frac{1}{6}$', '$\\frac{1}{3}$', '$\\frac{2}{3}$'],
    correctAnswer: '$\\frac{1}{2}$',
    errorTags: {
      '$\\frac{1}{6}$': 'Nhầm số kết quả thuận lợi chỉ có 1',
      '$\\frac{1}{3}$': 'Đếm thiếu một số chẵn trong {2, 4, 6}',
      '$\\frac{2}{3}$': 'Đếm nhầm số kết quả thuận lợi'
    },
    optionFeedback: {
      '$\\frac{1}{6}$': 'Có 3 mặt chẵn là $\{2, 4, 6\}$ chứ không phải 1 mặt.',
      '$\\frac{1}{3}$': 'Từ 1 đến 6 có tới **3** số chẵn: $2, 4, 6$.',
      '$\\frac{2}{3}$': 'Tỉ số là $3/6 = 1/2$.'
    },
    solutionSteps: 'Có $6$ kết quả có thể $\\{1,2,3,4,5,6\\}$. Kết quả thuận lợi cho biến cố số chẵn là $\\{2,4,6\\}$ (3 kết quả). Vậy $P = \\frac{3}{6} = \\frac{1}{2}$.',
    hint: 'Liệt kê các số chẵn từ $1$ đến $6$ rồi chia cho $6$.'
  },
  {
    id: 'ch8_t1_q2',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 1,
    type: 'mcq',
    prompt: 'Một hộp có $5$ quả bóng xanh và $3$ quả bóng đỏ giống hệt nhau. Lấy ngẫu nhiên $1$ quả bóng. Xác suất lấy được quả bóng đỏ là:',
    options: ['$\\frac{3}{8}$', '$\\frac{3}{5}$', '$\\frac{5}{8}$', '$\\frac{1}{3}$'],
    correctAnswer: '$\\frac{3}{8}$',
    errorTags: {
      '$\\frac{3}{5}$': 'Chia cho số bóng xanh thay vì tổng số bóng',
      '$\\frac{5}{8}$': 'Tính nhầm xác suất bóng xanh thay vì bóng đỏ',
      '$\\frac{1}{3}$': 'Chỉ lấy $1$ chia số bóng đỏ'
    },
    optionFeedback: {
      '$\\frac{3}{5}$': 'Mẫu số phải là **tổng** số quả bóng ($5 + 3 = 8$), không phải số bóng xanh.',
      '$\\frac{5}{8}$': '$5/8$ là xác suất lấy được bóng xanh; đề hỏi bóng đỏ.',
      '$\\frac{1}{3}$': 'Cần chia số bóng đỏ ($3$) cho tổng số bóng ($8$).'
    },
    solutionSteps: 'Tổng số bóng là $5 + 3 = 8$. Có $3$ bóng đỏ nên $P = \\frac{3}{8}$.',
    hint: 'Xác suất = Số bóng đỏ / Tổng số bóng.'
  },
  {
    id: 'ch8_t1_q3',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 2,
    type: 'input',
    prompt: 'Tung một đồng xu cân đối $50$ lần, thấy xuất hiện mặt Ngửa $28$ lần. Xác suất thực nghiệm của biến cố "Xuất hiện mặt Ngửa" là bao nhiêu? (nhập số thập phân)',
    correctAnswer: '0.56',
    acceptedAnswers: ['0.56', '0,56', '14/25', '28/50'],
    defaultErrorTag: 'Tính sai tỉ số xác suất thực nghiệm',
    errorTags: {
      '0.44': 'Tính nhầm xác suất mặt Sấp (22/50)'
    },
    solutionSteps: 'Xác suất thực nghiệm $= \\frac{28}{50} = 0{,}56$.',
    hint: 'Xác suất thực nghiệm bằng số lần biến cố xảy ra chia cho tổng số lần thử.'
  },
  {
    id: 'ch8_t1_q4',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 2,
    type: 'mcq',
    prompt: 'Viết ngẫu nhiên một số tự nhiên có hai chữ số nhỏ hơn $20$ (từ $10$ đến $19$). Xác suất để số viết ra là **số nguyên tố** là:',
    options: ['$\\frac{2}{5}$', '$\\frac{3}{10}$', '$\\frac{1}{2}$', '$\\frac{1}{5}$'],
    correctAnswer: '$\\frac{2}{5}$',
    errorTags: {
      '$\\frac{3}{10}$': 'Đếm thiếu một số nguyên tố trong khoảng 10..19',
      '$\\frac{1}{2}$': 'Đếm nhầm cả hợp số lẻ (15) là số nguyên tố',
      '$\\frac{1}{5}$': 'Đếm thiếu số nguyên tố'
    },
    optionFeedback: {
      '$\\frac{3}{10}$': 'Các số nguyên tố từ $10$ đến $19$ gồm: $11, 13, 17, 19$ (có $4$ số).',
      '$\\frac{1}{2}$': 'Số $15 = 3 \\cdot 5$ là hợp số, không phải số nguyên tố.',
      '$\\frac{1}{5}$': 'Kiểm tra lại danh sách $11, 13, 17, 19$.'
    },
    solutionSteps: 'Có $10$ số từ $10$ đến $19$. Các số nguyên tố là $11, 13, 17, 19$ ($4$ số). Vậy $P = \\frac{4}{10} = \\frac{2}{5}$.',
    hint: 'Liệt kê các số từ $10$ đến $19$ và chọn ra các số chỉ chia hết cho $1$ và chính nó.'
  },
  {
    id: 'ch8_t1_q5',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 3,
    type: 'input',
    prompt: 'Chọn ngẫu nhiên một tháng trong năm ($12$ tháng). Xác suất để tháng được chọn có đúng $31$ ngày là $\\frac{a}{12}$. Nhập giá trị $a$:',
    correctAnswer: '7',
    acceptedAnswers: ['7'],
    defaultErrorTag: 'Đếm nhầm số tháng có 31 ngày trong năm',
    errorTags: {
      '6': 'Đếm thiếu tháng 7 và tháng 8 cùng có 31 ngày'
    },
    solutionSteps: 'Các tháng có $31$ ngày gồm: tháng $1, 3, 5, 7, 8, 10, 12$ — tất cả có $7$ tháng. Vậy xác suất là $\\frac{7}{12}$, suy ra $a = 7$.',
    hint: 'Nhớ quy tắc nắm tay: tháng $7$ và tháng $8$ liền kề nhau đều có $31$ ngày!'
  },
  {
    id: 'ch8_t1_q6',
    topicId: 'ch8_t1',
    chapterId: 'ch8',
    level: 4,
    type: 'input',
    prompt: 'Một túi có $4$ viên bi trắng và một số viên bi đen. Biết xác suất lấy ngẫu nhiên $1$ viên bi được bi trắng là $0{,}25$. Hỏi trong túi có bao nhiêu viên bi **đen**?',
    correctAnswer: '12',
    acceptedAnswers: ['12'],
    defaultErrorTag: 'Nhầm tổng số bi với số bi đen',
    errorTags: {
      '16': 'Đây là tổng số bi trong túi, đề bài hỏi số bi đen!'
    },
    solutionSteps: 'Gọi tổng số bi là $N$. Ta có $\\frac{4}{N} = 0{,}25 = \\frac{1}{4} \\Rightarrow N = 16$. Số bi đen là $16 - 4 = 12$ viên.',
    hint: 'Tìm tổng số bi trước từ $\\frac{4}{N} = 0{,}25$, sau đó trừ đi $4$ viên bi trắng.'
  },

  // ================= CHƯƠNG IX: TAM GIÁC ĐỒNG DẠNG & PYTHAGORE =================
  {
    id: 'ch9_t1_q1',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 1,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ vuông tại $A$ có $AB = 6\\text{ cm}, AC = 8\\text{ cm}$. Độ dài cạnh huyền $BC$ bằng bao nhiêu cm?',
    correctAnswer: '10',
    acceptedAnswers: ['10', '10cm'],
    defaultErrorTag: 'Áp dụng sai định lí Pythagore (quên lấy căn hoặc trừ nhầm)',
    errorTags: {
      '14': 'Cộng trực tiếp $6 + 8$ thay vì $6^2 + 8^2$',
      '100': 'Quên lấy căn bậc hai của $BC^2 = 100$'
    },
    solutionSteps: 'Theo định lí Pythagore: $BC^2 = AB^2 + AC^2 = 6^2 + 8^2 = 36 + 64 = 100 \\Rightarrow BC = 10\\text{ cm}$.',
    hint: 'Áp dụng $BC^2 = AB^2 + AC^2$.'
  },
  {
    id: 'ch9_t1_q2',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 1,
    type: 'mcq',
    prompt: 'Nếu $\\triangle ABC \\sim \\triangle DEF$ theo tỉ số đồng dạng $k = \\frac{2}{3}$ thì tỉ số chu vi $\\frac{C_{\\triangle ABC}}{C_{\\triangle DEF}}$ bằng:',
    options: ['$\\frac{2}{3}$', '$\\frac{4}{9}$', '$\\frac{3}{2}$', '$\\frac{8}{27}$'],
    correctAnswer: '$\\frac{2}{3}$',
    errorTags: {
      '$\\frac{4}{9}$': 'Nhầm tỉ số chu vi ($k$) với tỉ số diện tích ($k^2$)',
      '$\\frac{3}{2}$': 'Viết ngược tỉ số đồng dạng',
      '$\\frac{8}{27}$': 'Lập phương tỉ số đồng dạng'
    },
    optionFeedback: {
      '$\\frac{4}{9}$': '$k^2 = \\frac{4}{9}$ là tỉ số **diện tích**, còn tỉ số **chu vi** bằng đúng tỉ số đồng dạng $k$.',
      '$\\frac{3}{2}$': '$\triangle ABC$ đứng trước nên tử là $2$, mẫu là $3$.',
      '$\\frac{8}{27}$': 'Tỉ số chu vi bằng $k = 2/3$.'
    },
    solutionSteps: 'Tỉ số chu vi của hai tam giác đồng dạng bằng tỉ số đồng dạng $k = \\frac{2}{3}$.',
    hint: 'Phân biệt: tỉ số chu vi = $k$, tỉ số diện tích = $k^2$.'
  },
  {
    id: 'ch9_t1_q3',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 2,
    type: 'mcq',
    prompt: 'Bộ ba độ dài nào sau đây là ba cạnh của một **tam giác vuông**?',
    options: ['$5\\text{ cm}; 12\\text{ cm}; 13\\text{ cm}$', '$4\\text{ cm}; 5\\text{ cm}; 6\\text{ cm}$', '$6\\text{ cm}; 7\\text{ cm}; 10\\text{ cm}$', '$2\\text{ cm}; 3\\text{ cm}; 4\\text{ cm}$'],
    correctAnswer: '$5\\text{ cm}; 12\\text{ cm}; 13\\text{ cm}$',
    errorTags: {
      '$4\\text{ cm}; 5\\text{ cm}; 6\\text{ cm}$': 'Nhầm ba số tự nhiên liên tiếp ngoài bộ 3-4-5',
      '$6\\text{ cm}; 7\\text{ cm}; 10\\text{ cm}$': 'Kiểm tra sai bình phương cạnh',
      '$2\\text{ cm}; 3\\text{ cm}; 4\\text{ cm}$': 'Không thỏa mãn $a^2 + b^2 = c^2$'
    },
    optionFeedback: {
      '$4\\text{ cm}; 5\\text{ cm}; 6\\text{ cm}$': '$4^2 + 5^2 = 41 \\neq 6^2 = 36$.',
      '$6\\text{ cm}; 7\\text{ cm}; 10\\text{ cm}$': '$6^2 + 7^2 = 85 \\neq 10^2 = 100$.',
      '$2\\text{ cm}; 3\\text{ cm}; 4\\text{ cm}$': '$2^2 + 3^2 = 13 \\neq 16$.'
    },
    solutionSteps: 'Theo định lí Pythagore đảo: $5^2 + 12^2 = 25 + 144 = 169 = 13^2$, nên đây là tam giác vuông.',
    hint: 'Kiểm tra bộ nào có bình phương cạnh lớn nhất bằng tổng bình phương hai cạnh còn lại.'
  },
  {
    id: 'ch9_t1_q4',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 2,
    type: 'input',
    prompt: 'Cho $\\triangle ABC \\sim \\triangle MNP$ với $AB = 4\\text{ cm}, BC = 6\\text{ cm}, MN = 10\\text{ cm}$. Độ dài cạnh $NP$ bằng bao nhiêu cm?',
    correctAnswer: '15',
    acceptedAnswers: ['15', '15cm'],
    defaultErrorTag: 'Lập sai cặp cạnh tương ứng của hai tam giác đồng dạng',
    solutionSteps: 'Vì $\\triangle ABC \\sim \\triangle MNP$ nên $\\frac{AB}{MN} = \\frac{BC}{NP} \\Rightarrow \\frac{4}{10} = \\frac{6}{NP} \\Rightarrow NP = \\frac{6\\cdot 10}{4} = 15\\text{ cm}$.',
    hint: 'Chú ý thứ tự đỉnh tương ứng: $AB$ ứng với $MN$, $BC$ ứng với $NP$.'
  },
  {
    id: 'ch9_t1_q5',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 3,
    type: 'input',
    prompt: 'Một cột cờ cao $h$ mét có bóng dài $6\\text{ m}$ trên mặt đất. Cùng lúc đó, một cọc gỗ cao $1{,}5\\text{ m}$ cắm vuông góc mặt đất có bóng dài $1\\text{ m}$. Chiều cao cột cờ là bao nhiêu mét?',
    correctAnswer: '9',
    acceptedAnswers: ['9', '9m'],
    defaultErrorTag: 'Lập ngược tỉ lệ hai tam giác đồng dạng',
    errorTags: {
      '4': 'Lập ngược tỉ số $h / 1{,}5 = 1 / 6$'
    },
    solutionSteps: 'Hai tam giác vuông tạo bởi vật và bóng đồng dạng (g.g) nên $\\frac{h}{1{,}5} = \\frac{6}{1} \\Rightarrow h = 6 \\cdot 1{,}5 = 9\\text{ m}$.',
    hint: 'Tỉ số chiều cao vật bằng tỉ số độ dài bóng.'
  },
  {
    id: 'ch9_t1_q6',
    topicId: 'ch9_t1',
    chapterId: 'ch9',
    level: 4,
    type: 'input',
    prompt: 'Cho $\\triangle ABC$ vuông tại $A$, đường cao $AH$. Biết $AB = 9\\text{ cm}, AC = 12\\text{ cm}$. Tính độ dài đường cao $AH$ (nhập số thập phân).',
    correctAnswer: '7.2',
    acceptedAnswers: ['7.2', '7,2', '36/5'],
    defaultErrorTag: 'Quên tính cạnh huyền BC hoặc dùng sai công thức diện tích',
    solutionSteps: 'Theo Pythagore: $BC = \\sqrt{9^2 + 12^2} = 15\\text{ cm}$. Vì $S_{\\triangle ABC} = \\frac{1}{2}AB\\cdot AC = \\frac{1}{2}AH\\cdot BC$ nên $AH = \\frac{9\\cdot 12}{15} = 7{,}2\\text{ cm}$.',
    hint: 'Tính $BC$ bằng Pythagore, rồi dùng công thức diện tích $AB \\cdot AC = AH \\cdot BC$.'
  },

  // ================= CHƯƠNG X: MỘT SỐ HÌNH KHỐI TRONG THỰC TIỄN =================
  {
    id: 'ch10_t1_q1',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 1,
    type: 'mcq',
    prompt: 'Mặt đáy của **hình chóp tứ giác đều** là hình gì?',
    options: ['Hình vuông', 'Hình chữ nhật bất kì', 'Hình thoi bất kì', 'Tam giác đều'],
    correctAnswer: 'Hình vuông',
    errorTags: {
      'Hình chữ nhật bất kì': 'Nhầm tứ giác đều với hình chữ nhật',
      'Hình thoi bất kì': 'Hình thoi không có 4 góc bằng nhau',
      'Tam giác đều': 'Nhầm với hình chóp tam giác đều'
    },
    optionFeedback: {
      'Hình chữ nhật bất kì': 'Đáy phải là đa giác đều có 4 cạnh bằng nhau và 4 góc bằng nhau, tức là **hình vuông**.',
      'Hình thoi bất kì': 'Hình thoi chưa có các góc bằng nhau (trừ khi là hình vuông).',
      'Tam giác đều': 'Tam giác đều là đáy của hình chóp tam giác đều.'
    },
    solutionSteps: 'Hình chóp tứ giác đều có đáy là hình vuông và 4 mặt bên là các tam giác cân bằng nhau.',
    hint: 'Tứ giác đều (4 cạnh bằng nhau, 4 góc bằng nhau) chính là hình gì?'
  },
  {
    id: 'ch10_t1_q2',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 1,
    type: 'mcq',
    prompt: 'Công thức tính thể tích của hình chóp đều có diện tích đáy $S$ và chiều cao $h$ là:',
    options: ['$V = \\frac{1}{3} S \\cdot h$', '$V = S \\cdot h$', '$V = \\frac{1}{2} S \\cdot h$', '$V = \\frac{1}{3} p \\cdot d$'],
    correctAnswer: '$V = \\frac{1}{3} S \\cdot h$',
    errorTags: {
      '$V = S \\cdot h$': 'Nhầm với thể tích hình lăng trụ đứng (quên hệ số 1/3)',
      '$V = \\frac{1}{2} S \\cdot h$': 'Nhầm hệ số $1/3$ thành $1/2$',
      '$V = \\frac{1}{3} p \\cdot d$': 'Nhầm lẫn giữa công thức thể tích và diện tích xung quanh'
    },
    optionFeedback: {
      '$V = S \\cdot h$': 'Đó là thể tích hình lăng trụ đứng. Thể tích hình chóp có thêm hệ số $\\frac{1}{3}$.',
      '$V = \\frac{1}{2} S \\cdot h$': 'Hệ số đúng của thể tích hình chóp là $\\frac{1}{3}$.',
      '$V = \\frac{1}{3} p \\cdot d$': '$p \\cdot d$ là công thức tính diện tích xung quanh.'
    },
    solutionSteps: 'Thể tích hình chóp tam giác đều và hình chóp tứ giác đều là $V = \\frac{1}{3} S_{\\text{đáy}} \\cdot h$.',
    hint: 'Nhớ hệ số $\\frac{1}{3}$ đặc trưng cho thể tích hình chóp.'
  },
  {
    id: 'ch10_t1_q3',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 2,
    type: 'input',
    prompt: 'Một hình chóp tứ giác đều có cạnh đáy bằng $6\\text{ cm}$ và chiều cao bằng $10\\text{ cm}$. Thể tích hình chóp đó bằng bao nhiêu $\\text{cm}^3$?',
    correctAnswer: '120',
    acceptedAnswers: ['120'],
    defaultErrorTag: 'Quên nhân hệ số 1/3 hoặc tính sai diện tích đáy hình vuông',
    errorTags: {
      '360': 'Quên nhân hệ số 1/3 trong công thức thể tích',
      '20': 'Quên bình phương cạnh đáy khi tính $S = a^2$'
    },
    solutionSteps: 'Diện tích đáy hình vuông: $S = 6^2 = 36\\text{ cm}^2$. Thể tích: $V = \\frac{1}{3} \\cdot 36 \\cdot 10 = 120\\text{ cm}^3$.',
    hint: 'Tính $S_{\\text{đáy}} = 6^2$ rồi nhân với $\\frac{1}{3} h$.'
  },
  {
    id: 'ch10_t1_q4',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 2,
    type: 'input',
    prompt: 'Một hình chóp tam giác đều có cạnh đáy bằng $8\\text{ cm}$ và trung đoạn bằng $5\\text{ cm}$. Diện tích xung quanh của hình chóp bằng bao nhiêu $\\text{cm}^2$?',
    correctAnswer: '60',
    acceptedAnswers: ['60'],
    defaultErrorTag: 'Nhầm chu vi với nửa chu vi đáy trong công thức S_xq = p.d',
    errorTags: {
      '120': 'Dùng chu vi đáy $C = 24$ thay vì nửa chu vi $p = 12$'
    },
    solutionSteps: 'Nửa chu vi đáy tam giác đều: $p = \\frac{3 \\cdot 8}{2} = 12\\text{ cm}$. Diện tích xung quanh: $S_{xq} = p \\cdot d = 12 \\cdot 5 = 60\\text{ cm}^2$.',
    hint: '$S_{xq} = p \\cdot d$ với $p$ là **nửa** chu vi đáy.'
  },
  {
    id: 'ch10_t1_q5',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 3,
    type: 'input',
    prompt: 'Một hình chóp tứ giác đều có diện tích xung quanh bằng $80\\text{ cm}^2$ và trung đoạn bằng $5\\text{ cm}$. Độ dài cạnh đáy của hình chóp bằng bao nhiêu cm?',
    correctAnswer: '8',
    acceptedAnswers: ['8', '8cm'],
    defaultErrorTag: 'Quên chuyển đổi từ nửa chu vi sang cạnh đáy hình vuông',
    errorTags: {
      '4': 'Nhầm nửa chu vi $p = 16$ với $4a$ thay vì $2a$'
    },
    solutionSteps: 'Nửa chu vi đáy: $p = \\frac{S_{xq}}{d} = \\frac{80}{5} = 16\\text{ cm}$. Chu vi đáy $4a = 2p = 32\\text{ cm} \\Rightarrow a = 8\\text{ cm}$.',
    hint: 'Tìm nửa chu vi $p = S_{xq} / d$, rồi nhớ hình vuông có nửa chu vi $p = 2a$.'
  },
  {
    id: 'ch10_t1_q6',
    topicId: 'ch10_t1',
    chapterId: 'ch10',
    level: 4,
    type: 'input',
    prompt: 'Một khối chóp tứ giác đều có cạnh đáy $a = 6\\text{ cm}$ và trung đoạn $d = 5\\text{ cm}$. Tính thể tích của khối chóp đó ($\\text{cm}^3$).',
    correctAnswer: '48',
    acceptedAnswers: ['48'],
    defaultErrorTag: 'Nhầm trung đoạn $d$ là chiều cao $h$ của hình chóp',
    errorTags: {
      '60': 'Lấy nhầm trung đoạn $d = 5$ làm chiều cao $h$ thay vì tính $h = 4$'
    },
    solutionSteps: 'Gọi $O$ là tâm đáy và $M$ là trung điểm cạnh đáy, ta có $OM = \\frac{a}{2} = 3\\text{ cm}$. Chiều cao $h = SO = \\sqrt{d^2 - OM^2} = \\sqrt{5^2 - 3^2} = 4\\text{ cm}$. Thể tích: $V = \\frac{1}{3} \\cdot 6^2 \\cdot 4 = 48\\text{ cm}^3$.',
    hint: 'Trung đoạn $d = 5$ không phải chiều cao $h$! Dùng Pythagore với nửa cạnh đáy $3\\text{ cm}$ để tìm $h$.'
  }
];

module.exports = { TAP2_QUESTIONS };
