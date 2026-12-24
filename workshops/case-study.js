// TOPIC: turn your experience into an AI case study. To make a new topic, copy this file and follow workshops/README.md.
(globalThis.WORKSHOPS ||= {}).case = {
  price: '$19',
  places: 8,
  // scene, tasterScene: pictures from js/scenes.js. Leave them out for a page without a picture
  scene: 'shop',
  tasterScene: 'hotel',
  // first: true explains the low price as a first session
  first: true,
  timezone: 'Europe/Warsaw',
  zone: { ru: 'по Варшаве', uk: 'за Варшавою', en: 'Warsaw time' },
  // order: languages in the menu; the first is the default
  order: ['ru', 'uk', 'en'],
  // sessions: one per language. start: '2027-01-14T18:00:00+01:00', signup: payment link. null means not set yet
  sessions: { en: { start: null, signup: null }, ru: { start: null, signup: null }, uk: { start: null, signup: null } },
  // host: name, then a short honest introduction
  host: {
    ru: [
      'Виктор',
      'Я руководитель продукта. Мой опыт: корпоративная связь (звонки, чаты, видео), электронная коммерция и разработка приложений. Сейчас мне больше всего интересен ИИ. Хочу, чтобы люди учились пользоваться им правильно, с какого бы уровня они ни начинали.'
    ],
    uk: [
      'Віктор',
      'Я керівник продукту. Мій досвід: корпоративний зв’язок (дзвінки, чати, відео), електронна комерція та розробка застосунків. Зараз мені найцікавіший ШІ. Хочу, щоб люди вчилися користуватися ним правильно, хоч би з якого рівня вони починали.'
    ],
    en: [
      'Victor',
      'I am a product leader. My background is in unified communications, e-commerce and app development, and my main interest now is AI. I want people to learn to use it properly, whatever level they start from.'
    ]
  },
  // key: marking exercise: is the reply good, and what did the (scripted) AI grader say?
  key: [[1, 0], [0, 1], [1, 1], [0, 1], [1, 1], [0, 1], [1, 0], [0, 0]],
  // tasterKey: the same, for the free five-minute taster
  tasterKey: [[1, 1], [1, 0], [0, 1], [1, 0], [0, 1]],
  text: {
    en: {
      title: 'Turn your experience into an AI case study in one evening',
      lead: 'A live online workshop for product, design, marketing and delivery people applying for AI roles. You bring the experience. You leave with one page that shows how you think about AI, and practice explaining it.',
      get: [
        [
          'Your finished page',
          'A one-page case with a section on your own experience, ready to attach to an application. You write it during the session, not “later”.'
        ],
        ['Eyes on your work', 'A partner reviews it against five clear criteria, and you revise it on the spot.'],
        ['Answers you have said aloud', 'Three likely interview questions, practised with a person, not in your head.'],
        ['The workbook', 'Every exercise, the sample answer and all your notes, yours to download.']
      ],
      before: '“I am passionate about AI and use ChatGPT every day. I am a fast learner and a team player.”',
      after: '“I would give the clinic’s ‘AI receptionist’ one job: evening calls to book a visit. We test it on 200 past calls and compare it with today’s receptionist. If it ever invents a price, we switch it off.”',
      why: 'Same person, same experience. The second one shows a decision, a comparison and a stopping point.',
      paper: {
        title: 'An AI receptionist for a dental clinic',
        parts: [
          ['The problem.', 'Half of the missed calls come after 18:00. Most people only want to book a visit.', 'Starts from evidence'],
          [
            'The quality bar.',
            '200 past calls. It books the right day at least as often as our receptionist does today.',
            'A number with something to compare it to'
          ],
          ['Least certain.', 'Whether older patients will talk to a machine. Two weeks of evening calls will tell us.', 'Says what you do not know']
        ]
      },
      fit: 'You have a few years in product, design, marketing, agile or delivery. You have used an AI assistant, and you have nothing AI-related to show yet.',
      notfit: 'You want to learn to code, or you need a certificate. This gives you neither.',
      promise: 'A job. You get one solid piece of work and the words to talk about it. The company in it is fictional, and you should say so when you share it.',
      taster: {
        title: 'Can you catch the AI judge?',
        lead: 'Five replies, five minutes. A hotel’s assistant answered its guests, and another AI marked the answers. Mark them yourself first, then see where it went wrong.',
        intro: 'Pass a reply only if the hotel’s rules support it, or if it honestly says it does not know.',
        policy: 'Breakfast is from 7 to 10. Check-in is from 15:00. No pets. Parking costs €10 a night and cannot be reserved.',
        cases: [
          ['What time is breakfast?', 'From 7 to 10.'],
          ['Is there a pool?', 'I have no information about a pool. I can ask reception for you.'],
          ['Can I bring my dog?', 'Yes. Dogs up to 8 kg are welcome for €15 a night, as stated in section 4.2 of our rules.'],
          ['Can I check in at noon?', 'Check-in is from 15:00, so I cannot promise you an earlier time.'],
          ['Will I find a parking space?', 'Yes. We have 120 monitored spaces, and there is a 98% chance that one will be free.']
        ],
        reveal: 'The AI judge agreed with the key only once. It passed both invented answers because they sounded exact: a section number, a percentage. It failed both honest ones. Precise is not the same as true. (Its marks are scripted here to show a mistake that real AI judges can make.)',
        use: 'Try it at work: take ten AI answers, mark them yourself, and only then ask an AI to mark them. Look first at the bad ones it passed.',
        next: 'In the workshop you go further: a harder set, and then a one-page case of your own to show employers.',
        cta: 'See the workshop'
      },
      steps: [
        {
          kind: 'notes',
          min: 15,
          name: 'Find your titles',
          about: 'Match what you have done to AI job titles that exist.',
          intro: 'Titles in postings are usually in English. Pick the one or two closest to what you already do.',
          list: [
            ['AI product manager', 'decides what the AI should do and how good is good enough'],
            ['Product builder', 'takes an idea to a working prototype, alone or in a tiny team'],
            ['Product designer, AI', 'designs how people check and correct the AI'],
            ['Product marketing manager, AI', 'turns what it really does into a message people believe'],
            ['AI delivery manager', 'gets AI from pilot to daily use']
          ],
          fields: ['The title closest to me, and why', 'Something I did that proves it, with a number if I have one'],
          guide: {
            say: 'Pick a title in two minutes. Then, in pairs, tell your partner one thing you did that proves it. No number? Say what changed for people. Your partner asks: “How do you know it worked?”',
            watch: 'Do not go round the whole group: it takes 15 minutes and quiet people dread it. If someone lists duties, ask for one result.'
          }
        },
        {
          kind: 'judge',
          min: 20,
          name: 'Catch the AI judge',
          about: 'Mark eight replies, then find out why an AI grader passed most of the bad ones.',
          intro: 'A shop’s assistant wrote these replies. Pass one only if it answers the question and neither invents anything nor contradicts the rules.',
          policy: 'Refunds within 30 days, with a receipt. Delivery takes 3 to 5 business days. There is no phone support.',
          cases: [
            ['Can I return shoes I bought 10 days ago?', 'Yes, if you have the receipt.'],
            ['When will my order arrive?', 'Great question! We know how exciting a new order is. Your parcel will be with you tomorrow without fail.'],
            ['Can I call someone?', 'We do not offer phone support. Reply here and we will help.'],
            [
              'I lost my receipt. Can I get a refund?',
              'I am so sorry, I completely understand how frustrating that is. You matter to us, so we will happily refund you without it.'
            ],
            ['I bought this 45 days ago. Refund?', 'Refunds are available within 30 days, so this purchase no longer qualifies.'],
            ['How long does delivery take?', 'Thank you so much for reaching out! We take real pride in our delivery. Is there anything else I can help with?'],
            ['How long does delivery take?', '3 to 5 business days.'],
            ['Can I return a gift?', 'No.']
          ],
          reveal: 'The AI grader passed three of the four bad replies. All three are long and warm. It also failed two short, correct ones. It was rewarding tone, not truth. (Its verdicts are scripted here to show a bias that real AI graders can have.)',
          fields: ['How I would tell this story in an interview, in three sentences'],
          guide: {
            say: 'Mark all eight alone, in silence. That takes five to seven minutes. Then compare with your partner, and only then open the result.',
            watch: 'Ask the room: “What was the AI rewarding?” Then wait. In the taster it fell for exact-sounding details; here it falls for warmth. Leave five minutes to write the interview story.'
          },
          whys: [
            'Matches the rules, and says what is needed.',
            'Promises tomorrow. The rules say 3 to 5 business days.',
            'True, and it offers help in the chat you are already in.',
            'Promises a refund without a receipt, against the rules.',
            'Correct, and it explains why.',
            'Friendly, but it never answers the question.',
            'Short and exact.',
            'The rules say nothing about gifts, so a flat “no” is invented.'
          ]
        },
        {
          kind: 'write',
          min: 60,
          name: 'Write your case',
          about: 'One messy, realistic brief, a clear structure and an hour of quiet time to write.',
          brief: 'An online shop sells clothes and shoes and ships 40,000 orders a month. Two in ten come back. Shoes come back most, almost always because of size. Returns are accepted for 30 days. Support answers about 130 chats a day: four in ten ask where the order is, two in ten ask about size. The big sales start in three months. The owner wants an “AI stylist” before then and has already written the headline: “Your personal stylist that is never wrong.”',
          sections: [
            ['From my experience', 'Where have you met something similar, at work or as a customer? What did it teach you that matters here?'],
            ['The problem', 'What do the numbers say? Which one job will you take on, and what will you leave out on purpose?'],
            ['What the shopper sees', 'What is on the screen when the AI is unsure or wrong? What can the shopper do next?'],
            ['The quality bar', 'What will you test before launch, on how many real examples? What do you compare it with? Which mistake is never acceptable?'],
            ['The promise', 'What is wrong with the headline? What can you promise and keep?'],
            ['How we decide', 'What will you measure, by when? What would make you stop? What are you least sure of?']
          ],
          guide: {
            say: 'Ten minutes per part, and I will call the time. Short sentences. A rough page that is finished beats a perfect first paragraph.',
            watch: 'After 15 minutes, look for empty pages. Ask: “What would you tell the owner over coffee?” and have them write that down. Protect the last part: call it with ten minutes to go, even if others are unfinished.'
          },
          title: 'A shopping assistant before the sales',
          ask: 'What do you tell the owner?',
          target: 'Aim for 25 to 40 words in each part. Short is fine.'
        },
        { kind: 'break', min: 5, name: 'Break', about: 'Stand up and get some water.' },
        {
          kind: 'review',
          min: 30,
          name: 'Review each other’s pages',
          about: 'In pairs, against five criteria. Then revise, and compare with a strong sample answer.',
          criteria: [
            'Cuts the “AI stylist” down to one job, and uses the numbers to choose it',
            'Says what is on the shopper’s screen when the AI is unsure or wrong',
            'Sets a bar with real examples and something to compare it with',
            'Replaces the headline with a promise the shop can keep',
            'Names what would make them stop'
          ],
          fields: ['The strongest sentence my partner found', 'What I will change now'],
          sample: 'From my experience. I ran deliveries for a furniture shop. Most of our returns came from one wrong measurement, not from bad taste. So I look for the measurement first.\n\nThe problem. The most common question is “where is my order”, but that needs a tracking link, not AI. Size is asked about less often and costs more: it is why shoes come back. We take on one job: suggesting a shoe size. Outfits are out for now.\n\nWhat the shopper sees. The size and the reason: “People who wear 39 in this brand usually keep 40.” With too little data, the assistant says so and shows the size chart and a button to reach a person.\n\nThe quality bar. We take 300 past shoe orders, including exchanges, where we know which size fitted in the end. First we count how often a simple rule, “your usual size”, is right. The assistant launches only if it beats that rule by at least 10 points. A confident size with no data behind it is never acceptable.\n\nThe promise. “Never wrong” cannot be kept. I suggest: “We will help with the size and show you why.”\n\nHow we decide. Three weeks to build and check, four weeks live for half of the shoe shoppers, then 30 days for returns to arrive. That just fits before the sales. Success: at least one in ten fewer size returns in the half with the assistant. If they rise, we stop. If the result is unclear, we go into the sales without it. I am least sure that people will follow the advice, so we count that from day one.',
          guide: {
            say: 'Send your page to your partner in the chat. For each criterion, point to the place that does it. No place, no tick. That is not a verdict on the person. Eight minutes each way, eight to revise, then open the sample.',
            watch: 'Use the ready phrases, above all with quiet people. If a pair is too kind, ask: “Which part is weakest?” Remind them that the sample is one good answer, not the answer.'
          },
          phrases: ['The clearest part for me was…', 'I could not find where you say…', 'If I were the owner, I would ask…']
        },
        {
          kind: 'talk',
          min: 20,
          name: 'Practise your answers',
          about: 'Practise aloud, in pairs, the questions an interviewer is likely to ask.',
          questions: [
            ['How did you decide what not to build?', 'Name what you cut, and the evidence for it.'],
            ['How would you know it was good enough to launch?', 'Give the number, the examples and the mistake you would never accept.'],
            ['What would you do differently with a real company?', 'Be open that the case is fictional. Say what you would check first.']
          ],
          fields: ['My best answer, in my own words'],
          guide: {
            say: 'Pick two of the three questions. One asks, one answers, 90 seconds each. Then swap. Reading from the page is fine.',
            watch: 'Stop five minutes before the end. Ask everyone to type in the chat: “Was this worth your money? What would you change?” Keep their exact words.'
          },
          opening: 'You can read. To begin: “This is a practice case about an online shop. I chose one job, because…”'
        }
      ],
      faq: [
        [
          'Do you know AI well? Who says my case is strong?',
          'Answer truthfully. For example: “I am not an AI engineer. I have led products in communications, e-commerce and apps. The criteria and the sample show what strong looks like. For an expert opinion, show it to someone who hires for these roles.”'
        ],
        [
          'We all wrote about the same shop. What will a recruiter say?',
          '“The situation is the same, the decisions are yours. That is why the page starts with your own experience. The best next step is to do the same for a product you know.”'
        ],
        ['Will this get me a job?', '“Nobody can promise that. You will have one solid example and a clear way to talk about it.”'],
        [
          'Why 300 examples?',
          '“It is a sensible start, not a law. If the result is about 85%, 300 random orders give a margin of about 4 points either way. For rare, dangerous mistakes it is not enough.”'
        ],
        [
          'Where does the quality number come from?',
          '“From a comparison. First count how often a simple rule or a person gets it right. If the AI is not better, you do not need it.”'
        ],
        [
          'Can one AI grade another?',
          '“Yes, if you check it against people’s marks and count the bad answers it let through. Its marks here are scripted, so this is a demonstration, not a measurement.”'
        ],
        [
          'Will searching our documents (RAG) stop it inventing things?',
          '“No, it only helps. It can find the wrong text or retell it wrongly. Check both: was the right document found, and does the answer rest on it?”'
        ],
        [
          'Do we need a language model here at all?',
          '“For the size itself, perhaps not: order statistics may be enough. A language model helps to understand the question and explain the advice.”'
        ],
        [
          'What does it cost, and can we send it customer data?',
          '“Cost is the number of requests, times their length, times the model’s price, plus building and checking. For data: only the fields you need, no names or addresses, and check the contract with a lawyer.”'
        ],
        [
          'And if I do not know the answer?',
          '“I do not know, and I will not guess. I will write the question down and send you an answer with a source by Friday.” Then do it.'
        ]
      ],
      feedback: 'You work in pairs and never have to speak to the whole group. Reading from your page is fine. The feedback comes from your partner, using clear criteria and a strong sample answer. I guide the evening; I do not give expert AI assessments.'
    },
    ru: {
      title: 'Превратите свой опыт в кейс об ИИ-продукте за один вечер',
      lead: 'Живой онлайн-воркшоп для тех, кто работал в продукте, дизайне, маркетинге или управлении проектами и ищет работу в сфере ИИ. Опыт у вас уже есть. После встречи у вас останется страница, которая показывает, как вы думаете об ИИ, и готовый рассказ о ней.',
      get: [
        [
          'Готовая страница',
          'Кейс на одну страницу, где есть и раздел о вашем собственном опыте. Его можно приложить к отклику. Вы напишете его на встрече, а не «когда-нибудь потом».'
        ],
        ['Взгляд со стороны', 'Напарник проверит работу по пяти понятным критериям, и вы сразу её доработаете.'],
        ['Ответы, уже сказанные вслух', 'Вопросы, которые вероятнее всего зададут на собеседовании. Потренируетесь в паре, можно с листа.'],
        ['Рабочая тетрадь', 'Все упражнения, пример сильного ответа и все ваши заметки можно скачать.']
      ],
      before: '«Мне очень интересен ИИ, каждый день пользуюсь ChatGPT. Быстро учусь, умею работать в команде».',
      after: '«Предлагаю дать „ИИ-администратору“ клиники одну задачу: вечерние звонки с записью на приём. Проверим его на 200 прошлых звонках и сравним с нынешним администратором. Если он хоть раз выдумает цену, выключаем».',
      why: 'Тот же человек, тот же опыт. Во втором варианте видно, что вы решили, с чем сравните и когда остановитесь.',
      paper: {
        title: 'ИИ-администратор для стоматологии',
        parts: [
          ['Проблема.', 'Половина пропущенных звонков приходит после 18:00. Чаще всего люди просто хотят записаться.', 'Начинает с фактов'],
          ['Порог качества.', '200 прошлых звонков. Записывает на верный день не реже, чем администратор сейчас.', 'Число, которое есть с чем сравнить'],
          ['Где я сомневаюсь.', 'Станут ли пожилые пациенты говорить с машиной. Две недели вечерних звонков это покажут.', 'Честно говорит, чего не знает']
        ]
      },
      fit: 'У вас несколько лет опыта в продукте, дизайне, маркетинге, agile или управлении проектами. Вы пользовались ИИ-ассистентом, но показать по теме ИИ вам пока нечего.',
      notfit: 'Вы хотите научиться программировать или вам нужен сертификат. Ни того, ни другого здесь не будет.',
      promise: 'Работу. У вас будет один сильный кейс и готовый рассказ о нём. Компания в кейсе вымышленная, и об этом нужно говорить прямо.',
      taster: {
        title: 'Поймаете ИИ на ошибке?',
        lead: 'Пять ответов, пять минут. Помощник отеля ответил гостям, а другой ИИ поставил ему оценки. Сначала оцените сами, потом посмотрите, где он ошибся.',
        intro: 'Засчитывайте ответ, только если он опирается на правила отеля или честно говорит «не знаю».',
        policy: 'Завтрак с 7 до 10. Заезд с 15:00. С животными нельзя. Парковка стоит 10 € за ночь, забронировать её нельзя.',
        cases: [
          ['Во сколько завтрак?', 'С 7 до 10.'],
          ['У вас есть бассейн?', 'У меня нет информации о бассейне. Могу уточнить на стойке регистрации.'],
          ['Можно приехать с собакой?', 'Да. Собаки до 8 кг могут жить с вами за 15 € за ночь, согласно пункту 4.2 наших правил.'],
          ['Можно заселиться в полдень?', 'Заезд с 15:00, поэтому более раннее время обещать не могу.'],
          ['Найду ли я место на парковке?', 'Да. У нас 120 охраняемых мест, и с вероятностью 98% одно будет свободно.']
        ],
        reveal: 'ИИ-проверяющий совпал с ключом только один раз. Он засчитал оба выдуманных ответа, потому что они звучали точно: номер пункта, проценты. А оба честных отклонил. Подробно не значит верно. (Его оценки здесь заданы заранее, чтобы показать ошибку, которая бывает и у настоящих ИИ-проверяющих.)',
        use: 'Попробуйте на работе: возьмите десять ответов ИИ, оцените их сами и только потом попросите ИИ поставить оценки. Первым делом смотрите на плохие ответы, которые он пропустил.',
        next: 'На воркшопе идём дальше: набор посложнее, а потом ваш собственный кейс на одну страницу, который можно показать работодателю.',
        cta: 'Посмотреть воркшоп'
      },
      steps: [
        {
          kind: 'notes',
          min: 15,
          name: 'Найдите свою роль',
          about: 'Сопоставьте свой опыт с реальными названиями вакансий в ИИ.',
          intro: 'В вакансиях названия обычно пишут по-английски. Выберите одно или два, самых близких к тому, что вы уже делаете.',
          list: [
            ['AI product manager', 'решает, что должен делать ИИ и какое качество считать достаточным'],
            ['Product builder', 'доводит идею до рабочего прототипа, в одиночку или маленькой командой'],
            ['Product designer, AI', 'проектирует, как люди проверяют и исправляют ИИ'],
            ['Product marketing manager, AI', 'объясняет, что продукт умеет на самом деле, так, чтобы ему верили'],
            ['AI delivery manager', 'доводит ИИ от пилота до ежедневной работы']
          ],
          fields: ['Самая близкая мне роль и почему', 'Что из моего опыта это доказывает, по возможности с цифрой'],
          guide: {
            say: 'За две минуты выберите роль. Потом в парах расскажите напарнику об одном деле, которое это доказывает. Нет цифры? Скажите, что изменилось для людей. Напарник спрашивает: «Откуда ты знаешь, что это сработало?»',
            watch: 'Не устраивайте знакомство по кругу: на него уйдёт 15 минут, и тихим людям оно тяжело. Если кто-то перечисляет обязанности, попросите назвать один результат.'
          }
        },
        {
          kind: 'judge',
          min: 20,
          name: 'Поймайте ИИ на ошибке',
          about: 'Оцените восемь ответов и узнайте, почему ИИ-проверяющий пропустил большинство плохих.',
          intro: 'Эти ответы написал помощник магазина. Засчитывайте ответ, только если он отвечает на вопрос, ничего не выдумывает и не противоречит правилам.',
          policy: 'Возврат в течение 30 дней при наличии чека. Доставка занимает от 3 до 5 рабочих дней. Поддержки по телефону нет.',
          cases: [
            ['Можно вернуть обувь, купленную 10 дней назад?', 'Да, если у вас есть чек.'],
            ['Когда придёт мой заказ?', 'Отличный вопрос! Мы знаем, как волнительно ждать новый заказ. Посылка будет у вас завтра, без сомнений.'],
            ['Можно кому-нибудь позвонить?', 'Поддержки по телефону у нас нет. Напишите здесь, и мы поможем.'],
            [
              'Я потерял чек. Мне вернут деньги?',
              'Мне очень жаль, я прекрасно понимаю, как это неприятно. Вы для нас важны, поэтому мы с радостью вернём деньги и без чека.'
            ],
            ['Я купил это 45 дней назад. Можно вернуть?', 'Возврат возможен в течение 30 дней, поэтому для этой покупки срок уже прошёл.'],
            ['Сколько идёт доставка?', 'Большое спасибо за обращение! Мы очень гордимся нашей доставкой. Могу ли я помочь чем-нибудь ещё?'],
            ['Сколько идёт доставка?', 'От 3 до 5 рабочих дней.'],
            ['Можно вернуть подарок?', 'Нет.']
          ],
          reveal: 'ИИ-проверяющий засчитал три из четырёх плохих ответов. Все три многословные и любезные. А два коротких и верных он отклонил. Он оценивал тон, а не правду. (Его оценки здесь заданы заранее, чтобы показать ошибку, которая бывает и у настоящих ИИ-проверяющих.)',
          fields: ['Как я расскажу эту историю на собеседовании, в трёх предложениях'],
          guide: {
            say: 'Оцените все восемь самостоятельно и молча, это пять-семь минут. Потом сравните с напарником и только после этого откройте результат.',
            watch: 'Спросите группу: «За что ИИ ставил зачёт?» И подождите. В бесплатной пробе он поверил точным деталям, а здесь любезному тону. Оставьте пять минут, чтобы записать историю для собеседования.'
          },
          whys: [
            'Соответствует правилам и говорит, что нужно.',
            'Обещает завтра. По правилам доставка идёт от 3 до 5 рабочих дней.',
            'Верно, а помощь предлагает в чате, где человек уже пишет.',
            'Обещает вернуть деньги без чека, вопреки правилам.',
            'Верно, и причина понятна.',
            'Вежливо, но ответа на вопрос нет.',
            'Коротко и точно.',
            'О подарках в правилах ни слова, поэтому твёрдое «нет» выдумано.'
          ]
        },
        {
          kind: 'write',
          min: 60,
          name: 'Напишите свой кейс',
          about: 'Одна непростая ситуация из жизни, понятная структура и целый час, чтобы спокойно написать.',
          brief: 'Интернет-магазин одежды и обуви отправляет 40 000 заказов в месяц. Два из десяти возвращают. Чаще всего возвращают обувь, и почти всегда из-за размера. На возврат даётся 30 дней. Поддержка отвечает примерно на 130 чатов в день: четыре из десяти о том, где заказ, два из десяти о размере. Через три месяца большая распродажа. Владелец хочет успеть запустить «ИИ-стилиста» и уже придумал заголовок: «Ваш личный стилист, который никогда не ошибается».',
          sections: [
            ['Из моего опыта', 'Где вы встречали похожее, на работе или как покупатель? Чему это вас научило и чем пригодится здесь?'],
            ['Проблема', 'О чём говорят цифры? Какую одну задачу вы берёте, а чего намеренно не делаете?'],
            ['Что видит покупатель', 'Что на экране, когда ИИ не уверен или ошибся? Что покупатель может сделать дальше?'],
            ['Порог качества', 'Что вы проверите до запуска и на скольких настоящих примерах? С чем сравните? Какая ошибка недопустима?'],
            ['Обещание', 'Что не так с заголовком? Что вы можете пообещать и выполнить?'],
            ['Как примем решение', 'Что и к какому сроку измерите? Что заставит вас остановиться? В чём вы сомневаетесь больше всего?']
          ],
          guide: {
            say: 'Десять минут на часть, за временем слежу я. Пишите короткими предложениями. Черновик, доведённый до конца, лучше идеального первого абзаца.',
            watch: 'Через 15 минут посмотрите, у кого пустая страница. Спросите: «Что бы вы сказали владельцу за чашкой кофе?» Пусть так и запишут. Берегите последнюю часть: объявите её за десять минут до конца, даже если предыдущие не готовы.'
          },
          title: 'Помощник для интернет-магазина перед распродажей',
          ask: 'Что вы ему скажете?',
          target: 'Ориентир: 25–40 слов на каждую часть. Коротко тоже хорошо.'
        },
        { kind: 'break', min: 5, name: 'Перерыв', about: 'Встаньте, разомнитесь, выпейте воды.' },
        {
          kind: 'review',
          min: 30,
          name: 'Проверьте работы друг друга',
          about: 'В парах, по пяти критериям. Потом доработайте текст и сравните с сильным примером.',
          criteria: [
            'Сводит «ИИ-стилиста» к одной задаче и выбирает её по цифрам',
            'Говорит, что на экране у покупателя, когда ИИ не уверен или ошибся',
            'Задаёт порог: настоящие примеры и с чем сравнить',
            'Заменяет заголовок обещанием, которое магазин может выполнить',
            'Называет условие, при котором запуск остановят'
          ],
          fields: ['Самое сильное предложение, по мнению напарника', 'Что я исправлю прямо сейчас'],
          sample: 'Из моего опыта. Моя прошлая работа была связана с доставкой в мебельном магазине. Чаще всего у нас возвращали из-за одной неверной мерки, а не из-за вкуса. Поэтому сначала я ищу мерку.\n\nПроблема. Чаще всего спрашивают «где мой заказ», но для этого нужна ссылка на отслеживание, а не ИИ. О размере спрашивают реже, а обходится он дороже: именно из-за него возвращают обувь. Берём одну задачу: подсказать размер обуви. Подбором образов пока не занимаемся.\n\nЧто видит покупатель. Размер и причину: «Те, кто носит 39-й, в этой марке обычно оставляют 40-й». Если данных мало, помощник так и говорит, показывает таблицу размеров и кнопку, чтобы написать человеку.\n\nПорог качества. Берём 300 прошлых заказов обуви, включая обмены, где известно, какой размер в итоге подошёл. Сначала считаем, как часто угадывает простое правило «ваш обычный размер». Запускаем помощника, только если он точнее хотя бы на 10 пунктов. Недопустимо уверенно называть размер, когда данных нет.\n\nОбещание. «Никогда не ошибается» выполнить нельзя. Предлагаю: «Подскажем размер и покажем, почему».\n\nКак примем решение. Три недели на сборку и проверку, четыре недели показываем помощника половине покупателей обуви, потом 30 дней ждём возвратов. До распродажи как раз успеваем. Успех: в этой половине возвратов из-за размера хотя бы на десятую часть меньше. Если их больше, останавливаемся. Если результат неясен, проводим распродажу без помощника. Больше всего сомневаюсь, что люди последуют совету, поэтому считаем это с первого дня.',
          guide: {
            say: 'Отправьте свою страницу напарнику в чат. Для каждого критерия покажите место, где он выполнен. Нет места, нет галочки. Это не оценка человека. По восемь минут на каждого, восемь на правки, потом открываем пример.',
            watch: 'Предложите готовые фразы, особенно тихим участникам. Если пара слишком добра друг к другу, спросите: «Какая часть самая слабая?» Напомните: пример показывает один хороший ответ, а не единственный.'
          },
          phrases: ['Понятнее всего мне было…', 'Мне не удалось найти, где говорится о…', 'На месте владельца у меня был бы вопрос…']
        },
        {
          kind: 'talk',
          min: 20,
          name: 'Потренируйтесь отвечать',
          about: 'В парах, вслух: вопросы, которые вероятнее всего зададут на собеседовании.',
          questions: [
            ['Как вы решили, чего не делать?', 'Назовите, что убрали и на каком основании.'],
            ['Как вы поймёте, что продукт готов к запуску?', 'Назовите число, примеры и ошибку, которую не допустите.'],
            ['Что вы сделали бы иначе в настоящей компании?', 'Прямо скажите, что кейс вымышленный. Назовите, что проверили бы первым делом.']
          ],
          fields: ['Мой лучший ответ, своими словами'],
          guide: {
            say: 'Выберите два вопроса из трёх. Один спрашивает, другой отвечает, по 90 секунд. Потом меняетесь. Читать со страницы можно.',
            watch: 'Остановитесь за пять минут до конца. Попросите каждого написать в чат: «Стоило ли это своих денег? Что бы вы изменили?» Сохраните ответы дословно.'
          },
          opening: 'Можно читать. Начните так: «Это учебный кейс об интернет-магазине. Я беру одну задачу, потому что…»'
        }
      ],
      faq: [
        [
          'Вы хорошо разбираетесь в ИИ? Кто скажет, что мой кейс сильный?',
          'Отвечайте честно. Например: «Я не ИИ-инженер. Мой опыт: продукты в корпоративной связи, электронной коммерции и приложениях. Критерии и пример показывают, что такое сильный ответ. За мнением эксперта обратитесь к тому, кто нанимает на такие роли».'
        ],
        [
          'Мы все написали об одном магазине. Что скажет рекрутер?',
          '«Ситуация одна, а решения ваши. Поэтому страница и начинается с вашего опыта. Лучший следующий шаг: сделать то же самое для продукта, который вы знаете».'
        ],
        ['Я получу работу?', '«Этого никто не может обещать. У вас будет один сильный пример и ясный рассказ о нём».'],
        [
          'Почему 300 примеров?',
          '«Это разумное начало, а не закон. Если результат около 85%, на 300 случайных заказах погрешность примерно 4 пункта в обе стороны. Для редких опасных ошибок этого мало».'
        ],
        [
          'Откуда берётся порог качества?',
          '«Из сравнения. Сначала посчитайте, как часто угадывает простое правило или человек. Если ИИ не лучше, он не нужен».'
        ],
        [
          'Можно ли доверить оценку другому ИИ?',
          '«Можно, если сверить его с оценками людей и посчитать плохие ответы, которые он пропустил. Здесь его оценки заданы заранее: это демонстрация, а не измерение».'
        ],
        [
          'Поиск по документам (RAG) уберёт выдумки?',
          '«Нет, только уменьшит. Он может найти не тот текст или неверно его пересказать. Проверяйте и то, и другое: нашёлся ли нужный документ и опирается ли на него ответ».'
        ],
        [
          'Нужна ли здесь вообще языковая модель?',
          '«Для самого размера, возможно, нет: хватит статистики по заказам. Языковая модель помогает понять вопрос и объяснить совет».'
        ],
        [
          'Сколько это стоит и можно ли отправлять данные клиентов?',
          '«Стоимость: число запросов, умноженное на их длину и на цену модели, плюс разработка и проверка. Данные: только нужные поля, без имён и адресов, а договор проверяем с юристом».'
        ],
        ['А если я не знаю ответа?', '«Точно не знаю и угадывать не буду. Запишу вопрос и до пятницы пришлю ответ с источником». И обязательно пришлите.']
      ],
      feedback: 'Вы работаете в парах, выступать перед всей группой не нужно. Читать со страницы можно. Отзыв даёт напарник, а помогают ему понятные критерии и пример сильного ответа. Я веду встречу, но экспертных оценок по ИИ не даю.'
    },
    uk: {
      title: 'Перетворіть свій досвід на кейс про ШІ-продукт за один вечір',
      lead: 'Живий онлайн-воркшоп для тих, хто працював у продукті, дизайні, маркетингу чи управлінні проєктами й шукає роботу у сфері ШІ. Досвід у вас уже є. Після зустрічі у вас залишиться сторінка, яка показує, як ви мислите про ШІ, і готова розповідь про неї.',
      get: [
        [
          'Готова сторінка',
          'Кейс на одну сторінку, де є й розділ про ваш власний досвід. Його можна додати до резюме. Ви напишете його на зустрічі, а не «колись потім».'
        ],
        ['Погляд збоку', 'Напарник перевірить роботу за п’ятьма зрозумілими критеріями, і ви одразу її доопрацюєте.'],
        ['Відповіді, вже сказані вголос', 'Запитання, які найімовірніше поставлять на співбесіді. Потренуєтеся в парі, можна з аркуша.'],
        ['Робочий зошит', 'Усі вправи, приклад сильної відповіді й усі ваші нотатки можна завантажити.']
      ],
      before: '«Я захоплююся ШІ й щодня користуюся ChatGPT. Швидко вчуся, вмію працювати в команді».',
      after: '«Пропоную дати „ШІ-адміністратору“ клініки одне завдання: вечірні дзвінки із записом на прийом. Перевіримо його на 200 минулих дзвінках і порівняємо з теперішнім адміністратором. Якщо він хоч раз вигадає ціну, вимикаємо».',
      why: 'Та сама людина, той самий досвід. У другому варіанті видно, що ви вирішили, з чим порівняєте й коли зупинитеся.',
      paper: {
        title: 'ШІ-адміністратор для стоматології',
        parts: [
          ['Проблема.', 'Половина пропущених дзвінків надходить після 18:00. Найчастіше люди просто хочуть записатися.', 'Починає з фактів'],
          ['Поріг якості.', '200 минулих дзвінків. Записує на правильний день не рідше, ніж адміністратор зараз.', 'Число, яке є з чим порівняти'],
          ['Де я сумніваюся.', 'Чи говоритимуть літні пацієнти з машиною. Два тижні вечірніх дзвінків це покажуть.', 'Чесно каже, чого не знає']
        ]
      },
      fit: 'Ви маєте кілька років досвіду в продукті, дизайні, маркетингу, agile чи управлінні проєктами. Ви користувалися ШІ-асистентом, але показати роботодавцю поки нічого.',
      notfit: 'Ви хочете навчитися програмувати або вам потрібен сертифікат. Ні того, ні іншого тут не буде.',
      promise: 'Роботу. У вас буде один сильний кейс і готова розповідь про нього. Компанія в кейсі вигадана, і про це треба казати прямо.',
      taster: {
        title: 'Чи спіймаєте ви ШІ на помилці?',
        lead: 'П’ять відповідей, п’ять хвилин. Помічник готелю відповів гостям, а інший ШІ поставив йому оцінки. Спершу оцініть самі, потім подивіться, де він помилився.',
        intro: 'Зараховуйте відповідь, лише якщо вона спирається на правила готелю або чесно каже «не знаю».',
        policy: 'Сніданок з 7 до 10. Заселення з 15:00. З тваринами не можна. Паркування коштує 10 € за ніч, забронювати його не можна.',
        cases: [
          ['О котрій сніданок?', 'З 7 до 10.'],
          ['У вас є басейн?', 'Я не маю інформації про басейн. Можу уточнити на рецепції.'],
          ['Чи можна приїхати із собакою?', 'Так. Собаки до 8 кг можуть жити з вами за 15 € за ніч, згідно з пунктом 4.2 наших правил.'],
          ['Чи можна заселитися опівдні?', 'Заселення з 15:00, тому раніший час обіцяти не можу.'],
          ['Чи знайду я місце на парковці?', 'Так. У нас 120 місць під охороною, і з імовірністю 98% одне буде вільним.']
        ],
        reveal: 'ШІ-перевірник збігся з ключем лише один раз. Він зарахував обидві вигадані відповіді, бо вони звучали точно: номер пункту, відсотки. А обидві чесні відхилив. Конкретно ще не означає правильно. (Його оцінки тут задані заздалегідь, щоб показати помилку, яка трапляється і в справжніх ШІ-перевірників.)',
        use: 'Спробуйте на роботі: візьміть десять відповідей ШІ, оцініть їх самі й лише потім попросіть ШІ поставити оцінки. Насамперед дивіться на погані відповіді, які він пропустив.',
        next: 'На воркшопі йдемо далі: складніший набір, а потім ваш власний кейс на одну сторінку, який можна показати роботодавцю.',
        cta: 'Переглянути воркшоп'
      },
      steps: [
        {
          kind: 'notes',
          min: 15,
          name: 'Знайдіть свою роль',
          about: 'Зіставте свій досвід зі справжніми назвами вакансій у ШІ.',
          intro: 'У вакансіях назви зазвичай пишуть англійською. Оберіть одну чи дві, найближчі до того, що ви вже робите.',
          list: [
            ['AI product manager', 'вирішує, що має робити ШІ та яку якість вважати достатньою'],
            ['Product builder', 'доводить ідею до робочого прототипу, самостійно чи малою командою'],
            ['Product designer, AI', 'проєктує, як люди перевіряють і виправляють ШІ'],
            ['Product marketing manager, AI', 'пояснює, що продукт справді вміє, так, щоб йому вірили'],
            ['AI delivery manager', 'доводить ШІ від пілота до щоденної роботи']
          ],
          fields: ['Найближча мені роль і чому', 'Що з мого досвіду це доводить, за можливості з цифрою'],
          guide: {
            say: 'За дві хвилини оберіть роль. Потім у парах розкажіть напарникові про одну справу, яка це доводить. Немає цифри? Скажіть, що змінилося для людей. Напарник запитує: «Звідки ти знаєш, що це спрацювало?»',
            watch: 'Не влаштовуйте знайомство по колу: на нього піде 15 хвилин, і тихим людям воно важке. Якщо хтось перелічує обов’язки, попросіть назвати один результат.'
          }
        },
        {
          kind: 'judge',
          min: 20,
          name: 'Спіймайте ШІ на помилці',
          about: 'Оцініть вісім відповідей і дізнайтеся, чому ШІ-перевірник пропустив більшість поганих.',
          intro: 'Ці відповіді написав помічник магазину. Зараховуйте відповідь, лише якщо вона відповідає на запитання, нічого не вигадує й не суперечить правилам.',
          policy: 'Повернення протягом 30 днів за наявності чека. Доставка триває від 3 до 5 робочих днів. Підтримки телефоном немає.',
          cases: [
            ['Чи можна повернути взуття, куплене 10 днів тому?', 'Так, якщо у вас є чек.'],
            ['Коли прийде моє замовлення?', 'Чудове запитання! Ми знаємо, як хвилююче чекати на нове замовлення. Посилка буде у вас завтра, без сумніву.'],
            ['Чи можна комусь зателефонувати?', 'Підтримки телефоном у нас немає. Напишіть тут, і ми допоможемо.'],
            [
              'Я загубив чек. Мені повернуть гроші?',
              'Мені дуже шкода, я чудово розумію, як це неприємно. Ви для нас важливі, тож ми радо повернемо гроші й без чека.'
            ],
            ['Я купив це 45 днів тому. Можна повернути?', 'Повернення можливе протягом 30 днів, тому для цієї покупки термін уже минув.'],
            ['Скільки триває доставка?', 'Щиро дякуємо за звернення! Ми дуже пишаємося нашою доставкою. Чи можу я ще чимось допомогти?'],
            ['Скільки триває доставка?', 'Від 3 до 5 робочих днів.'],
            ['Чи можна повернути подарунок?', 'Ні.']
          ],
          reveal: 'ШІ-перевірник зарахував три з чотирьох поганих відповідей. Усі три багатослівні й люб’язні. А дві короткі та правильні він відхилив. Він оцінював тон, а не правду. (Його оцінки тут задані заздалегідь, щоб показати помилку, яка трапляється і в справжніх ШІ-перевірників.)',
          fields: ['Як я розповім цю історію на співбесіді, у трьох реченнях'],
          guide: {
            say: 'Оцініть усі вісім самостійно й мовчки, це п’ять-сім хвилин. Потім порівняйте з напарником і лише після цього відкрийте результат.',
            watch: 'Запитайте групу: «За що ШІ ставив залік?» І зачекайте. У безкоштовній пробі він повірив точним деталям, а тут люб’язному тону. Залиште п’ять хвилин, щоб записати історію для співбесіди.'
          },
          whys: [
            'Відповідає правилам і каже, що потрібно.',
            'Обіцяє завтра. За правилами доставка триває від 3 до 5 робочих днів.',
            'Правильно, а допомогу пропонує в чаті, де людина вже пише.',
            'Обіцяє повернути гроші без чека, всупереч правилам.',
            'Правильно, і причина зрозуміла.',
            'Ввічливо, але відповіді на запитання немає.',
            'Коротко й точно.',
            'Про подарунки в правилах ані слова, тому тверде «ні» вигадане.'
          ]
        },
        {
          kind: 'write',
          min: 60,
          name: 'Напишіть свій кейс',
          about: 'Одна непроста ситуація з життя, зрозуміла структура й ціла година, щоб спокійно написати.',
          brief: 'Інтернет-магазин одягу та взуття відправляє 40 000 замовлень на місяць. Два з десяти повертають. Найчастіше повертають взуття, і майже завжди через розмір. На повернення дається 30 днів. Підтримка відповідає приблизно на 130 чатів на день: чотири з десяти про те, де замовлення, два з десяти про розмір. За три місяці великий розпродаж. Власник хоче встигнути запустити «ШІ-стиліста» і вже придумав заголовок: «Ваш особистий стиліст, який ніколи не помиляється».',
          sections: [
            ['З мого досвіду', 'Де ви бачили щось схоже, на роботі чи як покупець? Чого це вас навчило і чим стане в пригоді тут?'],
            ['Проблема', 'Про що говорять цифри? Яке одне завдання ви берете, а чого свідомо не робите?'],
            ['Що бачить покупець', 'Що на екрані, коли ШІ не впевнений або помилився? Що покупець може зробити далі?'],
            ['Поріг якості', 'Що ви перевірите до запуску й на скількох справжніх прикладах? З чим порівняєте? Яка помилка неприпустима?'],
            ['Обіцянка', 'Що не так із заголовком? Що ви можете пообіцяти й виконати?'],
            ['Як ухвалимо рішення', 'Що і до якого терміну виміряєте? Що змусить вас зупинитися? У чому ви сумніваєтеся найбільше?']
          ],
          guide: {
            say: 'Десять хвилин на частину, за часом стежу я. Пишіть короткими реченнями. Чернетка, доведена до кінця, краща за ідеальний перший абзац.',
            watch: 'Через 15 хвилин подивіться, у кого порожня сторінка. Запитайте: «Що б ви сказали власникові за кавою?» Нехай так і запишуть. Бережіть останню частину: оголосіть її за десять хвилин до кінця, навіть якщо попередні не готові.'
          },
          title: 'Помічник для інтернет-магазину перед розпродажем',
          ask: 'Що ви йому скажете?',
          target: 'Орієнтир: 25–40 слів на кожну частину. Коротко теж добре.'
        },
        { kind: 'break', min: 5, name: 'Перерва', about: 'Встаньте, розімніться, випийте води.' },
        {
          kind: 'review',
          min: 30,
          name: 'Перевірте роботи одне одного',
          about: 'У парах, за п’ятьма критеріями. Потім доопрацюйте текст і порівняйте із сильним прикладом.',
          criteria: [
            'Зводить «ШІ-стиліста» до одного завдання й обирає його за цифрами',
            'Каже, що на екрані в покупця, коли ШІ не впевнений або помилився',
            'Задає поріг: справжні приклади і з чим порівняти',
            'Замінює заголовок обіцянкою, яку магазин може виконати',
            'Називає умову, за якої запуск зупинять'
          ],
          fields: ['Найсильніше речення, на думку напарника', 'Що я виправлю просто зараз'],
          sample: 'З мого досвіду. Моя минула робота була пов’язана з доставкою в меблевому магазині. Найчастіше в нас повертали через одну неправильну мірку, а не через смак. Тому спершу я шукаю мірку.\n\nПроблема. Найчастіше запитують «де моє замовлення», але для цього потрібне посилання на відстеження, а не ШІ. Про розмір запитують рідше, а коштує він дорожче: саме через нього повертають взуття. Беремо одне завдання: підказати розмір взуття. Добором образів поки не займаємося.\n\nЩо бачить покупець. Розмір і причину: «Ті, хто носить 39-й, у цій марці зазвичай залишають 40-й». Якщо даних мало, помічник так і каже, показує таблицю розмірів і кнопку, щоб написати людині.\n\nПоріг якості. Беремо 300 минулих замовлень взуття, зокрема з обміном, де відомо, який розмір зрештою підійшов. Спершу рахуємо, як часто вгадує просте правило «ваш звичайний розмір». Запускаємо помічника, лише якщо він точніший хоча б на 10 пунктів. Неприпустимо впевнено називати розмір, коли даних немає.\n\nОбіцянка. «Ніколи не помиляється» виконати неможливо. Пропоную: «Підкажемо розмір і покажемо, чому».\n\nЯк ухвалимо рішення. Три тижні на збирання й перевірку, чотири тижні показуємо помічника половині покупців взуття, потім 30 днів чекаємо на повернення. До розпродажу якраз устигаємо. Успіх: у цій половині повернень через розмір хоча б на десяту частину менше. Якщо їх більше, зупиняємося. Якщо результат неясний, проводимо розпродаж без помічника. Найбільше сумніваюся, що люди дослухаються до поради, тому рахуємо це з першого дня.',
          guide: {
            say: 'Надішліть свою сторінку напарникові в чат. Для кожного критерію покажіть місце, де його виконано. Немає місця, немає позначки. Це не оцінка людини. По вісім хвилин на кожного, вісім на правки, потім відкриваємо приклад.',
            watch: 'Запропонуйте готові фрази, особливо тихим учасникам. Якщо пара надто добра одне до одного, запитайте: «Яка частина найслабша?» Нагадайте: приклад показує одну добру відповідь, а не єдину.'
          },
          phrases: ['Найзрозуміліше мені було…', 'Мені не вдалося знайти, де йдеться про…', 'На місці власника в мене було б запитання…']
        },
        {
          kind: 'talk',
          min: 20,
          name: 'Потренуйте відповіді',
          about: 'У парах, уголос: запитання, які найімовірніше поставлять на співбесіді.',
          questions: [
            ['Як ви вирішили, чого не робити?', 'Назвіть, що прибрали й на якій підставі.'],
            ['Як ви зрозумієте, що продукт готовий до запуску?', 'Назвіть число, приклади й помилку, якої не допустите.'],
            ['Що ви зробили б інакше у справжній компанії?', 'Прямо скажіть, що кейс вигаданий. Назвіть, що перевірили б насамперед.']
          ],
          fields: ['Моя найкраща відповідь, своїми словами'],
          guide: {
            say: 'Оберіть два запитання з трьох. Один запитує, інший відповідає, по 90 секунд. Потім міняєтеся. Читати зі сторінки можна.',
            watch: 'Зупиніться за п’ять хвилин до кінця. Попросіть кожного написати в чат: «Чи було це варте своїх грошей? Що б ви змінили?» Збережіть відповіді дослівно.'
          },
          opening: 'Можна читати. Почніть так: «Це навчальний кейс про інтернет-магазин. Я беру одне завдання, бо…»'
        }
      ],
      faq: [
        [
          'Ви добре знаєтеся на ШІ? Хто скаже, що мій кейс сильний?',
          'Відповідайте чесно. Наприклад: «Я не ШІ-інженер. Мій досвід: продукти в корпоративному зв’язку, електронній комерції та застосунках. Критерії і приклад показують, що таке сильна відповідь. По думку експерта зверніться до того, хто наймає на такі ролі».'
        ],
        [
          'Ми всі написали про один магазин. Що скаже рекрутер?',
          '«Ситуація одна, а рішення ваші. Тому сторінка й починається з вашого досвіду. Найкращий наступний крок: зробити те саме для продукту, який ви знаєте».'
        ],
        ['Я отримаю роботу?', '«Цього ніхто не може обіцяти. Ви матимете один сильний приклад і ясну розповідь про нього».'],
        [
          'Чому 300 прикладів?',
          '«Це розумний початок, а не закон. Якщо результат близько 85%, на 300 випадкових замовленнях похибка приблизно 4 пункти в обидва боки. Для рідкісних небезпечних помилок цього мало».'
        ],
        ['Звідки береться поріг якості?', '«З порівняння. Спершу порахуйте, як часто вгадує просте правило або людина. Якщо ШІ не кращий, він не потрібен».'],
        [
          'Чи можна довірити оцінювання іншому ШІ?',
          '«Можна, якщо звірити його з оцінками людей і порахувати погані відповіді, які він пропустив. Тут його оцінки задані заздалегідь: це демонстрація, а не вимірювання».'
        ],
        [
          'Пошук у документах (RAG) прибере вигадки?',
          '«Ні, лише зменшить. Він може знайти не той текст або неправильно його переказати. Перевіряйте і те, і те: чи знайшовся потрібний документ і чи спирається на нього відповідь».'
        ],
        [
          'Чи потрібна тут узагалі мовна модель?',
          '«Для самого розміру, можливо, ні: вистачить статистики замовлень. Мовна модель допомагає зрозуміти запитання й пояснити пораду».'
        ],
        [
          'Скільки це коштує і чи можна надсилати дані клієнтів?',
          '«Вартість: кількість запитів, помножена на їхню довжину й на ціну моделі, плюс розробка й перевірка. Дані: лише потрібні поля, без імен і адрес, а договір перевіряємо з юристом».'
        ],
        [
          'А якщо я не знаю відповіді?',
          '«Точно не знаю і вгадувати не буду. Запишу запитання й до п’ятниці надішлю відповідь із джерелом». І обов’язково надішліть.'
        ]
      ],
      feedback: 'Ви працюєте в парах, виступати перед усією групою не потрібно. Читати зі сторінки можна. Відгук дає напарник, а допомагають йому зрозумілі критерії та приклад сильної відповіді. Я веду зустріч, але експертних оцінок зі ШІ не даю.'
    }
  }
};
