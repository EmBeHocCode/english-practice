export type PracticeQuestion = {
  id: string
  prompt: string
  hint: string
  answers: string[]
  canonical: string
  translation: string
  explanation: string
  tip: string
  options?: string[]
}
export type GrammarTopic = {
  id: string
  title: string
  en: string
  group: 'foundation' | 'tense'
  intro: string
  formulas: { label: string; formula: string; note: string }[]
  rules: string[]
  examples: { en: string; vi: string }[]
  mistake: { wrong: string; right: string; why: string }
  tip: string
  questions: PracticeQuestion[]
  source: string
}

function question(
  id: string,
  prompt: string,
  answers: string[],
  canonical: string,
  translation: string,
  explanation: string,
  hint: string,
  options?: string[],
): PracticeQuestion {
  return {
    id,
    prompt,
    answers,
    canonical,
    translation,
    explanation,
    hint,
    tip: explanation,
    ...(options ? { options } : {}),
  }
}

export const grammarTopics: GrammarTopic[] = [
  {
    id: 'subjects',
    title: 'Đại từ & cấu trúc câu',
    en: 'Subjects & sentence basics',
    group: 'foundation',
    intro:
      'Bắt đầu bằng việc xác định ai hoặc cái gì được nói đến, rồi người đó làm gì hoặc đang như thế nào.',
    formulas: [
      {
        label: 'Một hành động',
        formula: 'S + V (+ O)',
        note: 'S: chủ ngữ · V: động từ · O: tân ngữ, người/vật chịu tác động. Không phải câu nào cũng cần O.',
      },
      {
        label: 'Giới thiệu / trạng thái',
        formula: 'S + be + danh từ / tính từ / nơi chốn',
        note: 'be sẽ đổi thành am / is / are ở hiện tại.',
      },
    ],
    rules: [
      'I = tôi; you = bạn / các bạn; he = anh ấy; she = cô ấy; it = nó / sự vật; we = chúng tôi / chúng ta; they = họ / chúng.',
      'Dùng I / he / she / we / they khi làm chủ ngữ. Sau động từ có thể cần me / him / her / us / them.',
      'Danh từ gọi tên người/vật; tính từ mô tả đặc điểm; động từ diễn tả hành động hoặc trạng thái.',
    ],
    examples: [
      {
        en: 'I check orders.',
        vi: 'Tôi kiểm tra đơn hàng. I = S, check = V, orders = O.',
      },
      { en: 'She is ready.', vi: 'Cô ấy đã sẵn sàng. Ready là tính từ.' },
    ],
    mistake: {
      wrong: 'Me work here.',
      right: 'I work here.',
      why: 'Chủ ngữ là I; me thường dùng ở vị trí tân ngữ.',
    },
    tip: 'Hỏi “Ai?” để tìm S, rồi hỏi “làm gì / như thế nào?” để tìm phần còn lại.',
    questions: [
      question(
        'sub-1',
        'Điền đúng một từ: ___ am ready. (Tôi đã sẵn sàng.)',
        ['I'],
        'I am ready.',
        'Tôi đã sẵn sàng.',
        'I là đại từ chủ ngữ chỉ tôi, đi với am.',
        'Chọn đại từ chủ ngữ nghĩa là “tôi”.',
        ['I', 'Me', 'He'],
      ),
      question(
        'sub-2',
        'Trong câu “They check orders”, từ nào là động từ?',
        ['check'],
        'They check orders.',
        'Họ kiểm tra đơn hàng.',
        'Check diễn tả hành động kiểm tra nên là động từ; they là chủ ngữ.',
        'Tìm từ diễn tả hành động.',
        ['They', 'check', 'orders'],
      ),
      question(
        'sub-3',
        'Điền đúng một từ: Can you help ___? (Bạn giúp tôi được không?)',
        ['me'],
        'Can you help me?',
        'Bạn giúp tôi được không?',
        'Sau help dùng me để chỉ người được giúp, không dùng I.',
        'Cần dạng tân ngữ của I.',
        ['I', 'me', 'my'],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/personal-pronouns',
  },
  {
    id: 'to-be',
    title: 'To be: am · is · are',
    en: 'Be in the present',
    group: 'foundation',
    intro:
      'Dùng be để giới thiệu, nói trạng thái hoặc vị trí. Be không phải lúc nào cũng dịch thành “là”.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'S + am / is / are + …',
        note: 'I am · he / she / it is · you / we / they are.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + am / is / are + not + …',
        note: 'I am not · is not = isn’t · are not = aren’t.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Am / Is / Are + S + …?',
        note: 'Đưa be lên trước chủ ngữ. Trả lời: Yes, I am. / No, she isn’t.',
      },
    ],
    rules: [
      'Nghề nghiệp: I am a developer. Trạng thái: I am tired. Vị trí: I am at home.',
      'He / she / it và một người/vật dùng is. You / we / they và nhiều người/vật dùng are.',
      'Không thêm do / does vào câu hỏi với be. Không đặt be trước động từ thường dạng nguyên mẫu.',
    ],
    examples: [
      { en: 'The server is online.', vi: 'Máy chủ đang trực tuyến.' },
      { en: 'They are not ready.', vi: 'Họ chưa sẵn sàng.' },
      { en: 'Are you busy?', vi: 'Bạn có bận không?' },
    ],
    mistake: {
      wrong: 'I am work here.',
      right: 'I work here.',
      why: 'Work là động từ thường. Nếu nói “tôi đang làm việc”, dùng I am working.',
    },
    tip: 'Nhớ ba cụm: I am / he is / they are. Khi hỏi, đưa am / is / are lên đầu.',
    questions: [
      question(
        'be-1',
        'Điền am / is / are: I ___ a student.',
        ['am'],
        'I am a student.',
        'Tôi là học sinh / sinh viên.',
        'Chủ ngữ I luôn đi với am ở hiện tại.',
        'I + …',
        ['am', 'is', 'are'],
      ),
      question(
        'be-2',
        'Điền am / is / are: My teammates ___ ready.',
        ['are'],
        'My teammates are ready.',
        'Các đồng đội của tôi đã sẵn sàng.',
        'Teammates là số nhiều nên dùng are.',
        'Nhiều người: they …',
        ['am', 'is', 'are'],
      ),
      question(
        'be-3',
        'Chọn câu hỏi đúng: “Bạn có bận không?”',
        ['Are you busy'],
        'Are you busy?',
        'Bạn có bận không?',
        'Câu có be: đảo are lên trước you, không dùng do.',
        'Are + you + …?',
        ['Do you busy?', 'Are you busy?', 'Is you busy?'],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be',
  },
  {
    id: 'nouns',
    title: 'A / an & danh từ số nhiều',
    en: 'Articles & plural nouns',
    group: 'foundation',
    intro:
      'Khi nói về một vật đếm được ở số ít, thường cần từ đứng trước như a, an hoặc my. A / an phụ thuộc âm đầu, không chỉ chữ đầu.',
    formulas: [
      {
        label: 'Một người / vật',
        formula: 'a / an + danh từ đếm được số ít',
        note: 'a file · an order. An đi trước âm nguyên âm; a đi trước âm phụ âm.',
      },
      {
        label: 'Nhiều người / vật',
        formula: 'số lượng + danh từ số nhiều',
        note: 'two files · three orders. Không dùng a / an với danh từ số nhiều.',
      },
    ],
    rules: [
      'A user: user bắt đầu bằng âm /j/, nên dùng a. An hour: h không được đọc, nên dùng an.',
      'Thường thêm -s: files. Một số đuôi thêm -es: boxes. Phụ âm + y thường đổi thành -ies: company → companies.',
      'Có danh từ bất quy tắc như person → people; danh từ không đếm được như information thường không thêm -s.',
    ],
    examples: [
      { en: 'I have an order.', vi: 'Tôi có một đơn hàng.' },
      { en: 'We need two files.', vi: 'Chúng tôi cần hai tệp.' },
    ],
    mistake: {
      wrong: 'I have two order.',
      right: 'I have two orders.',
      why: 'Sau two, danh từ đếm được order phải ở số nhiều.',
    },
    tip: 'Nhìn số lượng trước, rồi nghe âm đầu để chọn a hay an.',
    questions: [
      question(
        'noun-1',
        'Điền a / an: This is ___ order.',
        ['an'],
        'This is an order.',
        'Đây là một đơn hàng.',
        'Order bắt đầu bằng âm nguyên âm, dùng an.',
        'Nghe âm đầu của order.',
        ['a', 'an'],
      ),
      question(
        'noun-2',
        'Điền a / an: She is ___ user.',
        ['a'],
        'She is a user.',
        'Cô ấy là một người dùng.',
        'User bắt đầu bằng âm phụ âm /j/, nên dùng a.',
        'Chọn theo âm đầu, không theo chữ u.',
        ['a', 'an'],
      ),
      question(
        'noun-3',
        'Điền dạng đúng của file: I need two ___.',
        ['files'],
        'I need two files.',
        'Tôi cần hai tệp.',
        'Two đi với danh từ số nhiều: files.',
        'Thêm -s vào file.',
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2',
  },
  {
    id: 'can',
    title: 'Can / can’t & lời nhờ',
    en: 'Ability & requests',
    group: 'foundation',
    intro:
      'Can nói về khả năng hoặc dùng để nhờ ai làm việc gì. Cùng một cấu trúc có thể dùng khi đi làm và chơi game.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'S + can + V nguyên mẫu',
        note: 'Can không thêm -s khi chủ ngữ là he / she / it.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + cannot / can’t + V nguyên mẫu',
        note: 'Cannot viết liền; can’t là dạng rút gọn.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Can + S + V nguyên mẫu…?',
        note: 'Can you help me? Could you…? là một cách nhờ lịch sự.',
      },
    ],
    rules: [
      'Sau can / can’t không thêm to và không đổi động từ sang -ing.',
      'Không dùng do / does để tạo câu hỏi hay phủ định với can.',
    ],
    examples: [
      { en: 'She can fix this bug.', vi: 'Cô ấy có thể sửa lỗi này.' },
      { en: 'I can’t hear you.', vi: 'Tôi không nghe được bạn.' },
      {
        en: 'Can you check my order?',
        vi: 'Bạn kiểm tra đơn hàng giúp tôi được không?',
      },
    ],
    mistake: {
      wrong: 'He can fixes it.',
      right: 'He can fix it.',
      why: 'Sau can, fix luôn ở dạng nguyên mẫu.',
    },
    tip: 'Can đã đứng trước, động từ phía sau giữ nguyên.',
    questions: [
      question(
        'can-1',
        'Điền fix / fixes / fixing: She can ___ this bug.',
        ['fix'],
        'She can fix this bug.',
        'Cô ấy có thể sửa lỗi này.',
        'Sau can dùng fix, không thêm -s hoặc -ing.',
        'Can + V nguyên mẫu.',
        ['fix', 'fixes', 'fixing'],
      ),
      question(
        'can-2',
        'Chọn câu đúng: “Tôi không nghe được bạn.”',
        ["I can't hear you"],
        'I can’t hear you.',
        'Tôi không nghe được bạn.',
        'Can’t + hear. Không cần do và không dùng hearing.',
        'Can’t + động từ nguyên mẫu.',
        ["I don't can hear you.", "I can't hearing you.", "I can't hear you."],
      ),
      question(
        'can-3',
        'Điền đúng một từ: ___ you help me?',
        ['Can', 'Could'],
        'Can you help me?',
        'Bạn giúp tôi được không?',
        'Can you…? và Could you…? đều dùng để nhờ; could thường lịch sự hơn.',
        'Một cách bắt đầu lời nhờ: Can / Could.',
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/can-could',
  },
  {
    id: 'present-simple',
    title: 'Hiện tại đơn',
    en: 'Present simple',
    group: 'tense',
    intro:
      'Dùng cho thói quen, việc thường làm hoặc điều nhìn chung đúng. Phần dưới dành cho động từ thường; với be, xem bài am / is / are.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'I / you / we / they + V · he / she / it + V-s/es',
        note: 'I work. She works. Have đổi thành has với he / she / it.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + do not / does not + V nguyên mẫu',
        note: 'Don’t / doesn’t. Dùng does với he / she / it.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Do / Does + S + V nguyên mẫu…?',
        note: 'Do you work? Does she work? Yes, she does. / No, she doesn’t.',
      },
    ],
    rules: [
      'Often, usually, every day thường xuất hiện khi nói thói quen; cần hiểu ngữ cảnh chứ không chỉ nhìn từ khóa.',
      'Khi đã có does / doesn’t, động từ chính bỏ -s/es.',
      'Học cụm: go → goes, study → studies, have → has.',
    ],
    examples: [
      {
        en: 'I check my emails every morning.',
        vi: 'Tôi kiểm tra email mỗi sáng.',
      },
      { en: 'She works from home.', vi: 'Cô ấy làm việc tại nhà.' },
      { en: 'Does he play this game?', vi: 'Anh ấy có chơi trò này không?' },
    ],
    mistake: {
      wrong: 'Does she works here?',
      right: 'Does she work here?',
      why: 'Does đã mang phần chia theo chủ ngữ; work trở về nguyên mẫu.',
    },
    tip: 'He / she / it: câu khẳng định nhớ -s; có does rồi thì bỏ -s.',
    questions: [
      question(
        'ps-1',
        'Điền work / works: She ___ from home every day.',
        ['works'],
        'She works from home every day.',
        'Cô ấy làm việc tại nhà mỗi ngày.',
        'Thói quen và chủ ngữ she: thêm -s vào work.',
        'She + V-s/es.',
        ['work', 'works'],
      ),
      question(
        'ps-2',
        'Điền check / checks: Does he ___ his emails?',
        ['check'],
        'Does he check his emails?',
        'Anh ấy có kiểm tra email không?',
        'Sau does, động từ chính dùng dạng nguyên mẫu.',
        'Có does rồi thì bỏ -s.',
        ['check', 'checks'],
      ),
      question(
        'ps-3',
        'Chọn từ điền: They ___ work on Sundays.',
        ["don't", 'do not'],
        'They don’t work on Sundays.',
        'Họ không làm việc vào Chủ nhật.',
        'They dùng do not / don’t; doesn’t dành cho he / she / it.',
        'They + do not + V.',
        ["don't", "doesn't", "isn't"],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple',
  },
  {
    id: 'present-continuous',
    title: 'Hiện tại tiếp diễn',
    en: 'Present continuous',
    group: 'tense',
    intro:
      'Bắt đầu với việc đang diễn ra lúc nói hoặc trong giai đoạn hiện tại. Khác với hiện tại đơn mô tả việc thường làm.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'S + am / is / are + V-ing',
        note: 'I am working. She is working. They are working.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + am / is / are + not + V-ing',
        note: 'I’m not working. She isn’t working.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Am / Is / Are + S + V-ing…?',
        note: 'Are you working? Yes, I am. / No, I’m not.',
      },
    ],
    rules: [
      'Now, right now, at the moment thường gợi tình huống đang xảy ra.',
      'Viết -ing: work → working; make → making; run → running. Quy tắc nhân đôi phụ âm cần xét cả âm tiết và trọng âm.',
      'Các động từ trạng thái như know, want, like thường không dùng tiếp diễn trong nghĩa thông thường.',
    ],
    examples: [
      { en: 'I am uploading a file now.', vi: 'Tôi đang tải một tệp lên.' },
      { en: 'They are playing a game.', vi: 'Họ đang chơi game.' },
      {
        en: 'Are you checking the order?',
        vi: 'Bạn đang kiểm tra đơn hàng à?',
      },
    ],
    mistake: {
      wrong: 'I working now.',
      right: 'I am working now.',
      why: 'Tiếp diễn cần đủ hai phần: be + V-ing.',
    },
    tip: 'Đang làm = am / is / are + hành động có -ing.',
    questions: [
      question(
        'pc-1',
        'Điền đúng một từ: I ___ working now.',
        ['am'],
        'I am working now.',
        'Tôi đang làm việc.',
        'Chủ ngữ I đi với am; hiện tại tiếp diễn cần be + V-ing.',
        'I + am + V-ing.',
      ),
      question(
        'pc-2',
        'Chọn dạng đúng: They are ___ a game right now.',
        ['playing'],
        'They are playing a game right now.',
        'Họ đang chơi game ngay lúc này.',
        'Sau are, trong cấu trúc tiếp diễn dùng playing.',
        'Be + V-ing.',
        ['play', 'plays', 'playing'],
      ),
      question(
        'pc-3',
        'Chọn câu mô tả một thói quen hằng ngày.',
        ['I check emails every day'],
        'I check emails every day.',
        'Tôi kiểm tra email mỗi ngày.',
        'Every day ở đây diễn tả thói quen: dùng hiện tại đơn. “I am checking…” mô tả một việc đang diễn ra.',
        'Thường làm → hiện tại đơn.',
        ['I am checking emails now.', 'I check emails every day.'],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous',
  },
  {
    id: 'past-simple',
    title: 'Quá khứ đơn',
    en: 'Past simple',
    group: 'tense',
    intro:
      'Kể việc đã xảy ra trong quá khứ: hôm qua, tuần trước, hoặc một thời điểm đã kết thúc.',
    formulas: [
      {
        label: 'Động từ thường (+)',
        formula: 'S + V-ed / V2',
        note: 'Worked; động từ bất quy tắc: go → went, send → sent, have → had.',
      },
      {
        label: 'Phủ định / câu hỏi',
        formula: 'S + didn’t + V · Did + S + V…?',
        note: 'Sau did / didn’t, dùng động từ nguyên mẫu.',
      },
      {
        label: 'Riêng be',
        formula: 'I / he / she / it + was · you / we / they + were',
        note: 'Phủ định: wasn’t / weren’t. Hỏi: Was / Were + S…? Không dùng did với be trong mẫu này.',
      },
    ],
    rules: [
      'Yesterday, last week, two days ago thường chỉ thời điểm trong quá khứ.',
      'Không thêm -ed sau did / didn’t; động từ bất quy tắc cần học trong cụm câu.',
      'Worked, played, wanted có cách đọc đuôi -ed khác nhau; có thể nghe cả từ trong ví dụ.',
    ],
    examples: [
      { en: 'I fixed the bug yesterday.', vi: 'Tôi đã sửa lỗi hôm qua.' },
      { en: 'Did you send the report?', vi: 'Bạn đã gửi báo cáo chưa?' },
      { en: 'The server was offline.', vi: 'Máy chủ đã ngoại tuyến.' },
    ],
    mistake: {
      wrong: 'Did you sent the file?',
      right: 'Did you send the file?',
      why: 'Có did rồi, send trở về nguyên mẫu.',
    },
    tip: 'Did mang dấu quá khứ; động từ đi sau không cần mang dấu đó lần nữa.',
    questions: [
      question(
        'past-1',
        'Điền fix / fixed: I ___ the bug yesterday.',
        ['fixed'],
        'I fixed the bug yesterday.',
        'Tôi đã sửa lỗi hôm qua.',
        'Việc đã xảy ra hôm qua: fix → fixed.',
        'Fix là động từ có quy tắc.',
        ['fix', 'fixed'],
      ),
      question(
        'past-2',
        'Điền send / sent: Did you ___ the file?',
        ['send'],
        'Did you send the file?',
        'Bạn đã gửi tệp chưa?',
        'Sau did dùng nguyên mẫu send, không dùng sent.',
        'Did + S + V nguyên mẫu?',
        ['send', 'sent'],
      ),
      question(
        'past-3',
        'Điền was / were: We ___ busy yesterday.',
        ['were'],
        'We were busy yesterday.',
        'Hôm qua chúng tôi bận.',
        'We đi với were trong quá khứ của be.',
        'You / we / they + were.',
        ['was', 'were'],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple',
  },
  {
    id: 'future-will',
    title: 'Tương lai với will',
    en: 'Future with will',
    group: 'tense',
    intro:
      'Dùng will cho lời hứa, đề nghị giúp, quyết định ngay lúc nói hoặc dự đoán. Không phải câu nào nói về tương lai cũng dùng will.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'S + will + V nguyên mẫu',
        note: 'I will = I’ll. He will = He’ll. Động từ sau will không thêm -s.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + will not / won’t + V nguyên mẫu',
        note: 'Will not rút gọn thành won’t.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Will + S + V nguyên mẫu…?',
        note: 'Will you join us? Yes, I will. / No, I won’t.',
      },
    ],
    rules: [
      'Quyết định ngay: “I’ll help you.” Lời hứa: “I’ll send it today.”',
      'Ngày mai / tuần sau chỉ nói thời gian; cần hiểu ý định để chọn will, going to hoặc cách diễn đạt khác.',
    ],
    examples: [
      { en: 'I will help you.', vi: 'Tôi sẽ giúp bạn.' },
      {
        en: 'She won’t join this match.',
        vi: 'Cô ấy sẽ không tham gia trận này.',
      },
    ],
    mistake: {
      wrong: 'He will sends it.',
      right: 'He will send it.',
      why: 'Sau will dùng động từ nguyên mẫu send.',
    },
    tip: 'Will / won’t + hành động giữ nguyên, giống cách nhớ can + hành động.',
    questions: [
      question(
        'will-1',
        'Điền help / helps: I will ___ you.',
        ['help'],
        'I will help you.',
        'Tôi sẽ giúp bạn.',
        'Sau will dùng nguyên mẫu help.',
        'Will + V nguyên mẫu.',
        ['help', 'helps'],
      ),
      question(
        'will-2',
        'Điền dạng rút gọn của will not: She ___ join us.',
        ["won't"],
        'She won’t join us.',
        'Cô ấy sẽ không tham gia cùng chúng tôi.',
        'Will not → won’t; không phải willn’t.',
        'Dạng phủ định rút gọn bắt đầu bằng wo.',
      ),
      question(
        'will-3',
        'Chọn lời đề nghị giúp vừa quyết định ngay lúc nói.',
        ["I'll help you"],
        'I’ll help you.',
        'Tôi sẽ giúp bạn.',
        'I’ll help you phù hợp khi vừa quyết định giúp người đối diện.',
        'I’ll = I will.',
        ["I'll help you.", 'I helped you yesterday.'],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous',
  },
  {
    id: 'going-to',
    title: 'Kế hoạch với be going to',
    en: 'Plans with be going to',
    group: 'tense',
    intro:
      'Dùng be going to + động từ để nói dự định đã có trước lúc nói; cũng có thể dùng khi dự đoán dựa trên dấu hiệu hiện tại.',
    formulas: [
      {
        label: 'Khẳng định (+)',
        formula: 'S + am / is / are + going to + V',
        note: 'I am going to study. She is going to study.',
      },
      {
        label: 'Phủ định (−)',
        formula: 'S + am / is / are + not + going to + V',
        note: 'They aren’t going to play.',
      },
      {
        label: 'Câu hỏi (?)',
        formula: 'Am / Is / Are + S + going to + V…?',
        note: 'Are you going to study? Yes, I am. / No, I’m not.',
      },
    ],
    rules: [
      'Giữ đủ be + going to + V. Sau to ở cấu trúc này dùng động từ nguyên mẫu.',
      'Phân biệt I’m going to work (dự định làm việc) với I’m going to the office (đang đi / sẽ đi tới văn phòng).',
    ],
    examples: [
      { en: 'I am going to study tonight.', vi: 'Tôi định học tối nay.' },
      {
        en: 'We are going to update the website.',
        vi: 'Chúng tôi định cập nhật website.',
      },
    ],
    mistake: {
      wrong: 'I going to study.',
      right: 'I am going to study.',
      why: 'Thiếu am. Going to diễn đạt kế hoạch cần đi cùng dạng đúng của be.',
    },
    tip: 'Chia be theo chủ ngữ; phần going to + hành động giữ nguyên.',
    questions: [
      question(
        'going-1',
        'Điền am / is / are: I ___ going to study tonight.',
        ['am'],
        'I am going to study tonight.',
        'Tôi định học tối nay.',
        'Chủ ngữ I dùng am; cấu trúc là be going to + V.',
        'I + am.',
        ['am', 'is', 'are'],
      ),
      question(
        'going-2',
        'Điền update / updating: We are going to ___ the website.',
        ['update'],
        'We are going to update the website.',
        'Chúng tôi định cập nhật website.',
        'Sau going to trong cấu trúc kế hoạch dùng nguyên mẫu update.',
        'Be going to + V nguyên mẫu.',
        ['update', 'updating'],
      ),
      question(
        'going-3',
        'Chọn câu hỏi đúng về kế hoạch của cô ấy.',
        ['Is she going to play'],
        'Is she going to play?',
        'Cô ấy có định chơi không?',
        'Đưa is lên trước she; giữ going to + play.',
        'Is + she + going to + V?',
        [
          'Does she going to play?',
          'Is she going to play?',
          'She is going play?',
        ],
      ),
    ],
    source:
      'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-forms-will-be-going-present-continuous',
  },
]

export type VocabularyWord = {
  id: string
  topic: string
  en: string
  vi: string
  pos: string
  example: string
  exampleVi: string
  memory: string
}
function word(
  id: string,
  topic: string,
  en: string,
  vi: string,
  pos: string,
  example: string,
  exampleVi: string,
  memory: string,
): VocabularyWord {
  return { id, topic, en, vi, pos, example, exampleVi, memory }
}
export const vocabulary: VocabularyWord[] = [
  word(
    'wake-up',
    'Đời sống',
    'wake up',
    'thức dậy',
    'cụm động từ',
    'I wake up at seven.',
    'Tôi thức dậy lúc bảy giờ.',
    'Gắn với giờ thức dậy của chính bạn: I wake up at…',
  ),
  word(
    'breakfast',
    'Đời sống',
    'have breakfast',
    'ăn sáng',
    'cụm động từ',
    'I have breakfast at home.',
    'Tôi ăn sáng ở nhà.',
    'Học cả cụm have breakfast; đổi breakfast thành lunch hoặc dinner.',
  ),
  word(
    'study',
    'Đời sống',
    'study',
    'học',
    'động từ',
    'I study English every day.',
    'Tôi học tiếng Anh mỗi ngày.',
    'Ghép study + môn học: study English, study IT.',
  ),
  word(
    'work',
    'Đời sống',
    'work',
    'làm việc',
    'động từ',
    'She works from home.',
    'Cô ấy làm việc tại nhà.',
    'Nhớ cặp I work / she works để ôn hiện tại đơn.',
  ),
  word(
    'tired',
    'Đời sống',
    'tired',
    'mệt',
    'tính từ',
    'I am tired.',
    'Tôi mệt.',
    'Tính từ trạng thái đi sau be: am tired, not am tire.',
  ),
  word(
    'ready',
    'Đời sống',
    'ready',
    'sẵn sàng',
    'tính từ',
    'Are you ready?',
    'Bạn sẵn sàng chưa?',
    'Hỏi Are you ready? rồi trả lời I am ready.',
  ),
  word(
    'task',
    'Công việc',
    'task',
    'nhiệm vụ',
    'danh từ',
    'I finished the task.',
    'Tôi đã hoàn thành nhiệm vụ.',
    'Ghép finish a task: hoàn thành một nhiệm vụ.',
  ),
  word(
    'deadline',
    'Công việc',
    'deadline',
    'hạn chót',
    'danh từ',
    'The deadline is Friday.',
    'Hạn chót là thứ Sáu.',
    'Meet a deadline = hoàn thành đúng hạn; miss a deadline = trễ hạn.',
  ),
  word(
    'meeting',
    'Công việc',
    'meeting',
    'cuộc họp',
    'danh từ',
    'We have a meeting today.',
    'Hôm nay chúng tôi có cuộc họp.',
    'Have a meeting: có cuộc họp. Join a meeting: tham gia cuộc họp.',
  ),
  word(
    'colleague',
    'Công việc',
    'colleague',
    'đồng nghiệp',
    'danh từ',
    'My colleague is helpful.',
    'Đồng nghiệp của tôi hay giúp đỡ.',
    'Đặt câu về một người cụ thể: My colleague is…',
  ),
  word(
    'report',
    'Công việc',
    'report',
    'báo cáo',
    'danh từ',
    'I will send the report.',
    'Tôi sẽ gửi báo cáo.',
    'Học ba cụm: prepare / check / send a report.',
  ),
  word(
    'help',
    'Công việc',
    'help',
    'giúp đỡ',
    'động từ',
    'Can you help me?',
    'Bạn giúp tôi được không?',
    'Giữ sẵn câu cứu hộ Can you help me?',
  ),
  word(
    'log-in',
    'CNTT',
    'log in',
    'đăng nhập',
    'cụm động từ',
    'I cannot log in.',
    'Tôi không đăng nhập được.',
    'Log in là hành động; login thường là danh từ hoặc tính từ.',
  ),
  word(
    'password',
    'CNTT',
    'password',
    'mật khẩu',
    'danh từ',
    'I need to reset my password.',
    'Tôi cần đặt lại mật khẩu.',
    'Nhớ cả cụm reset my password: đặt lại mật khẩu của tôi.',
  ),
  word(
    'file',
    'CNTT',
    'file',
    'tệp',
    'danh từ',
    'Please check this file.',
    'Bạn kiểm tra tệp này giúp tôi nhé.',
    'Dùng this file để chỉ tệp đang nói tới; two files cho số nhiều.',
  ),
  word(
    'bug',
    'CNTT',
    'bug',
    'lỗi phần mềm',
    'danh từ',
    'I found a bug.',
    'Tôi tìm thấy một lỗi phần mềm.',
    'Found a bug → fix the bug: tìm thấy lỗi → sửa lỗi.',
  ),
  word(
    'upload',
    'CNTT',
    'upload',
    'tải lên',
    'động từ',
    'I am uploading a file.',
    'Tôi đang tải một tệp lên.',
    'Up gợi hướng lên: từ thiết bị của bạn lên dịch vụ.',
  ),
  word(
    'download',
    'CNTT',
    'download',
    'tải xuống',
    'động từ',
    'You can download the file.',
    'Bạn có thể tải tệp xuống.',
    'Down gợi hướng xuống: lấy tệp từ dịch vụ về thiết bị.',
  ),
  word(
    'order',
    'TMĐT',
    'order',
    'đơn hàng',
    'danh từ',
    'Can you check my order?',
    'Bạn kiểm tra đơn hàng giúp tôi được không?',
    'My order / your order: đơn của tôi / của bạn.',
  ),
  word(
    'customer',
    'TMĐT',
    'customer',
    'khách hàng',
    'danh từ',
    'The customer needs help.',
    'Khách hàng cần hỗ trợ.',
    'Contact a customer: liên hệ một khách hàng; không thêm with sau contact.',
  ),
  word(
    'price',
    'TMĐT',
    'price',
    'giá',
    'danh từ',
    'What is the price?',
    'Giá là bao nhiêu?',
    'Gắn với câu hỏi thường dùng: What is the price?',
  ),
  word(
    'stock',
    'TMĐT',
    'in stock',
    'còn hàng',
    'cụm từ',
    'This item is in stock.',
    'Mặt hàng này còn hàng.',
    'In stock = còn hàng; out of stock = hết hàng.',
  ),
  word(
    'delivery',
    'TMĐT',
    'delivery',
    'việc giao hàng',
    'danh từ',
    'The delivery is late.',
    'Việc giao hàng bị trễ.',
    'Track a delivery = theo dõi việc giao hàng.',
  ),
  word(
    'refund',
    'TMĐT',
    'refund',
    'khoản hoàn tiền',
    'danh từ',
    'I would like a refund.',
    'Tôi muốn được hoàn tiền.',
    'Request a refund: yêu cầu hoàn tiền; không đồng nghĩa với thay sản phẩm.',
  ),
  word(
    'teammate',
    'Game',
    'teammate',
    'đồng đội',
    'danh từ',
    'My teammate is ready.',
    'Đồng đội của tôi đã sẵn sàng.',
    'Gắn team với đội của bạn; teammate là một người trong đội.',
  ),
  word(
    'wait',
    'Game',
    'wait',
    'chờ',
    'động từ',
    'Wait for me, please.',
    'Chờ tôi với nhé.',
    'Chờ ai: wait for someone. Đừng bỏ for trong wait for me.',
  ),
  word(
    'cover',
    'Game',
    'cover me',
    'yểm trợ tôi',
    'cụm động từ',
    'Cover me, please.',
    'Yểm trợ tôi với.',
    'Cụm này dùng trong ngữ cảnh cần đồng đội bảo vệ / yểm trợ.',
  ),
  word(
    'heal',
    'Game',
    'heal',
    'hồi máu',
    'động từ',
    'I need to heal.',
    'Tôi cần hồi máu.',
    'Need to + hành động: need to heal, need to wait.',
  ),
  word(
    'left',
    'Game',
    'turn left',
    'rẽ trái',
    'cụm động từ',
    'Turn left here.',
    'Rẽ trái ở đây.',
    'Đối chiếu turn left / turn right bằng hai tay để nhớ hướng.',
  ),
  word(
    'fall-back',
    'Game',
    'fall back',
    'rút lui',
    'cụm động từ',
    'We need to fall back.',
    'Chúng ta cần rút lui.',
    'Nhớ cả cụm fall back trong tình huống lùi đội hình về sau.',
  ),
]

export const pronunciationLessons = [
  {
    id: 'vowels',
    title: 'Nghe khác nhau: /ɪ/ và /iː/',
    explanation:
      'Với /ɪ/, lưỡi và môi thả lỏng hơn, âm thường ngắn. Với /iː/, lưỡi nâng cao hơn và âm kéo dài hơn. Đây không chỉ là đọc cùng một âm nhanh hay chậm.',
    tip: 'Nghe từng từ, nói lại, rồi đổi qua lại sit — seat. Không thay IPA bằng cách viết âm tiếng Việt.',
    words: [
      { en: 'sit', ipa: '/sɪt/', vi: 'ngồi' },
      { en: 'seat', ipa: '/siːt/', vi: 'chỗ ngồi' },
      { en: 'ship', ipa: '/ʃɪp/', vi: 'tàu thủy' },
      { en: 'sheep', ipa: '/ʃiːp/', vi: 'con cừu' },
    ],
    phrase: 'Please sit in this seat.',
    phraseVi: 'Mời bạn ngồi ở chỗ này.',
    source: 'https://dictionary.cambridge.org/help/phonetics.html',
  },
  {
    id: 'th',
    title: 'Hai âm “th”: /θ/ và /ð/',
    explanation:
      'Đưa nhẹ đầu lưỡi tới giữa hai hàm răng, cho hơi đi qua. Với /θ/, cổ không rung; với /ð/, cổ rung. Đừng cắn chặt lưỡi.',
    tip: 'Đặt nhẹ tay lên cổ khi nói thin rồi this để cảm nhận sự khác biệt.',
    words: [
      { en: 'thin', ipa: '/θɪn/', vi: 'mỏng / gầy' },
      { en: 'this', ipa: '/ðɪs/', vi: 'này / cái này' },
    ],
    phrase: 'This book is thin.',
    phraseVi: 'Cuốn sách này mỏng.',
    source: 'https://dictionary.cambridge.org/help/phonetics.html',
  },
  {
    id: 'sh-ch',
    title: 'Phân biệt /ʃ/ và /tʃ/',
    explanation:
      '/ʃ/ có luồng hơi ma sát liên tục. /tʃ/ bắt đầu bằng chặn hơi rồi bật ra thành âm ma sát. Nghe ship và check để đối chiếu.',
    tip: 'Nói ship chậm để cảm nhận hơi liên tục; nói check để cảm nhận phần chặn rồi bật.',
    words: [
      { en: 'ship', ipa: '/ʃɪp/', vi: 'tàu thủy' },
      { en: 'check', ipa: '/tʃek/', vi: 'kiểm tra' },
    ],
    phrase: 'Can you check my order?',
    phraseVi: 'Bạn kiểm tra đơn hàng giúp tôi được không?',
    source: 'https://dictionary.cambridge.org/help/phonetics.html',
  },
  {
    id: 'endings',
    title: 'Giữ âm cuối của từ',
    explanation:
      'Nghe âm /k/ ở cuối check và /t/ ở cuối wait. Âm cuối giúp người nghe nhận ra từ; không thêm một âm “ơ” phía sau. Trong lời nói tự nhiên, âm bật cuối có thể rất nhẹ.',
    tip: 'Tập từng từ trước, rồi cả cụm check my order và wait for me.',
    words: [
      { en: 'check', ipa: '/tʃek/', vi: 'kiểm tra' },
      { en: 'wait', ipa: '/weɪt/', vi: 'chờ' },
    ],
    phrase: 'Wait for me.',
    phraseVi: 'Chờ tôi với.',
    source: 'https://dictionary.cambridge.org/help/phonetics.html',
  },
  {
    id: 'stress',
    title: 'Trọng âm & đọc theo cụm',
    explanation:
      'Dấu /ˈ/ đứng trước âm tiết được nhấn; dấu chấm chia âm tiết. Password và order đều nhấn âm tiết đầu. Phiên âm dùng cách ghi Anh–Anh; (r) ở cuối có thể được đọc để nối với âm nguyên âm ở từ sau.',
    tip: 'Nghe từ riêng rồi nói cả cụm; khi nói câu, giữ các từ chính rõ ràng, không cần đọc từng từ với lực bằng nhau.',
    words: [
      { en: 'password', ipa: '/ˈpɑːs.wɜːd/', vi: 'mật khẩu' },
      { en: 'order', ipa: '/ˈɔː.də(r)/', vi: 'đơn hàng' },
    ],
    phrase: 'I need to reset my password.',
    phraseVi: 'Tôi cần đặt lại mật khẩu.',
    source: 'https://dictionary.cambridge.org/pronunciation/english/password',
  },
]

export type AssemblySentence = {
  id: string
  vi: string
  en: string
  tokens: string[]
  formula: string
  explanation: string
}
export const assemblySentences: AssemblySentence[] = [
  {
    id: 'build-be',
    vi: 'Tôi là một sinh viên.',
    en: 'I am a student.',
    tokens: ['I', 'am', 'a', 'student.'],
    formula: 'S + be + danh từ',
    explanation: 'I đi với am; student là danh từ đếm được số ít nên có a.',
  },
  {
    id: 'build-ready',
    vi: 'Họ đã sẵn sàng.',
    en: 'They are ready.',
    tokens: ['They', 'are', 'ready.'],
    formula: 'S + be + tính từ',
    explanation: 'They đi với are; ready là tính từ chỉ trạng thái.',
  },
  {
    id: 'build-question',
    vi: 'Bạn có bận không?',
    en: 'Are you busy?',
    tokens: ['Are', 'you', 'busy?'],
    formula: 'Be + S + tính từ?',
    explanation: 'Câu hỏi có be: đưa are lên trước you.',
  },
  {
    id: 'build-simple',
    vi: 'Cô ấy kiểm tra các đơn hàng.',
    en: 'She checks orders.',
    tokens: ['She', 'checks', 'orders.'],
    formula: 'He / she / it + V-s/es + O',
    explanation: 'She là ngôi thứ ba số ít, check thêm -s.',
  },
  {
    id: 'build-continuous',
    vi: 'Tôi đang tải một tệp lên.',
    en: 'I am uploading a file.',
    tokens: ['I', 'am', 'uploading', 'a', 'file.'],
    formula: 'S + be + V-ing + O',
    explanation: 'Đang diễn ra: am + uploading; a file là một tệp.',
  },
  {
    id: 'build-can',
    vi: 'Tôi có thể giúp bạn.',
    en: 'I can help you.',
    tokens: ['I', 'can', 'help', 'you.'],
    formula: 'S + can + V + O',
    explanation:
      'Can đứng trước động từ nguyên mẫu help; you là người được giúp.',
  },
  {
    id: 'build-order',
    vi: 'Bạn kiểm tra đơn hàng của tôi được không?',
    en: 'Can you check my order?',
    tokens: ['Can', 'you', 'check', 'my', 'order?'],
    formula: 'Can + S + V + O?',
    explanation:
      'Lời nhờ bắt đầu bằng Can you; my order nghĩa là đơn hàng của tôi.',
  },
  {
    id: 'build-past',
    vi: 'Tôi đã sửa lỗi đó.',
    en: 'I fixed the bug.',
    tokens: ['I', 'fixed', 'the', 'bug.'],
    formula: 'S + V-ed + O',
    explanation: 'Fixed là quá khứ của fix; the bug chỉ lỗi đang được nói tới.',
  },
  {
    id: 'build-future',
    vi: 'Tôi sẽ gửi báo cáo.',
    en: 'I will send the report.',
    tokens: ['I', 'will', 'send', 'the', 'report.'],
    formula: 'S + will + V + O',
    explanation: 'Sau will, send ở dạng nguyên mẫu.',
  },
  {
    id: 'build-game',
    vi: 'Chúng ta cần rút lui.',
    en: 'We need to fall back.',
    tokens: ['We', 'need', 'to', 'fall', 'back.'],
    formula: 'S + need to + V',
    explanation: 'Need to + hành động; fall back là cụm diễn tả rút lui.',
  },
]
