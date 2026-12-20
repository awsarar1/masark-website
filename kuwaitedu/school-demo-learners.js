export const english = document.documentElement.lang === 'en';
export const localize = (ar, en) => english ? en : ar;
export const demoGroups = [
    localize('الفهم', 'Understanding'),
    localize('التطبيق', 'Application'),
    localize('التحليل', 'Analysis'),
    localize('التعبير', 'Communication')
];

export const demoLearners = [
    ['yousef', localize('يوسف', 'Yousef'), [50, 45, 33, 24], [2, 2, 1, 1, 0]],
    ['noura', localize('نورة', 'Noura'), [96, 92, 88, 92], [4, 8, 3, 2, 3]],
    ['mariam', localize('مريم', 'Mariam'), [80, 74, 61, 69], [3, 5, 2, 1, 2]],
    ['salem', localize('سالم', 'Salem'), [64, 59, 45, 44], [2, 4, 3, 1, 1]],
    ['layan', localize('ليان', 'Layan'), [92, 85, 78, 77], [3, 6, 1, 2, 2]]
].map(([id, name, scores, activity]) => ({
    id, name, scores, activity,
    average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
}));

const requested = new URLSearchParams(location.search).get('learner');
export const activeDemoLearner = demoLearners.find(learner => learner.id === requested);
