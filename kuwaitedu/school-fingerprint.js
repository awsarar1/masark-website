import { activeDemoLearner as learner, english, localize as t } from './school-demo-learners.js?v=1';

(() => {
    const canvas = document.querySelector('[data-school-dna]');
    const strand = document.getElementById('fingerprint-activity');
    if (!canvas || !strand) return;
    canvas.closest('.dna-preview')?.setAttribute('data-dna-enhanced', '');

    const ctx = canvas.getContext('2d');
    const recorded = learner?.activity ?? canvas.dataset.signals.split(',').map(Number);
    const channels = [...document.querySelectorAll('[data-dna-channel]')];
    const colors = channels.map(channel => getComputedStyle(channel).getPropertyValue('--channel').trim());
    const summary = strand.querySelector('[data-dna-activity]');
    const summaryCount = summary.querySelector('[data-dna-summary-count]');
    const summaryName = summary.querySelector('[data-dna-summary-name]');
    const countFormat = new Intl.NumberFormat(english ? 'en' : 'ar-KW');
    const steps = 120;
    let selected = channels.findIndex(channel => channel.hasAttribute('aria-current'));

    if (learner) {
        const context = document.querySelector('[data-learner-dna-context]');
        context.querySelector('strong').textContent = t(`سجل أنشطة ${learner.name}`, `${learner.name}’s activity record`);
        context.hidden = false;
        const descriptions = [
            t('عدد مرات بدء تشغيل الفيديوهات التعليمية.', 'Number of times educational videos were started.'),
            t('عدد البطاقات التي كُشفت إجاباتها أثناء المراجعة.', 'Number of flashcards whose answers were revealed during review.'),
            t('عدد قراءات البطاقات الصوتية المكتملة.', 'Number of completed audio readings of flashcards.'),
            t('عدد الاختبارات القصيرة التي سلّمها الطالب.', 'Number of short assessments submitted.'),
            t('عدد مهام التعلّم التي أنهى الطالب أنشطتها.', 'Number of learning missions completed.')
        ];
        channels.forEach((channel, index) => {
            channel.querySelector('strong').textContent = countFormat.format(recorded[index]);
            const metric = strand.querySelector(`[data-dna-metric="${channel.dataset.dnaChannel}"]`);
            metric.dataset.activityCount = String(recorded[index]);
            metric.textContent = descriptions[index];
        });
    }

    function strandRadius(width, height) {
        return width < 570 ? Math.min(49, width * .125) : height * .23;
    }

    function showActivity(target, index) {
        summaryCount.textContent = countFormat.format(Number(target.dataset.activityCount));
        summaryName.textContent = channels[index].querySelector('span').textContent;
        summary.style.setProperty('--activity-color', colors[index]);
        summary.hidden = false;
    }

    function paint() {
        if (!ctx) return;
        const { width, height } = canvas.getBoundingClientRect();
        if (!width || !height) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);

        const mobile = canvas.clientWidth < 570;
        const reverse = !mobile && getComputedStyle(canvas).direction === 'rtl';
        const length = mobile ? height : width;
        const radius = strandRadius(width, height);

        function point(step, side) {
            const position = step / steps;
            const axis = length * (.065 + position * .87);
            const angle = position * Math.PI * 7.8 + .55;
            const wave = Math.sin(angle) * radius * side;
            return {
                x: mobile ? width / 2 + wave : reverse ? width - axis : axis,
                y: mobile ? axis : height / 2 + wave,
                depth: Math.cos(angle) * side
            };
        }

        function line(a, b, color, weight) {
            ctx.strokeStyle = color;
            ctx.lineWidth = weight;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }

        function rails(front) {
            for (const side of [1, -1]) {
                const base = side === 1 ? '#20aa9c' : '#7d60db';
                const highlight = side === 1 ? '#95f8e1' : '#d3bdff';
                for (let step = 0; step < steps; step++) {
                    const a = point(step, side);
                    const b = point(step + 1, side);
                    if ((a.depth >= 0) !== front) continue;
                    ctx.globalAlpha = front ? 1 : .46;
                    line(a, b, base, front ? 8 : 5);
                    if (front) line(a, b, highlight, 2.2);
                }
            }
            ctx.globalAlpha = 1;
        }

        rails(false);
        for (let step = 3; step < steps; step += 3) {
            const category = Math.min(Math.floor(step / steps * channels.length), channels.length - 1);
            const a = point(step, 1);
            const b = point(step, -1);
            ctx.globalAlpha = selected === category ? 1 : recorded[category] ? .65 : .28;
            line(a, b, colors[category], selected === category ? 3.6 : 2.3);
        }
        ctx.globalAlpha = 1;
        rails(true);
    }

    const initialActivity = strand.querySelector('[data-dna-highlight]');
    if (initialActivity && selected >= 0) showActivity(initialActivity, selected);
    paint();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(canvas);
    else window.addEventListener('resize', paint);

    channels.forEach((channel, index) => {
        channel.addEventListener('click', event => {
            if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const metrics = [...strand.querySelectorAll('[data-dna-lesson] [data-dna-metric="' + channel.dataset.dnaChannel + '"]')];
            const target = metrics.find(metric => Number(metric.dataset.activityCount) > 0) || metrics[0];
            if (!target) return;
            event.preventDefault();
            selected = index;
            channels.forEach(link => link.removeAttribute('aria-current'));
            channel.setAttribute('aria-current', 'true');
            strand.querySelector('[data-dna-highlight]')?.removeAttribute('data-dna-highlight');
            for (let item = target.closest('details'); item; item = item.parentElement.closest('details')) item.open = true;
            if (channel.dataset.dnaChannel === 'quizzes') {
                const history = target.closest('[data-dna-lesson]')?.querySelector('.school-quiz-history');
                if (history) history.open = true;
            }
            target.setAttribute('data-dna-highlight', '');
            showActivity(target, index);
            strand.scrollIntoView({ block: 'nearest' });
            paint();
        });
    });

    canvas.addEventListener('click', event => {
        const bounds = canvas.getBoundingClientRect();
        const mobile = bounds.width < 570;
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        const crossAxis = mobile ? Math.abs(x - bounds.width / 2) : Math.abs(y - bounds.height / 2);
        const radius = strandRadius(bounds.width, bounds.height);
        if (crossAxis > radius + 8) return;

        const position = mobile ? y / bounds.height : x / bounds.width;
        const ratio = !mobile && getComputedStyle(canvas).direction === 'rtl' ? 1 - position : position;
        if (ratio < .065 || ratio > .935) return;
        const index = Math.min(Math.floor((ratio - .065) / .87 * channels.length), channels.length - 1);
        channels[index]?.click();
    });
})();
