const ar = document.documentElement.lang === 'ar';
const t = (arabic, english) => ar ? arabic : english;
const number = new Intl.NumberFormat(ar ? 'ar-KW' : 'en');
const format = value => number.format(value);

const items = [
  {
    term: t('الارتباط والسببية', 'Correlation and causation'),
    definition: t('قد يتغيّر عاملان معًا، لكن إثبات السبب يحتاج إلى دليل يستبعد التفسيرات الأخرى.', 'Two factors can change together. Evidence for causation must rule out other explanations.'),
    question: t('ارتفع عدد ساعات المراجعة ودرجات الاختبار معًا. ماذا يثبت ذلك وحده؟', 'Revision hours and test scores increased together. What does this alone establish?'),
    options: [
      t('أن المراجعة كانت السبب الوحيد', 'Revision was the only cause'),
      t('وجود ارتباط بين المراجعة والدرجات', 'Revision and scores were associated'),
      t('أن الدرجات الأعلى أدّت إلى زيادة المراجعة', 'Higher scores caused more revision')
    ],
    correct: 1,
    rationale: t('تغيّر العاملين معًا يدل على ارتباط. قد تؤثر عوامل أخرى، مثل المعرفة السابقة.', 'The two factors moved together. Other factors, such as prior knowledge, may also explain the result.'),
    written: t('ارتفعت ساعات المراجعة والدرجات معًا. لماذا لا يثبت ذلك أن المراجعة رفعت الدرجات؟ اقترح تفسيرًا بديلًا.', 'Revision hours and scores increased together. Why does this not prove that revision raised scores? Give an alternative explanation.'),
    rubric: t('درجة للتمييز بين الارتباط والسببية، ودرجة لتفسير بديل معقول مثل اختلاف المعرفة السابقة.', 'One mark for distinguishing association from causation and one for a plausible alternative, such as different levels of prior knowledge.')
  },
  {
    term: t('الاختبار العادل', 'A fair test'),
    definition: t('نغيّر العامل الذي نريد اختباره ونضبط العوامل الأخرى التي قد تؤثر في النتيجة.', 'Change the factor being tested and control other factors that could affect the result.'),
    question: t('لاختبار أثر الضوء في نمو النبات، أي خطة تعطي مقارنة عادلة؟', 'Which setup gives a fair comparison of how light affects plant growth?'),
    options: [
      t('تغيير الضوء والماء معًا', 'Change both light and water'),
      t('استخدام نباتات من نوعين مختلفين', 'Use two different species'),
      t('تغيير الضوء مع تثبيت الماء ونوع النبات', 'Change the light and keep water and species the same')
    ],
    correct: 2,
    rationale: t('عندما يتغيّر الضوء وحده، يمكن تفسير الفرق في النمو بدرجة أوضح.', 'Changing light alone makes differences in growth easier to interpret.'),
    written: t('صمّم مقارنة عادلة لاختبار أثر الضوء، واذكر عاملًا يجب تثبيته.', 'Design a fair comparison of the effect of light and name one factor to control.'),
    rubric: t('درجة لتغيير مقدار الضوء المقارن، ودرجة لتثبيت عامل مناسب مثل كمية الماء أو نوع النبات.', 'One mark for varying the light and one for controlling a relevant factor, such as water or plant species.')
  },
  {
    term: t('خط الأساس', 'Baseline'),
    definition: t('قياس قبل بدء النشاط نستخدمه للمقارنة مع القياس اللاحق.', 'A measurement taken before an activity that provides a point of comparison.'),
    question: t('ما القياس الذي يساعدك على معرفة مقدار التحسّن بعد التدريب؟', 'What measurement helps you assess how much performance improved after training?'),
    options: [
      t('قياس الأداء قبل التدريب', 'Performance before training'),
      t('عدد أسماء المشاركين', 'The number of participant names'),
      t('وقت انتهاء التدريب فقط', 'Only the time training ended')
    ],
    correct: 0,
    rationale: t('مقارنة الأداء قبل التدريب وبعده تبيّن مقدار التغيّر.', 'Comparing performance before and after training shows how much it changed.'),
    written: t('اذكر ما الذي ستقيسه قبل التدريب وبعده، ووضّح كيف تحسب التحسّن.', 'Say what you would measure before and after training, and explain how you would calculate improvement.'),
    rubric: t('درجة لاختيار مقياس واحد في المرتين، ودرجة لحساب الفرق بين القياس اللاحق والسابق.', 'One mark for using the same measure both times and one for calculating the difference.')
  }
];

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function action(label, onClick, primary = false) {
  const node = element('button', label, primary ? 'assistant-action' : '');
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function exercise(kind) {
  const wrapper = element('div', '', 'assistant-exercise');
  document.querySelector(`[data-assistant-example="${kind}"]`).append(wrapper);
  return wrapper;
}

function setupQuiz() {
  const area = exercise('quiz');
  const examples = items.slice(0, 2);
  let index = 0;
  let score = 0;

  function show(focus = false) {
    const item = examples[index];
    const heading = element('p', item?.question ?? t(
      `أنهيت الكويز. أجبت إجابة صحيحة عن ${format(score)} من ${format(examples.length)}.`,
      `Quiz complete. You answered ${format(score)} of ${format(examples.length)} correctly.`
    ));
    heading.tabIndex = -1;
    if (!item) {
      area.replaceChildren(heading, action(t('أعد المحاولة', 'Try again'), () => {
        index = 0;
        score = 0;
        show(true);
      }, true));
    } else {
      const step = element('p', t(`السؤال ${format(index + 1)} من ${format(examples.length)}`,
        `Question ${format(index + 1)} of ${format(examples.length)}`), 'assistant-step');
      const choices = element('div', '', 'assistant-quiz-options');
      const feedback = element('p', '', 'assistant-feedback');
      feedback.setAttribute('role', 'status');
      const next = action(index + 1 === examples.length ? t('اعرض نتيجتي', 'Show my score') : t('السؤال التالي', 'Next question'), () => {
        index++;
        show(true);
      }, true);
      next.hidden = true;
      let answered = false;
      item.options.forEach((option, choice) => choices.append(action(option, () => {
        if (answered) return;
        answered = true;
        const correct = choice === item.correct;
        if (correct) score++;
        choices.children[item.correct].dataset.result = 'correct';
        if (!correct) choices.children[choice].dataset.result = 'incorrect';
        for (const button of choices.children) button.setAttribute('aria-disabled', 'true');
        feedback.dataset.result = correct ? 'correct' : 'incorrect';
        feedback.textContent = correct ? `${t('إجابة صحيحة.', 'Correct.')} ${item.rationale}`
          : `${t('الإجابة الصحيحة هي', 'The correct answer is')} «${item.options[item.correct]}». ${item.rationale}`;
        next.hidden = false;
      })));
      area.replaceChildren(step, heading, choices, feedback, next);
    }
    if (focus) heading.focus({ preventScroll: true });
  }
  show();
}

function setupCards() {
  const area = exercise('cards');
  const step = element('p', '', 'assistant-step');
  const face = element('div', '', 'assistant-flashcard');
  const term = element('strong');
  const meaning = element('p');
  face.setAttribute('aria-live', 'polite');
  face.append(term, meaning);
  let index = 0;
  let flipped = false;
  const flip = action(t('أظهر الشرح', 'Reveal explanation'), () => {
    flipped = !flipped;
    render();
  }, true);
  const next = action(t('البطاقة التالية', 'Next card'), () => {
    index = (index + 1) % items.length;
    flipped = false;
    render();
  });
  const controls = element('div', '', 'assistant-card-actions');
  controls.append(flip, next);
  area.append(step, face, controls);

  function render() {
    step.textContent = t(`البطاقة ${format(index + 1)} من ${format(items.length)}`, `Card ${format(index + 1)} of ${format(items.length)}`);
    face.dataset.flipped = String(flipped);
    term.textContent = items[index].term;
    meaning.hidden = !flipped;
    meaning.textContent = flipped ? items[index].definition : '';
    flip.textContent = flipped ? t('أخفِ الشرح', 'Hide explanation') : t('أظهر الشرح', 'Reveal explanation');
  }
  render();
}

function picker(label, choices) {
  const wrapper = element('label', label);
  const select = element('select');
  choices.forEach(([value, name]) => select.append(new Option(name, value)));
  wrapper.append(select);
  return { wrapper, select };
}

function setupExam() {
  const area = exercise('exam');
  const controls = element('div', '', 'assistant-exam-settings');
  const type = picker(t('نوع الأسئلة', 'Question type'), [
    ['multiple', t('اختيار من متعدد', 'Multiple choice')], ['written', t('إجابة قصيرة', 'Short answer')]
  ]);
  const count = picker(t('عدد الأسئلة', 'Number of questions'), [['2', format(2)], ['3', format(3)]]);
  const result = element('div', '', 'assistant-exam-result');
  const status = element('p', '', 'assistant-step');
  status.setAttribute('role', 'status');
  controls.append(type.wrapper, count.wrapper, action(t('اعرض مسودة الاختبار', 'Preview exam draft'), render, true));
  area.append(element('p', t('موضوع المثال هو قراءة الأدلة. اختر نوع الأسئلة وعددها، ثم راجع المسودة ونموذج التصحيح.',
    'This sample covers interpreting evidence. Choose a question type and count, then review the draft and marking guide.')), controls, status, result);

  function render() {
    const written = type.select.value === 'written';
    const questions = items.slice(0, Number(count.select.value));
    const heading = element('h5', t('مسودة اختبار · قراءة الأدلة', 'Exam draft · Interpreting evidence'));
    const list = element('ol');
    const guide = element('details');
    const keys = element('ol');
    guide.append(element('summary', t('افتح نموذج التصحيح', 'Open marking guide')), keys);
    for (const item of questions) {
      const question = element('li', written ? item.written : item.question);
      if (!written) {
        const options = element('ul');
        options.append(...item.options.map(option => element('li', option)));
        question.append(options);
      }
      list.append(question);
      keys.append(element('li', written ? item.rubric : `${item.options[item.correct]}. ${item.rationale}`));
    }
    result.replaceChildren(heading, list, guide);
    const marks = format(questions.length * (written ? 2 : 1));
    status.textContent = t(`عدد الأسئلة ${format(questions.length)} · الدرجة الكلية ${marks}`, `${format(questions.length)} questions · ${marks} total marks`);
  }
}

setupQuiz();
setupCards();
setupExam();
