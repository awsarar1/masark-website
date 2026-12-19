document.querySelectorAll('[data-studio-game]').forEach((game) => {
  const feedback = game.querySelector('.studio-feedback');
  const answers = [...game.querySelectorAll('[data-studio-answer]')];
  answers.forEach((answer) => {
    answer.setAttribute('aria-pressed', 'false');
    answer.addEventListener('click', () => {
      answers.forEach((option) => option.setAttribute('aria-pressed', String(option === answer)));
      feedback.textContent = answer.dataset.studioAnswer === 'true' ? game.dataset.good : game.dataset.retry;
    });
  });
});
