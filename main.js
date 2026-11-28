(() => {
  'use strict';
  const profile = window.PROFILE;
  const dictionary = {
    zh: {
      skip: '跳至正文', academic: '学术主页', about: '关于', aboutTitle: '关于我',
      research: '研究方向', researchInterests: '研究兴趣', publications: '学术成果',
      selectedPublications: '代表性成果', publicationTypes: '论文与学术报告',
      experience: '学术经历', education: '教育与科研', contact: '联系',
      welcome: '欢迎交流与合作', aboutStatus: '研究方向与成果资料正在整理，后续将持续更新。',
      sidebarResearchPlaceholder: '研究方向与关键词待补充',
      researchNote: '具体研究课题、方法与合作方向将在这里介绍。',
      contactTitle: '联系我', contactDescription: '欢迎就相关研究、学术问题与合作机会交流。',
      emailPlaceholder: '公开邮箱待补充', backToTop: '回到顶部',
      papersPending: '论文与研究成果待补充', pendingStatus: '资料整理中',
      papersDescription: '论文题目、作者、发表期刊与研究摘要将在这里展示。',
      readPaper: '查看论文', cv: '个人简历', menuOpen: '打开导航菜单', menuClose: '关闭导航菜单',
      nav: '主导航', photoAlt: '周应华的个人照片', homeLabel: '周应华，返回首页',
      keywords: '研究关键词', profileLabel: '个人资料', shortcuts: '个人资料快捷链接',
      title: '周应华 Harry · 学术主页',
      description: '周应华（Harry）的学术主页，华南理工大学在读博士生。研究方向、学术成果与科研经历。'
    },
    en: {
      skip: 'Skip to content', academic: 'Academic Profile', about: 'About', aboutTitle: 'About',
      research: 'Research', researchInterests: 'Research Interests', publications: 'Publications',
      selectedPublications: 'Selected Publications', publicationTypes: 'Papers & presentations',
      experience: 'Experience', education: 'Education & research', contact: 'Contact',
      welcome: 'Open to academic exchange', aboutStatus: 'Research details and academic work are being curated and will be updated here.',
      sidebarResearchPlaceholder: 'Research areas and keywords to be added.',
      researchNote: 'Research topics, methods, and areas for collaboration will be introduced here.',
      contactTitle: 'Contact', contactDescription: 'I welcome conversations about research, academic questions, and opportunities to collaborate.',
      emailPlaceholder: 'Contact email to be added', backToTop: 'Back to top',
      papersPending: 'Publications to be added', pendingStatus: 'Research output being curated',
      papersDescription: 'Paper titles, authors, publication details, and research summaries will appear here.',
      readPaper: 'View paper', cv: 'Curriculum vitae', menuOpen: 'Open navigation menu', menuClose: 'Close navigation menu',
      nav: 'Main navigation', photoAlt: 'Portrait of Harry', homeLabel: 'Harry, back to home',
      keywords: 'Research keywords', profileLabel: 'Personal profile', shortcuts: 'Profile shortcuts',
      title: 'Harry · Academic Profile',
      description: 'The academic profile of Harry (周应华), a PhD student at South China University of Technology.'
    }
  };
  const $ = (selector) => document.querySelector(selector);
  let language = 'zh';
  try { language = localStorage.getItem('harry-academic-language') === 'en' ? 'en' : 'zh'; } catch (_) { /* optional preference */ }
  const localized = (value) => typeof value === 'string' || typeof value === 'number' ? String(value) : value?.[language] || value?.zh || value?.en || '';
  const t = (key) => dictionary[language][key] || key;
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = localized(value);
    return node;
  };
  function safeUrl(value, allowLocal = false) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const parsed = new URL(value, window.location.href);
      if (['https:', 'http:'].includes(parsed.protocol) || (allowLocal && parsed.protocol === 'file:')) return parsed.href;
    } catch (_) { /* omit invalid optional links */ }
    return '';
  }
  function externalLink(label, href, className) {
    const link = element('a', className, label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function renderResearch() {
    const container = $('#research-list');
    container.replaceChildren();
    container.hidden = !profile.research.length;
    $('#research-note').hidden = Boolean(profile.research.length);
    profile.research.forEach((item) => {
      const article = element('article', 'research-card');
      article.append(element('h3', '', item.title), element('p', '', item.description));
      container.append(article);
    });
    const keywords = profile.keywords.length ? profile.keywords : profile.research.map((item) => item.title);
    const tags = $('#research-tags');
    tags.setAttribute('aria-label', t('keywords'));
    tags.replaceChildren(...keywords.map((keyword) => element('span', 'tag', keyword)));
    tags.hidden = !keywords.length;
    $('#sidebar-research-placeholder').hidden = Boolean(keywords.length);
  }
  function renderPublications() {
    const container = $('#publication-list');
    container.replaceChildren();
    if (!profile.publications.length) {
      const empty = element('div', 'empty-state');
      empty.append(
        element('h3', '', t('papersPending')),
        element('p', 'empty-status', t('pendingStatus')),
        element('p', 'empty-description', t('papersDescription'))
      );
      container.append(empty);
      return;
    }
    profile.publications.forEach((paper) => {
      const article = element('article', 'publication-item');
      article.append(element('h3', '', paper.title));
      if (paper.authors) article.append(element('p', 'publication-authors', paper.authors));
      if (paper.venue || paper.year) {
        const venue = [localized(paper.venue), localized(paper.year)].filter(Boolean).join(' · ');
        article.append(element('p', 'publication-venue', venue));
      }
      if (paper.description) article.append(element('p', 'publication-description', paper.description));
      const href = safeUrl(paper.url);
      if (href) article.append(externalLink(t('readPaper'), href, 'publication-link'));
      container.append(article);
    });
  }
  function renderExperience() {
    const container = $('#experience-list');
    container.replaceChildren();
    profile.experience.forEach((item) => {
      const article = element('article', 'timeline-item');
      if (item.period) article.append(element('p', 'timeline-period', item.period));
      article.append(element('h3', '', item.title), element('p', 'timeline-organization', item.organization));
      if (item.description) article.append(element('p', 'timeline-description', item.description));
      container.append(article);
    });
  }
  function renderContact() {
    const email = (profile.email || '').trim();
    const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    $('#email-link').hidden = !hasEmail;
    $('#email-placeholder').hidden = hasEmail;
    if (hasEmail) {
      $('#email-link').href = 'mailto:' + email;
      $('#email-link').textContent = email;
    }
    const socials = $('#social-links');
    socials.replaceChildren();
    profile.links.forEach((link) => {
      const href = safeUrl(link.url);
      if (href) socials.append(externalLink(link.label, href));
    });
    socials.hidden = !socials.childElementCount;
    const cv = safeUrl(profile.cv, true);
    $('#cv-link').hidden = !cv;
    if (cv) {
      $('#cv-link').textContent = 'CV';
      $('#cv-link').title = t('cv');
      $('#cv-link').setAttribute('aria-label', t('cv'));
      $('#cv-link').href = cv;
      $('#cv-link').target = '_blank';
      $('#cv-link').rel = 'noopener noreferrer';
    }
  }
  function closeMenu() {
    $('#site-nav').classList.remove('is-open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    $('#menu-toggle').setAttribute('aria-label', t('menuOpen'));
  }
  function render() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = t('title');
    $('meta[name="description"]').content = t('description');
    document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll('[data-profile]').forEach((node) => { node.textContent = localized(profile[node.dataset.profile]); });
    $('#language-toggle').textContent = language === 'zh' ? 'EN' : '中';
    $('#language-toggle').setAttribute('aria-label', language === 'zh' ? 'Switch to English' : '切换到中文');
    $('#site-nav').setAttribute('aria-label', t('nav'));
    $('.brand').setAttribute('aria-label', t('homeLabel'));
    $('.portrait-frame img').alt = t('photoAlt');
    $('.profile-sidebar').setAttribute('aria-label', t('profileLabel'));
    $('.profile-shortcuts').setAttribute('aria-label', t('shortcuts'));
    document.querySelectorAll('[data-shortcut]').forEach((link) => {
      link.setAttribute('aria-label', t(link.dataset.shortcut));
      link.title = t(link.dataset.shortcut);
    });
    $('.about-status').hidden = Boolean(profile.research.length || profile.publications.length);
    $('#current-year').textContent = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Shanghai' }).format(new Date());
    renderResearch();
    renderPublications();
    renderExperience();
    renderContact();
    closeMenu();
  }
  const sections = ['about', 'publications', 'experience', 'research', 'contact'].map((id) => document.getElementById(id));
  let scheduled = false;
  function updateActiveLink() {
    let active = 'about';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 155) active = section.id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) active = 'contact';
    document.querySelectorAll('#site-nav a[href^="#"]').forEach((link) => {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  $('#language-toggle').addEventListener('click', () => {
    language = language === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('harry-academic-language', language); } catch (_) { /* optional preference */ }
    render();
    updateActiveLink();
  });
  $('#menu-toggle').addEventListener('click', () => {
    const open = $('#site-nav').classList.toggle('is-open');
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
    $('#menu-toggle').setAttribute('aria-label', t(open ? 'menuClose' : 'menuOpen'));
  });
  $('#site-nav').addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && $('#site-nav').classList.contains('is-open')) {
      closeMenu();
      $('#menu-toggle').focus();
    }
  });
  window.matchMedia('(max-width: 760px)').addEventListener('change', closeMenu);
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateActiveLink); }
  }, { passive: true });
  render();
  updateActiveLink();
})();
