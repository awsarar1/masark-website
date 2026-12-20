import { TreeDataMapper } from './KnowledgeTree/v3/Mapping/tree-data-mapper.js';
import { TreeLayoutEngine } from './KnowledgeTree/v3/Layout/tree-layout-engine.js';
import { TreeSceneRenderer } from './KnowledgeTree/v3/Rendering/tree-scene-renderer.js';
import { decorateLivingTree } from './KnowledgeTree/v3/Rendering/tree-living-design.js';
import { activeDemoLearner as learner, demoGroups, english, localize as t } from './school-demo-learners.js?v=1';

const preview = document.querySelector('[data-school-tree-preview]');
if (preview) initialize(preview);

function initialize(preview) {
    const units = [
        [demoGroups[0], [
            [t('استكشاف فكرة', 'Explore an idea'), t('تحديد الفكرة الرئيسة', 'Identify the main idea')],
            [t('استكشاف فكرة', 'Explore an idea'), t('شرح الفكرة بأمثلة', 'Explain an idea with examples')],
            [t('تأمّل ومراجعة', 'Reflect and review'), t('تلخيص ما تعلّمه', 'Summarise what was learned')]]],
        [demoGroups[1], [
            [t('تدريب موجّه', 'Guided practice'), t('تطبيق الفكرة في مثال', 'Apply the idea to an example')],
            [t('ممارسة مستقلة', 'Independent practice'), t('اختيار طريقة مناسبة', 'Choose an appropriate approach')]]],
        [demoGroups[2], [
            [t('مقارنة أمثلة', 'Compare examples'), t('تمييز أوجه الشبه والاختلاف', 'Identify similarities and differences')],
            [t('تفسير نتيجة', 'Interpret a result'), t('دعم الإجابة بدليل', 'Support an answer with evidence')]]],
        [demoGroups[3], [
            [t('عرض فكرة', 'Present an idea'), t('عرض الفكرة بوضوح', 'Communicate the idea clearly')]]]
    ];
    const scores = [[0, 0, 0, 0, 0, 0, 0, 0], [93, 61, 36, 69, 43, 0, 0, 0], [96, 88, 79, 93, 87, 91, 82, 80]];
    const svg = preview.querySelector('svg');
    const scene = svg.querySelector('g');
    const controls = preview.querySelector('[data-tree-controls]');
    const options = [...preview.querySelectorAll('[data-tree-phase]')];
    const play = preview.querySelector('[data-tree-play]');
    const outcomes = preview.querySelector('[data-tree-outcomes]');
    const result = preview.querySelector('[data-tree-status]');
    const skillName = result.querySelector('[data-tree-skill]');
    const skillContext = result.querySelector('[data-tree-skill-context]');
    const mastery = result.querySelector('[data-tree-score]');
    const percent = new Intl.NumberFormat(english ? 'en' : 'ar-KW', { style: 'percent' });
    const unitPicker = preview.querySelector('[data-tree-units]');
    const layout = new TreeLayoutEngine({ width: 2200, height: 1450 });
    const mapper = new TreeDataMapper({ skillsPerCluster: 2 });
    const renderer = new TreeSceneRenderer({ svg, scene });
    let phase = learner ? 2 : 1;
    let selected = 0;
    let currentSkills = [];
    let timer;

    if (learner) {
        const context = preview.querySelector('[data-learner-tree-context]');
        context.querySelector('strong').textContent = `${learner.name} · ${t('متوسط الإتقان', 'Average mastery')} ${percent.format(learner.average / 100)}`;
        context.hidden = false;
        const syncLanguageLinks = () => {
            document.querySelectorAll('.languages a[hreflang]').forEach(link => {
                const target = new URL(link.href);
                target.searchParams.set('learner', learner.id);
                target.hash = location.hash || '#knowledge-tree';
                link.href = target.href;
            });
        };
        syncLanguageLinks();
        window.addEventListener('hashchange', syncLanguageLinks);
    }

    units.forEach(([name], index) => unitPicker.add(new Option(name, String(index))));
    units.flatMap(([, skills]) => skills).forEach(([, name], index) => {
        outcomes.add(new Option(name, String(index)));
    });

    function showSelection() {
        const skill = currentSkills[selected];
        const unit = unitPicker.value;
        scene.querySelectorAll('[data-tree-unit]').forEach(node => {
            const muted = unit !== "" && node.dataset.treeUnit !== unit;
            node.classList.toggle('tree-preview-muted', muted);
            if (node.hasAttribute('data-outcome-index')) node.setAttribute('tabindex', muted ? '-1' : '0');
        });
        outcomes.value = String(selected);
        scene.querySelectorAll('[data-outcome-index]').forEach((node, index) => {
            node.setAttribute('aria-pressed', String(index === selected));
        });
        skillName.textContent = skill.title;
        skillContext.textContent = [skill.source.lessonTitle, skill.displayStage].filter(Boolean).join(' · ');
        mastery.textContent = skill.displayScore ? percent.format(skill.masteryPercent / 100) : t('لم يُقَس بعد', 'Not assessed yet');
    }

    function render(next, focusOutcome = false) {
        phase = next;
        let cursor = 0;
        const stageFactor = [0, 0.7, 1][phase];
        const tree = [{ title: learner?.name ?? t('رحلة التعلّم', 'Learning journey'),
            masteryPercent: learner
                ? Math.round(learner.average * stageFactor)
                : Math.round(scores[phase].reduce((sum, value) => sum + value, 0) / scores[phase].length),
            children: units.map(([title, skills], index) => {
                const lessons = [...new Set(skills.map(([lesson]) => lesson))]
                    .map((title, lessonIndex) => ({ title, id: index * 10 + lessonIndex + 1 }));
                const children = skills.map(([lessonTitle, title], skillIndex) => {
                    const id = ++cursor;
                    const offset = (skillIndex - (skills.length - 1) / 2) * (skills.length === 2 ? 8 : 4);
                    const masteryPercent = learner
                        ? Math.round((learner.scores[index] + offset) * stageFactor)
                        : scores[phase][id - 1];
                    const growthStatus = masteryPercent >= 85 ? 'Flourishing' : masteryPercent >= 60 ? 'Stable' :
                        masteryPercent >= 50 ? 'Growing' : masteryPercent >= 40 ? 'NeedsReview' :
                        masteryPercent > 0 ? 'Emerging' : 'NotStarted';
                    return { id, title, lessonTitle, lessonId: lessons.find(lesson => lesson.title === lessonTitle).id,
                        masteryPercent, intelligence: { growthStatus } };
                });
                const masteryPercent = Math.round(children.reduce((sum, outcome) => sum + outcome.masteryPercent, 0) / children.length);
                return { title, lessons, children, masteryPercent };
            })
        }];
        const model = mapper.map(tree);
        layout.calculate(model);
        const layers = renderer.render(model);
        decorateLivingTree(svg, layers, model);
        if (english) {
            layers.labels.querySelector('.svg-trunk-mastery').textContent = percent.format(model.subject.masteryPercent / 100);
            layers.labels.querySelectorAll('.svg-unit-mastery').forEach((label, index) => {
                label.textContent = percent.format(model.units[index].masteryPercent / 100);
            });
        }
        currentSkills = model.units.flatMap(unit => unit.skills);
        const groups = [layers.roots, layers.trunk, layers.primaryBranches, layers.lessons, layers.leaves, layers.labels];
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
        const unit = String(currentSkills[index].unitIndex);
        if (unitPicker.value !== '' && unitPicker.value !== unit) unitPicker.value = unit;
        showSelection();
    }

    options.forEach((button, index) => button.addEventListener('click', () => {
        cancelPlayback();
        render(index, false);
    }));
    unitPicker.addEventListener('change', () => {
        const index = currentSkills.findIndex(skill => String(skill.unitIndex) === unitPicker.value);
        if (index >= 0) selected = index;
        showSelection();
    });
    outcomes.addEventListener('change', () => selectOutcome(Number(outcomes.value)));
    svg.addEventListener('click', event => {
        const node = event.target.closest('[data-outcome-index]');
        if (!node) return;
        selectOutcome(Number(node.dataset.outcomeIndex));
        result.scrollIntoView({ block: 'nearest' });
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
