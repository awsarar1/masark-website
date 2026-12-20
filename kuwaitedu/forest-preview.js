import { TreeDataMapper } from './KnowledgeTree/v3/Mapping/tree-data-mapper.js';
import { TreeLayoutEngine } from './KnowledgeTree/v3/Layout/tree-layout-engine.js';
import { TreeSceneRenderer } from './KnowledgeTree/v3/Rendering/tree-scene-renderer.js';
import { decorateLivingTree } from './KnowledgeTree/v3/Rendering/tree-living-design.js';

const forest = document.querySelector('[data-forest-trees]');
const detail = document.querySelector('[data-forest-detail]');
const english = document.documentElement.lang === 'en';
const t = (ar, en) => english ? en : ar;
const percent = new Intl.NumberFormat(english ? 'en' : 'ar-KW', { style: 'percent' });
const format = score => percent.format(score / 100);
const groups = [t('الفهم', 'Understanding'), t('التطبيق', 'Application'), t('التحليل', 'Analysis'), t('التعبير', 'Communication')];
const learners = [
    ['yousef', t('يوسف', 'Yousef'), [50, 45, 33, 24]],
    ['noura', t('نورة', 'Noura'), [96, 92, 88, 92]],
    ['mariam', t('مريم', 'Mariam'), [80, 74, 61, 69]],
    ['salem', t('سالم', 'Salem'), [64, 59, 45, 44]],
    ['layan', t('ليان', 'Layan'), [92, 85, 78, 77]]
].map(([id, name, scores]) => ({ id, name, scores, average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) }));
const mapper = new TreeDataMapper({ skillsPerCluster: 2 });
const layout = new TreeLayoutEngine({ width: 2200, height: 1450 });
const ns = 'http://www.w3.org/2000/svg';

function text(tag, contents) {
    const element = document.createElement(tag);
    element.textContent = contents;
    return element;
}

function drawTree(svg, learner) {
    const model = mapper.map([{
        title: learner.name, masteryPercent: learner.average,
        children: groups.map((title, index) => {
            const score = learner.scores[index];
            return { title, masteryPercent: score, children: [score + 4, score - 4].map((masteryPercent, n) => ({
                id: index * 2 + n + 1, title, masteryPercent,
                intelligence: { growthStatus: masteryPercent >= 85 ? 'Flourishing' : masteryPercent >= 65 ? 'Stable' : masteryPercent >= 50 ? 'Growing' : masteryPercent >= 35 ? 'NeedsReview' : 'Emerging' }
            })) };
        })
    }]);
    layout.calculate(model);
    const scene = svg.appendChild(document.createElementNS(ns, 'g'));
    const layers = new TreeSceneRenderer({ svg, scene }).render(model);
    decorateLivingTree(svg, layers, model);
    layers.labels.remove();
    const { x, y, width, height } = scene.getBBox();
    svg.setAttribute('viewBox', [x - 40, y - 40, width + 80, height + 80].join(' '));
    for (const node of svg.querySelectorAll('[id], [fill], [stroke], [clip-path]')) {
        if (node.id) node.id = `forest-${learner.id}-${node.id}`;
        for (const attribute of ['fill', 'stroke', 'clip-path']) {
            const value = node.getAttribute(attribute);
            if (value?.startsWith('url(#')) node.setAttribute(attribute, value.replace('url(#', `url(#forest-${learner.id}-`));
        }
    }
}

function select(learner, button) {
    forest.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    const heading = document.createElement('div');
    heading.className = 'forest-detail-heading';
    heading.append(text('h3', learner.name), text('p', `${t('متوسط الإتقان', 'Average mastery')} ${format(learner.average)}`));
    const skills = document.createElement('dl');
    skills.className = 'forest-skills';
    groups.forEach((name, index) => {
        const group = document.createElement('div');
        group.append(text('dt', name), text('dd', format(learner.scores[index])));
        skills.append(group);
    });
    detail.replaceChildren(heading, skills);
    detail.hidden = false;
}

for (const learner of learners) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'forest-tree';
    button.dataset.learner = learner.id;
    button.setAttribute('aria-pressed', 'false');
    button.style.setProperty('--tree-width', `${50 + learner.average * .5}%`);
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    button.append(svg, text('strong', learner.name), text('span', format(learner.average)));
    forest.append(button);
    drawTree(svg, learner);
    button.addEventListener('click', () => select(learner, button));
}
select(learners[1], forest.querySelector('[data-learner="noura"]'));
