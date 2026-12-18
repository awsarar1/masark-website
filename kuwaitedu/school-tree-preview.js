import { TreeDataMapper } from './KnowledgeTree/v3/Mapping/tree-data-mapper.js';
import { TreeLayoutEngine } from './KnowledgeTree/v3/Layout/tree-layout-engine.js';
import { TreeSceneRenderer } from './KnowledgeTree/v3/Rendering/tree-scene-renderer.js';
import { decorateLivingTree } from './KnowledgeTree/v3/Rendering/tree-living-design.js';

const preview = document.querySelector('[data-school-tree-preview]');
if (preview) initialize(preview);

function initialize(preview) {
    const english = document.documentElement.lang === 'en';
    const t = (ar, en) => english ? en : ar;
    const units = [
        [t('القراءة والفهم', 'Reading comprehension'), [
            t('تحديد الفكرة الرئيسة', 'Identify the main idea'), t('الاستدلال بتفصيل من النص', 'Use a detail as evidence')]],
        [t('المفردات', 'Vocabulary'), [
            t('فهم معنى الكلمة من السياق', 'Infer word meaning from context'), t('استخدام كلمة في جملة', 'Use a word in a sentence')]],
        [t('التعبير', 'Expression'), [
            t('وصف مشهد من الدرس', 'Describe a scene'), t('إعادة سرد الأحداث', 'Retell the events')]]
    ];
    const scores = [[0, 0, 0, 0, 0, 0], [65, 26, 58, 0, 73, 45], [96, 83, 92, 88, 95, 79]];
    const svg = preview.querySelector('svg');
    const scene = svg.querySelector('g');
    const controls = preview.querySelector('[data-tree-controls]');
    const options = [...preview.querySelectorAll('[data-tree-phase]')];
    const play = preview.querySelector('[data-tree-play]');
    const outcomes = preview.querySelector('[data-tree-outcomes]');
    const live = preview.querySelector('[data-tree-status]');
    const layout = new TreeLayoutEngine({ width: 2200, height: 1450 });
    const mapper = new TreeDataMapper({ skillsPerCluster: 2 });
    const renderer = new TreeSceneRenderer({ svg, scene });
    let phase = 1;
    let selected = 0;
    let currentSkills = [];
    let timer;

    units.flatMap(([, skills]) => skills).forEach((name, index) => {
        outcomes.add(new Option(name, String(index)));
    });

    function showSelection() {
        const skill = currentSkills[selected];
        outcomes.value = String(selected);
        scene.querySelectorAll('[data-outcome-index]').forEach((node, index) => {
            node.setAttribute('aria-pressed', String(index === selected));
        });
        const score = skill.displayScore ? new Intl.NumberFormat(english ? 'en' : 'ar-KW', { style: 'percent' }).format(skill.masteryPercent / 100) : '';
        live.textContent = [skill.title, skill.displayStage, score].filter(Boolean).join(' · ');
    }

    function render(next, focusOutcome = false) {
        phase = next;
        const tree = [{ title: t('اللغة العربية', 'Arabic'), children: units.map(([title, skills], index) => {
            const lessonId = index + 1;
            return { title, lessons: [{ id: lessonId, title: t('سرّ الساحل', 'The Secret of the Coast') }],
                children: skills.map((name, skillIndex) => {
                    const id = index * 2 + skillIndex;
                    const masteryPercent = scores[phase][id];
                    const growthStatus = masteryPercent >= 85 ? 'Flourishing' : masteryPercent >= 50 ? 'Growing' :
                        masteryPercent > 0 ? 'Emerging' : 'NotStarted';
                    return { id: id + 1, title: name, lessonId, masteryPercent, intelligence: { growthStatus } };
                }) };
        }) }];
        const model = mapper.map(tree);
        layout.calculate(model);
        const layers = renderer.render(model);
        decorateLivingTree(svg, layers, model);
        currentSkills = model.units.flatMap(unit => unit.skills);
        const groups = [layers.roots, layers.trunk, layers.primaryBranches, layers.lessons, layers.leaves];
        const boxes = groups.filter(group => group.children.length).map(group => group.getBBox());
        const left = Math.min(...boxes.map(box => box.x)) - 70;
        const top = Math.min(...boxes.map(box => box.y)) - 65;
        const right = Math.max(...boxes.map(box => box.x + box.width)) + 70;
        const bottom = Math.max(...boxes.map(box => box.y + box.height)) + 95;
        svg.setAttribute('viewBox', [left, top, right - left, bottom - top].join(' '));
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        const nodes = [...scene.querySelectorAll('[data-outcome-index]')];
        nodes.forEach(node => {
            node.setAttribute('role', 'button');
            node.setAttribute('tabindex', '0');
        });
        options.forEach((option, index) => option.setAttribute('aria-pressed', String(index === phase)));
        showSelection();
        if (focusOutcome) nodes[selected]?.focus();
    }

    function cancelPlayback() {
        window.clearTimeout(timer);
        timer = undefined;
        play.textContent = t('شاهد النمو', 'Watch it grow');
        play.setAttribute('aria-pressed', 'false');
    }

    function selectOutcome(index) {
        selected = index;
        showSelection();
    }

    options.forEach((button, index) => button.addEventListener('click', () => {
        cancelPlayback();
        render(index, false);
    }));
    outcomes.addEventListener('change', () => selectOutcome(Number(outcomes.value)));
    svg.addEventListener('click', event => {
        const node = event.target.closest('[data-outcome-index]');
        if (node) selectOutcome(Number(node.dataset.outcomeIndex));
    });
    svg.addEventListener('keydown', event => {
        const node = event.target.closest('[data-outcome-index]');
        if (!node || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        selectOutcome(Number(node.dataset.outcomeIndex));
    });

    play.addEventListener('click', () => {
        if (timer !== undefined) {
            cancelPlayback();
            return;
        }
        const advance = step => {
            render(step, svg.contains(document.activeElement));
            if (step < scores.length - 1) {
                timer = window.setTimeout(() => advance(step + 1), 1350);
            } else {
                cancelPlayback();
            }
        };
        play.textContent = t('إيقاف العرض', 'Pause preview');
        play.setAttribute('aria-pressed', 'true');
        advance(0);
    });

    try {
        svg.hidden = false;
        svg.removeAttribute('hidden');
        render(phase);
        controls.hidden = false;
        preview.querySelector('.tree-preview-scene img').hidden = true;
        preview.dataset.treeReady = 'true';
    } catch (error) {
        svg.setAttribute('hidden', '');
        console.error('Unable to display the Knowledge Tree preview.', error);
    }
}
