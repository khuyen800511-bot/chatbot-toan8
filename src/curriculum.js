/**
 * Toán 8 - Kết nối tri thức với cuộc sống (Tập 1 & Tập 2)
 * Cấu trúc 10 chương, 39 bài học và các dạng toán trọng tâm.
 */

const CURRICULUM = [
  // ================= TẬP 1 =================
  {
    id: 'ch1',
    volume: 1,
    code: 'Chương I',
    title: 'Đa thức',
    lessons: [
      'Bài 1. Đơn thức',
      'Bài 2. Đa thức',
      'Bài 3. Phép cộng và phép trừ đa thức',
      'Bài 4. Phép nhân đa thức',
      'Bài 5. Phép chia đa thức cho đơn thức'
    ],
    topics: [
      {
        id: 'ch1_t1',
        name: 'Đơn thức, đa thức và phép cộng trừ đa thức',
        description: 'Nhận biết đơn thức đồng dạng, thu gọn, tìm bậc và cộng trừ đa thức nhiều biến.',
        keyFormulas: [
          'Bậc của đơn thức (khác $0$) = tổng số mũ của tất cả các biến',
          'Cộng/trừ đơn thức đồng dạng: giữ nguyên phần biến, cộng/trừ các hệ số',
          'Bỏ dấu ngoặc có dấu $-$ phía trước phải đổi dấu tất cả các hạng tử bên trong'
        ]
      },
      {
        id: 'ch1_t2',
        name: 'Phép nhân và phép chia đa thức cho đơn thức',
        description: 'Nhân đơn thức với đa thức, nhân đa thức với đa thức và chia đa thức cho đơn thức.',
        keyFormulas: [
          '$A(B + C) = AB + AC$',
          '$(A + B)(C + D) = AC + AD + BC + BD$',
          '$(A + B) : C = A : C + B : C$ (với $C \\neq 0$)'
        ]
      }
    ]
  },
  {
    id: 'ch2',
    volume: 1,
    code: 'Chương II',
    title: 'Hằng đẳng thức đáng nhớ và ứng dụng',
    lessons: [
      'Bài 6. Hiệu hai bình phương. Bình phương của một tổng hay một hiệu',
      'Bài 7. Lập phương của một tổng hay một hiệu',
      'Bài 8. Tổng và hiệu hai lập phương',
      'Bài 9. Phân tích đa thức thành nhân tử'
    ],
    topics: [
      {
        id: 'ch2_t1',
        name: '7 Hằng đẳng thức đáng nhớ',
        description: 'Khai triển, rút gọn biểu thức, tính nhanh và tìm $x$ bằng hằng đẳng thức.',
        keyFormulas: [
          '$a^2 - b^2 = (a - b)(a + b)$',
          '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$',
          '$(a \\pm b)^3 = a^3 \\pm 3a^2b + 3ab^2 \\pm b^3$',
          '$a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)$'
        ]
      },
      {
        id: 'ch2_t2',
        name: 'Phân tích đa thức thành nhân tử',
        description: 'Đặt nhân tử chung, dùng hằng đẳng thức, nhóm hạng tử và phối hợp nhiều phương pháp.',
        keyFormulas: [
          'Đặt nhân tử chung: $AB + AC = A(B + C)$',
          'Dùng hằng đẳng thức đưa về dạng tích',
          'Nhóm hạng tử thích hợp để xuất hiện nhân tử chung hoặc hằng đẳng thức'
        ]
      }
    ]
  },
  {
    id: 'ch3',
    volume: 1,
    code: 'Chương III',
    title: 'Tứ giác',
    lessons: [
      'Bài 10. Tứ giác',
      'Bài 11. Hình thang cân',
      'Bài 12. Hình bình hành',
      'Bài 13. Hình chữ nhật',
      'Bài 14. Hình thoi và hình vuông'
    ],
    topics: [
      {
        id: 'ch3_t1',
        name: 'Tổng các góc tứ giác, hình thang cân và hình bình hành',
        description: 'Tính góc tứ giác, nhận biết và chứng minh hình thang cân, hình bình hành.',
        keyFormulas: [
          'Tổng 4 góc của một tứ giác bằng $360^\\circ$',
          'Hình thang cân: hai góc kề một đáy bằng nhau, hai đường chéo bằng nhau',
          'Hình bình hành: các cạnh đối song song và bằng nhau; hai đường chéo cắt nhau tại trung điểm mỗi đường'
        ]
      },
      {
        id: 'ch3_t2',
        name: 'Hình chữ nhật, hình thoi và hình vuông',
        description: 'Tính chất, dấu hiệu nhận biết hình chữ nhật, hình thoi, hình vuông và trung tuyến ứng với cạnh huyền.',
        keyFormulas: [
          'Hình chữ nhật: có 4 góc vuông, hai đường chéo bằng nhau và cắt nhau tại trung điểm',
          'Trong tam giác vuông, đường trung tuyến ứng với cạnh huyền bằng nửa cạnh huyền',
          'Hình thoi: 4 cạnh bằng nhau, hai đường chéo vuông góc và là phân giác các góc'
        ]
      }
    ]
  },
  {
    id: 'ch4',
    volume: 1,
    code: 'Chương IV',
    title: 'Định lí Thalès',
    lessons: [
      'Bài 15. Định lí Thalès trong tam giác',
      'Bài 16. Đường trung bình của tam giác',
      'Bài 17. Tính chất đường phân giác của tam giác'
    ],
    topics: [
      {
        id: 'ch4_t1',
        name: 'Định lí Thalès, đường trung bình và đường phân giác',
        description: 'Tính độ dài đoạn thẳng, chứng minh song song bằng Thalès, đường trung bình và tính chất phân giác.',
        keyFormulas: [
          'Thalès: $DE \\parallel BC \\Rightarrow \\frac{AD}{AB} = \\frac{AE}{AC} = \\frac{DE}{BC}$',
          'Đường trung bình của tam giác: song song với cạnh thứ ba và bằng nửa cạnh ấy',
          'Phân giác $AD$ của $\\triangle ABC$: $\\frac{DB}{DC} = \\frac{AB}{AC}$'
        ]
      }
    ]
  },
  {
    id: 'ch5',
    volume: 1,
    code: 'Chương V',
    title: 'Dữ liệu và biểu đồ',
    lessons: [
      'Bài 18. Thu thập và phân loại dữ liệu',
      'Bài 19. Biểu diễn dữ liệu bằng bảng, biểu đồ',
      'Bài 20. Phân tích số liệu thống kê dựa vào biểu đồ'
    ],
    topics: [
      {
        id: 'ch5_t1',
        name: 'Phân loại dữ liệu, lựa chọn và đọc hiểu biểu đồ',
        description: 'Phân biệt dữ liệu định tính/định lượng, chọn biểu đồ phù hợp và tính tỉ lệ phần trăm từ biểu đồ.',
        keyFormulas: [
          'Số liệu (định lượng) vs Dữ liệu không phải là số (định tính)',
          'Biểu đồ đoạn thẳng: diễn biến theo thời gian; Hình quạt tròn: tỉ lệ phần trăm',
          'Tỉ lệ phần trăm $= \\frac{\\text{Giá trị thành phần}}{\\text{Tổng số}} \\times 100\\%$'
        ]
      }
    ]
  },

  // ================= TẬP 2 =================
  {
    id: 'ch6',
    volume: 2,
    code: 'Chương VI',
    title: 'Phân thức đại số',
    lessons: [
      'Bài 21. Phân thức đại số',
      'Bài 22. Tính chất cơ bản của phân thức đại số',
      'Bài 23. Phép cộng và phép trừ phân thức đại số',
      'Bài 24. Phép nhân và phép chia phân thức đại số'
    ],
    topics: [
      {
        id: 'ch6_t1',
        name: 'Điều kiện xác định, rút gọn và tính chất phân thức',
        description: 'Tìm ĐKXĐ, rút gọn phân thức, quy đồng mẫu thức nhiều phân thức.',
        keyFormulas: [
          'Phân thức $\\frac{A}{B}$ xác định khi $B \\neq 0$',
          '$\\frac{A}{B} = \\frac{A \\cdot M}{B \\cdot M}$ ($M \\neq 0$)',
          '$\\frac{A}{B} = \\frac{A : N}{B : N}$ ($N$ là nhân tử chung khác $0$)'
        ]
      },
      {
        id: 'ch6_t2',
        name: 'Các phép toán cộng, trừ, nhân, chia phân thức',
        description: 'Thực hiện phép tính, rút gọn biểu thức hữu tỉ và tính giá trị biểu thức.',
        keyFormulas: [
          '$\\frac{A}{M} \\pm \\frac{B}{M} = \\frac{A \\pm B}{M}$',
          '$\\frac{A}{B} \\cdot \\frac{C}{D} = \\frac{A \\cdot C}{B \\cdot D}$',
          '$\\frac{A}{B} : \\frac{C}{D} = \\frac{A}{B} \\cdot \\frac{D}{C}$ ($C \\neq 0$)'
        ]
      }
    ]
  },
  {
    id: 'ch7',
    volume: 2,
    code: 'Chương VII',
    title: 'Phương trình bậc nhất và hàm số bậc nhất',
    lessons: [
      'Bài 25. Phương trình bậc nhất một ẩn',
      'Bài 26. Giải bài toán bằng cách lập phương trình',
      'Bài 27. Khái niệm hàm số và đồ thị của hàm số',
      'Bài 28. Hàm số bậc nhất và đồ thị của hàm số bậc nhất',
      'Bài 29. Hệ số góc của đường thẳng'
    ],
    topics: [
      {
        id: 'ch7_t1',
        name: 'Phương trình bậc nhất một ẩn và giải toán bằng cách lập phương trình',
        description: 'Giải phương trình $ax + b = 0$ ($a \\neq 0$), phương trình đưa được về bậc nhất và toán thực tế.',
        keyFormulas: [
          '$ax + b = 0$ ($a \\neq 0$) $\\Leftrightarrow x = -\\frac{b}{a}$',
          'Chuyển vế phải đổi dấu hạng tử',
          'Các bước lập PT: Chọn ẩn & ĐK $\\rightarrow$ Biểu diễn đại lượng $\\rightarrow$ Lập PT $\\rightarrow$ Giải & đối chiếu ĐK'
        ]
      },
      {
        id: 'ch7_t2',
        name: 'Hàm số bậc nhất, đồ thị và hệ số góc',
        description: 'Xác định hàm số $y = ax + b$, giao điểm trục tọa độ, song song/cắt nhau và hệ số góc.',
        keyFormulas: [
          'Hàm số bậc nhất: $y = ax + b$ với $a \\neq 0$; hệ số góc là $a$',
          'Hai đường thẳng $y = ax + b$ và $y = a\'x + b\'$: song song khi $a = a\', b \\neq b\'$; cắt nhau khi $a \\neq a\'$',
          'Giao trục $Oy$: $(0; b)$; Giao trục $Ox$: $(-\\frac{b}{a}; 0)$'
        ]
      }
    ]
  },
  {
    id: 'ch8',
    volume: 2,
    code: 'Chương VIII',
    title: 'Mở đầu về tính xác suất của biến cố',
    lessons: [
      'Bài 30. Kết quả có thể và kết quả thuận lợi',
      'Bài 31. Cách tính xác suất của biến cố bằng tỉ số',
      'Bài 32. Mối liên hệ giữa xác suất thực nghiệm với xác suất và ứng dụng'
    ],
    topics: [
      {
        id: 'ch8_t1',
        name: 'Tính xác suất của biến cố và xác suất thực nghiệm',
        description: 'Đếm kết quả có thể, kết quả thuận lợi, tính xác suất bằng tỉ số và xác suất thực nghiệm.',
        keyFormulas: [
          '$P(A) = \\frac{n(A)}{n(\\Omega)}$ (số kết quả thuận lợi chia tổng số kết quả đồng khả năng)',
          'Xác suất thực nghiệm $= \\frac{\\text{Số lần biến cố } A \\text{ xảy ra}}{\\text{Tổng số lần thử}}$',
          '$0 \\le P(A) \\le 1$'
        ]
      }
    ]
  },
  {
    id: 'ch9',
    volume: 2,
    code: 'Chương IX',
    title: 'Tam giác đồng dạng',
    lessons: [
      'Bài 33. Hai tam giác đồng dạng',
      'Bài 34. Ba trường hợp đồng dạng của hai tam giác',
      'Bài 35. Định lí Pythagore và ứng dụng',
      'Bài 36. Các trường hợp đồng dạng của hai tam giác vuông',
      'Bài 37. Hình đồng dạng'
    ],
    topics: [
      {
        id: 'ch9_t1',
        name: 'Tam giác đồng dạng và Định lí Pythagore',
        description: 'Các trường hợp đồng dạng (c.c.c, c.g.c, g.g), tỉ số đồng dạng, Pythagore và ứng dụng đo đạc.',
        keyFormulas: [
          '$\\triangle ABC \\sim \\triangle A\'B\'C\'$ với tỉ số $k = \\frac{AB}{A\'B\'} = \\frac{BC}{B\'C\'} = \\frac{CA}{C\'A\'}$',
          'Định lí Pythagore: $a^2 + b^2 = c^2$ (với $c$ là cạnh huyền)',
          'Tỉ số chu vi bằng $k$; tỉ số diện tích bằng $k^2$'
        ]
      }
    ]
  },
  {
    id: 'ch10',
    volume: 2,
    code: 'Chương X',
    title: 'Một số hình khối trong thực tiễn',
    lessons: [
      'Bài 38. Hình chóp tam giác đều',
      'Bài 39. Hình chóp tứ giác đều'
    ],
    topics: [
      {
        id: 'ch10_t1',
        name: 'Hình chóp tam giác đều và hình chóp tứ giác đều',
        description: 'Nhận biết đỉnh, mặt bên, trung đoạn; tính diện tích xung quanh và thể tích hình chóp đều.',
        keyFormulas: [
          '$S_{xq} = p \\cdot d$ ($p$: nửa chu vi đáy, $d$: trung đoạn)',
          '$V = \\frac{1}{3} S_{\\text{đáy}} \\cdot h$ ($h$: chiều cao hình chóp)',
          'Đáy hình chóp tam giác đều là tam giác đều; đáy hình chóp tứ giác đều là hình vuông'
        ]
      }
    ]
  }
];

function getAllTopics() {
  const list = [];
  for (const ch of CURRICULUM) {
    for (const t of ch.topics) {
      list.push({
        ...t,
        chapterId: ch.id,
        chapterCode: ch.code,
        chapterTitle: ch.title,
        volume: ch.volume,
        lessons: ch.lessons
      });
    }
  }
  return list;
}

function getTopicById(topicId) {
  return getAllTopics().find((t) => t.id === topicId) || null;
}

module.exports = {
  CURRICULUM,
  getAllTopics,
  getTopicById
};
