const ns = 'http://www.w3.org/2000/svg';

const stages = {
    flourishing: { ar: 'ناضجة', en: 'Ripe', colors: ['#ffe2a4', '#d76425', '#7c2424'] },
    stable: { ar: 'مستقرة', en: 'Stable', colors: ['#bde9af', '#60a83d', '#185b37'] },
    growing: { ar: 'في نمو', en: 'Growing', colors: ['#e0edab', '#87ac42', '#416b31'] },
    emerging: { ar: 'بداية النمو', en: 'Emerging', colors: ['#f1ebba', '#b3ba62', '#6b7940'] },
    'needs-review': { ar: 'تحتاج مراجعة', en: 'Needs review', colors: ['#fff1b3', '#e5a335', '#83500f'] },
    'needs-support': { ar: 'تحتاج دعمًا', en: 'Needs support', colors: ['#fbd6f3', '#ab6095', '#583658'] },
    'not-started': { ar: 'لم تبدأ', en: 'Not started', colors: ['#e1e8e0', '#aab8ab', '#61756a'] }
};

function append(parent, tag, attrs = {}) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.appendChild(node);
    return node;
}

function title(parent, value) {
    append(parent, 'title').textContent = value;
}

function gradient(defs, id, colors, radial = false) {
    const paint = append(defs, radial ? 'radialGradient' : 'linearGradient',
        radial ? { id, cx: '.34', cy: '.25', r: '.81' } : { id, x1: '0%', x2: '100%', y1: '10%', y2: '22%' });
    colors.forEach((color, index) => append(paint, 'stop', {
        offset: index / (colors.length - 1), 'stop-color': color
    }));
    return paint;
}

function growWood(layers, defs, trunk) {
    const trunkPath = layers.trunk.querySelector('path');
    if (!trunkPath) return;
    trunkPath.setAttribute('fill', 'url(#kt-bark)');
    const outline = append(defs, 'clipPath', { id: 'kt-wood-mask' });
    append(outline, 'path', { d: trunkPath.getAttribute('d') });
    const grain = append(layers.trunk, 'g', { 'clip-path': 'url(#kt-wood-mask)', 'aria-hidden': 'true' });
    for (let index = 0; index < 14; index++) {
        const x = trunk.bottomX + (index - 6.5) * 18;
        const y = trunk.topY - 30;
        append(grain, 'path', {
            d: `M ${x} ${y} C ${x - 35} ${y + 160} ${x + 34} ${y + 270} ${x - 4} ${trunk.bottomY + 12}`,
            fill: 'none', stroke: index % 2 ? '#2d1c14' : '#fae0a5',
            'stroke-width': 2 + index % 4, opacity: index % 2 ? '.29' : '.21'
        });
    }
    for (const name of ['primaryBranches', 'secondaryBranches', 'twigs']) {
        for (const branch of layers[name].children) {
            branch.setAttribute('stroke', 'url(#kt-branch)');
        }
    }
}

function renderLesson(lessons, lesson, skills, unit, index) {
    const { anchorX, anchorY } = unit.layout;
    const fallbackX = anchorX + (index % 2 ? -1 : 1) * (115 + Math.floor(index / 2) * 94);
    const fruitX = skills.reduce((sum, skill) => sum + skill.layout.x, 0) / (skills.length || 1);
    const x = skills.length ? fruitX + (anchorX - fruitX) * .47 : fallbackX;
    const y = skills.length ? Math.min(...skills.map(skill => skill.layout.y)) - 55 : anchorY - 80 + index % 3 * 35;
    const vitality = Math.max(0, ...skills.map(skill => skill.masteryPercent));
    const leaf = append(lessons, 'g', { transform: `translate(${x} ${y})`, class: 'kt-lesson-leaf', 'data-tree-unit': unit.index });
    title(leaf, lesson);
    append(leaf, 'path', { d: `M ${anchorX - x} ${anchorY - y} Q ${(anchorX - x) * .65} 82 -28 20`,
        fill: 'none', stroke: vitality >= 50 ? '#657c42' : '#998975', 'stroke-width': '8', 'stroke-linecap': 'round' });
    append(leaf, 'path', { d: 'M -31 14 Q -62 -25 42 -37 Q 47 31 -31 14 Z', fill: vitality >= 50 ? 'url(#kt-lesson)' : 'url(#kt-dormant-leaf)', stroke: vitality >= 50 ? '#316b49' : '#8c765f', 'stroke-width': '3' });
    append(leaf, 'path', { d: 'M -43 20 Q -5 -3 36 -29 M -17 7 L -22 -12 M 3 -3 L 18 1 M 14 -12 L 13 -25',
        fill: 'none', stroke: '#c6edaa', 'stroke-width': '2.5', 'stroke-linecap': 'round', opacity: '.75' });
    for (const skill of skills) {
        const dx = skill.layout.x - x;
        const dy = skill.layout.y - y;
        append(leaf, 'path', { d: `M -30 16 Q ${dx * .55} 24 ${dx} ${dy + 4}`,
            fill: 'none', stroke: '#42693c', 'stroke-width': '3.6', 'stroke-linecap': 'round' });
    }
    const name = [...lesson];
    append(leaf, 'text', { x: 0, y: -49, 'text-anchor': 'middle', class: 'kt-lesson-name' })
        .textContent = name.length > 25 ? name.slice(0, 24).join('') + '…' : lesson;
}

export function decorateLivingTree(svg, layers, renderModel) {
    const english = document.documentElement.lang.startsWith('en');
    svg.querySelector('#kt-living-defs')?.remove();
    const defs = append(svg, 'defs', { id: 'kt-living-defs' });
    gradient(defs, 'kt-bark', ['#322717', '#92724c', '#bea170', '#66482d', '#352616']);
    const branchPaint = gradient(defs, 'kt-branch', ['#795a3f', '#89674a', '#6f5239']);
    branchPaint.setAttribute('gradientUnits', 'userSpaceOnUse');
    branchPaint.setAttribute('x1', '440');
    branchPaint.setAttribute('x2', '1760');
    branchPaint.setAttribute('y1', '650');
    branchPaint.setAttribute('y2', '820');
    gradient(defs, 'kt-lesson', ['#c5df82', '#5f984e', '#2a6440']);
    gradient(defs, 'kt-dormant-leaf', ['#e2cfac', '#b6a07c', '#8c765f']);
    for (const [key, stage] of Object.entries(stages)) gradient(defs, 'kt-fruit-' + key, stage.colors, true);
    const shadow = gradient(defs, 'kt-root-shadow', ['#4b472f', '#67604b', '#f2eee0'], true);
    shadow.lastElementChild.setAttribute('stop-opacity', '0');

    const canvas = renderModel.layout.canvas;
    const { centerX, groundY } = canvas;
    layers.background.replaceChildren();
    layers.ground.replaceChildren();
    append(layers.ground, 'ellipse', { cx: centerX + 22, cy: groundY + 100, rx: 540, ry: 112,
        fill: 'url(#kt-root-shadow)', opacity: '.27', 'aria-hidden': 'true' });
    layers.roots.setAttribute('transform', `translate(${centerX} ${groundY}) scale(.62 .48) translate(${-centerX} ${-groundY})`);
    for (const root of layers.roots.children) {
        root.setAttribute('stroke', 'url(#kt-branch)');
    }
    growWood(layers, defs, renderModel.layout.trunk);

    const scene = layers.background.parentNode;
    scene.insertBefore(layers.primaryBranches, layers.trunk);
    layers.lessons = append(scene, 'g', { class: 'kt-lessons', 'aria-hidden': 'true' });
    scene.insertBefore(layers.lessons, layers.leaves);

    layers.secondaryBranches.replaceChildren();
    for (const unit of renderModel.units) {
        const branch = layers.primaryBranches.children[unit.index];
        if (branch) {
            const { anchorX, anchorY, trunkAnchorX, trunkAnchorY } = unit.layout;
            const bend = unit.layout.side === 'left' ? -1 : 1;
            branch.setAttribute('d', `M ${trunkAnchorX} ${Math.max(trunkAnchorY, 710)} C ${trunkAnchorX + 120 * bend} ${anchorY + 220}, ${anchorX - 80 * bend} ${anchorY + 125}, ${anchorX} ${anchorY}`);
            const health = Math.max(unit.masteryPercent, ...unit.skills.map(skill => skill.masteryPercent));
            branch.setAttribute('stroke', health > 0 ? 'url(#kt-branch)' : '#93806b');
            branch.setAttribute('stroke-width', 23 + Math.min(health, 100) / 5);
            branch.classList.remove('kt-v3-future-branch');
            branch.setAttribute('data-tree-unit', unit.index);
        }
        if (unit.layout.side !== 'center' && unit.skills.length >= 3) {
            let previousY = 0;
            for (const skill of [...unit.skills].sort((a, b) => a.layout.y - b.layout.y)) {
                skill.layout.y = Math.max(skill.layout.y, previousY + 112);
                previousY = skill.layout.y;
            }
        }
        const lessonGroups = new Map();
        for (const skill of unit.skills) {
            const id = skill.source?.lessonId;
            if (!id) continue;
            if (!lessonGroups.has(id)) lessonGroups.set(id, []);
            lessonGroups.get(id).push(skill);
        }
        const curriculumLessons = unit.lessons ?? [...lessonGroups].map(([id, skills]) => ({ id, title: skills[0].source.lessonTitle }));
        curriculumLessons.forEach((lesson, index) => {
            renderLesson(layers.lessons, lesson.title, lessonGroups.get(lesson.id) || [], unit, index);
        });
        for (const skill of unit.skills) {
            if (skill.source?.lessonId) continue;
            const { anchorX, anchorY } = unit.layout;
            const { x, y } = skill.layout;
            append(layers.lessons, 'path', { 'data-tree-unit': unit.index, d: `M ${anchorX} ${anchorY} Q ${(anchorX + x) / 2} ${y + 55} ${x} ${y}`,
                fill: 'none', stroke: '#9b846e', 'stroke-width': '6', 'stroke-linecap': 'round' });
        }
    }
    layers.twigs.replaceChildren();

    const skills = renderModel.units.flatMap(unit => unit.skills);
    layers.fruits.replaceChildren();
    for (const [index, node] of [...layers.leaves.children].entries()) {
        const skill = skills[index];
        const key = Object.keys(stages).find(stage => node.classList.contains(stage)) || 'not-started';
        const stage = stages[key];
        const label = skill.growthStatus === 'NoEvidence' ? (english ? 'Awaiting classroom evidence' : 'بانتظار دليل صفّي') : stage[english ? 'en' : 'ar'];
        skill.displayStage = label;
        skill.displayScore = key !== 'not-started';
        node.setAttribute('data-tree-unit', skill.unitIndex);
        const score = key === 'not-started' ? '—' : `${Number(skill.masteryPercent.toFixed(1))}%`;
        const description = [skill.title, label, score, skill.source?.lessonTitle].filter(Boolean).join(english ? ', ' : '، ');
        node.setAttribute('transform', `translate(${skill.layout.x} ${skill.layout.y})`);
        node.setAttribute('data-outcome-index', index);
        node.setAttribute('aria-label', description);
        node.replaceChildren();
        title(node, description);
        append(node, 'circle', { r: '58', fill: 'transparent', class: 'kt-outcome-target' });
        const visual = append(node, 'g', { class: 'kt-leaf-visual kt-fruit-visual' });
        const form = key === 'not-started'
            ? 'M 0 -20 C 25 -14 28 19 0 26 C -28 19 -25 -14 0 -20 Z'
            : 'M 0 -31 C 25 -43 55 -20 44 14 C 37 37 15 51 0 41 C -19 49 -39 33 -45 11 C -55 -21 -26 -44 0 -31 Z';
        append(visual, 'path', { d: form, fill: 'url(#kt-fruit-' + key + ')', stroke: stage.colors[2], 'stroke-width': '2.4' });
        if (key !== 'not-started') {
            append(visual, 'path', { d: 'M -2 -31 Q -5 -49 5 -57', fill: 'none', stroke: '#55462c', 'stroke-width': '4.6' });
            append(visual, 'path', { d: 'M 2 -40 Q 20 -65 37 -48 Q 27 -31 2 -40 Z', fill: 'url(#kt-lesson)' });
            append(visual, 'ellipse', { cx: '-16', cy: '-16', rx: 12, ry: 6, transform: 'rotate(-24 -16 -16)',
                fill: '#fffde7', opacity: '.58' });
        }
        const chip = append(node, 'g', { class: 'kt-fruit-chip' });
        append(chip, 'rect', { x: -40, y: 26, width: 80, height: 33, rx: 16 });
        append(chip, 'text', { x: 0, y: 49, 'text-anchor': 'middle', direction: 'ltr' }).textContent = score;
    }

    const labelNodes = [...layers.labels.querySelectorAll('.kt-v3-skill-label')];
    labelNodes.forEach((label, index) => {
        const skill = skills[index];
        if (!skill) return;
        const side = skill.layout.x < centerX ? -1 : 1;
        const name = [...skill.title];
        label.setAttribute('transform', `translate(${skill.layout.x} ${skill.layout.y})`);
        label.setAttribute('data-tree-unit', skill.unitIndex);
        const text = label.querySelector('text');
        const rect = label.querySelector('rect');
        rect.setAttribute('x', side < 0 ? -256 : 66);
        rect.setAttribute('width', '190');
        rect.setAttribute('height', '39');
        rect.setAttribute('y', '-24');
        text.setAttribute('x', side * 161);
        text.setAttribute('y', '3');
        text.textContent = name.length > 17 ? name.slice(0, 16).join('') + '…' : skill.title;
        if (english) text.setAttribute('direction', 'ltr');
        title(label, skill.title);
    });
    if (skills.length > 10) layers.labels.classList.add('kt-dense-tree');
    [...layers.labels.querySelectorAll('.kt-v3-unit-label')].forEach((label, index) => {
        const unit = renderModel.units[index];
        const side = unit.layout.side;
        label.setAttribute('data-tree-unit', unit.index);
        if (svg.dataset.scoreBasis === 'verification') label.querySelectorAll('text')[1]?.remove();
        label.setAttribute('transform', `translate(${side === 'left' ? 270 : side === 'right' ? -270 : 0} ${side === 'center' ? 135 : 80})`);
    });

    if (svg.dataset.scoreBasis === 'verification') layers.labels.querySelector('.kt-v3-subject-label')?.querySelectorAll('text')[1]?.remove();

    const foreground = [layers.roots, layers.trunk, layers.lessons, layers.labels, layers.primaryBranches]
        .filter(layer => layer.children.length > 0)
        .map(layer => layer.getBBox());
    const x = Math.min(centerX - 660, ...foreground.map(box => box.x - 90));
    const y = Math.min(245, ...foreground.map(box => box.y - 65));
    const right = Math.max(centerX + 660, ...foreground.map(box => box.x + box.width + 90));
    const bottom = Math.max(groundY + 215, ...foreground.map(box => box.y + box.height + 95));
    const box = { x, y, width: right - x, height: bottom - y };
    svg.setAttribute('viewBox', Object.values(box).join(' '));

}
