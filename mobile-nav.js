const masthead = document.querySelector('header.top.shell');
if (masthead) {
  const nav = masthead.querySelector('nav');
  const actions = masthead.querySelector('.header-actions');
  const request = actions.querySelector('.header-request');
  const toggle = document.createElement('button');
  const arabic = document.documentElement.lang === 'ar';
  const small = matchMedia('(max-width: 72rem)');
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  toggle.innerHTML = '<span></span>';
  nav.id = 'site-links';
  toggle.setAttribute('aria-controls', nav.id);

  function expand(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', arabic
      ? (open ? 'إغلاق القائمة' : 'فتح القائمة')
      : (open ? 'Close menu' : 'Open menu'));
    masthead.classList.toggle('menu-open', open);
  }
  function layout() {
    expand(false);
    if (small.matches) {
      actions.append(toggle);
      masthead.append(nav);
      nav.append(request);
    } else {
      toggle.remove();
      actions.append(request);
      masthead.insertBefore(nav, actions);
    }
    masthead.classList.toggle('mobile-nav', small.matches);
  }
  toggle.addEventListener('click', () => expand(!masthead.classList.contains('menu-open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && masthead.classList.contains('menu-open')) {
      expand(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!masthead.contains(event.target) || event.target.closest('a')) expand(false);
  });
  masthead.addEventListener('focusout', event => {
    if (event.relatedTarget && !masthead.contains(event.relatedTarget)) expand(false);
  });
  small.addEventListener('change', layout);
  layout();
}
