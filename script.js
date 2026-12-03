'use strict';

document.body.classList.add('js-ready');

const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#mainNav');

if (menuButton && mainNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Hap menynë' : 'Mbyll menynë');
    mainNav.classList.toggle('is-open', !isOpen);
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Hap menynë');
      mainNav.classList.remove('is-open');
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Hap menynë');
      mainNav.classList.remove('is-open');
      menuButton.focus();
    }
  });
}

const heroForSparkles = document.querySelector('#krye');
const heroTwinkles = Array.from(heroForSparkles?.querySelectorAll('.hero-sparkles .hero-sparkle') ?? []);
const reducedBannerMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileSparkleLayout = window.matchMedia('(max-width: 760px)');
let sparkleTimer = 0;
let sparkleIndex = Math.floor(Math.random() * Math.max(1, heroTwinkles.length));

function placeHeroSparkle(sparkle) {
  const mobile = mobileSparkleLayout.matches;
  const x = 5 + Math.random() * 90;
  const y = 7 + Math.random() * 86;

  sparkle.style.setProperty('--spark-x', x + '%');
  sparkle.style.setProperty('--spark-y', y + '%');
  sparkle.style.setProperty('--spark-size', (mobile ? 5 + Math.random() * 7 : 7 + Math.random() * 9) + 'px');
  sparkle.style.setProperty('--spark-color', '#ffffff');
  sparkle.style.setProperty('--spark-duration', (1.8 + Math.random() * 1.1) + 's');
}

function scheduleHeroSparkle(delay) {
  window.clearTimeout(sparkleTimer);
  if (reducedBannerMotion.matches || document.hidden || !heroTwinkles.length) return;
  sparkleTimer = window.setTimeout(showHeroSparkle, delay);
}

function showHeroSparkle() {
  if (reducedBannerMotion.matches || document.hidden || !heroTwinkles.length) return;
  let sparkle = null;
  let attempts = 0;
  while (attempts < heroTwinkles.length) {
    const candidate = heroTwinkles[sparkleIndex];
    sparkleIndex = (sparkleIndex + 1) % heroTwinkles.length;
    attempts += 1;
    if (!candidate.classList.contains('is-pulsing')) {
      sparkle = candidate;
      break;
    }
  }
  if (!sparkle) {
    scheduleHeroSparkle(180);
    return;
  }
  placeHeroSparkle(sparkle);
  sparkle.classList.add('is-pulsing');
  sparkle.addEventListener('animationend', () => sparkle.classList.remove('is-pulsing'), { once: true });
  scheduleHeroSparkle(240 + Math.random() * 320);
}

function restartHeroSparkles() {
  window.clearTimeout(sparkleTimer);
  heroTwinkles.forEach((sparkle) => sparkle.classList.remove('is-pulsing'));
  if (!document.hidden && !reducedBannerMotion.matches) scheduleHeroSparkle(120 + Math.random() * 280);
}

if (heroForSparkles && heroTwinkles.length) {
  restartHeroSparkles();
  reducedBannerMotion.addEventListener?.('change', restartHeroSparkles);
  mobileSparkleLayout.addEventListener?.('change', () => {
    heroTwinkles.forEach((sparkle) => {
      if (sparkle.classList.contains('is-pulsing')) placeHeroSparkle(sparkle);
    });
  });
  document.addEventListener('visibilitychange', restartHeroSparkles);
}

const comparisonRange = document.querySelector('#comparisonRange');
const comparisonSlider = document.querySelector('#comparisonSlider');

if (comparisonRange && comparisonSlider) {
  const updateComparison = () => {
    comparisonSlider.style.setProperty('--split', comparisonRange.value + '%');
  };
  comparisonRange.addEventListener('input', updateComparison);
  updateComparison();
}

const reviewQuotes = [
  'Ju lumshin duart! 👏👏',
  'Bravo vajza, numër 1 — s’ka si ju! 👌💪😘',
  'Bravo Dany Cleaning, numër 1! 👏❤️',
  'Bravo, ju lumshin duart! 👏👏',
  'In bocca al lupo, Danjela! 😍',
  'Jeni profesioniste në punën tuaj, bravo! 👏👍',
  'Më të mirët! 👏👏👏',
  'Bravooo! Suksese sa më shumë! ❤️😍',
  'Ju lumshin duart! 👏',
  'Ju lumshin duart, vajza! 👏👏',
  'Bravo Daniela, ndrit pasticeria! 🔥🔥',
  'Brava, Sory! ❤️👏',
  'Të lumshin ato duar — çfarë pastrimi profesional! 👏❤️',
  'Janë të shkëlqyera! 🔥❤️',
  'Suksese ragazze per l’iniziativa, siete meravigliose! 😍❤️',
  'Meritoni 10 yje! ❤️',
  'Ju lumshin duart për punën e palodhur që bëni! 👏👏👏',
  'Ju lumshin duart për punën me super cilësi! 👏',
  'Je më e mira! ❤️',
  'Iu lumshin duart! Faleminderit ❤️',
  'Më të mirët… bravo duararta! 👏',
  '❤️ Ju lumshin duart, Danjela! ❤️',
  'Ju lumshin duart! 👏😘😘'
];

const reviewsGrid = document.querySelector('#reviewsGrid');
const reviewsCount = document.querySelector('#reviewsCount');
const previousReviews = document.querySelector('#reviewsPrevious');
const nextReviews = document.querySelector('#reviewsNext');
const reviewPageStarts = [0, 7, 14];
let activeReviewPage = 0;

function createReviewIcon(className, svgContent) {
  const icon = document.createElement('span');
  icon.className = className;
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + svgContent + '</svg>';
  return icon;
}

function renderReviewPage(pageIndex) {
  if (!reviewsGrid) return;
  activeReviewPage = Math.max(0, Math.min(pageIndex, reviewPageStarts.length - 1));
  const start = reviewPageStarts[activeReviewPage];
  const cards = [];

  for (let cell = 0; cell < 9; cell += 1) {
    const reviewIndex = start + cell;
    if (reviewIndex >= reviewQuotes.length) break;

    const card = document.createElement('article');
    card.className = 'review-card';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', 'Përshtypja ' + (reviewIndex + 1) + ' nga ' + reviewQuotes.length);
    const profile = document.createElement('div');
    profile.className = 'review-profile';
    const avatar = document.createElement('span');
    avatar.className = 'review-avatar';
    const avatarImage = document.createElement('img');
    avatarImage.src = 'assets/dany/logo-mark.png';
    avatarImage.alt = '';
    avatar.append(avatarImage);
    const identity = document.createElement('span');
    identity.className = 'review-identity';
    const username = document.createElement('strong');
    username.textContent = 'dany.cleaning';
    const context = document.createElement('small');
    context.textContent = 'PËRSHTYPJE KLIENTI';
    identity.append(username, context);
    const instagramIcon = createReviewIcon('review-instagram-icon', '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.6" cy="6.6" r="1"/>');
    profile.append(avatar, identity, instagramIcon);

    const quote = document.createElement('blockquote');
    quote.textContent = reviewQuotes[reviewIndex];

    const actions = document.createElement('div');
    actions.className = 'review-post-actions';
    const actionIcons = document.createElement('span');
    actionIcons.className = 'review-post-icons';
    actionIcons.append(
      createReviewIcon('review-post-icon', '<path d="M20.8 8.8c0 4.3-8.8 10.2-8.8 10.2S3.2 13.1 3.2 8.8A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8.8 2.2Z"/>'),
      createReviewIcon('review-post-icon', '<path d="M20.5 11.5a8 8 0 0 1-11.8 7l-4.2 1 1-4.1a8 8 0 1 1 15-3.9Z"/>'),
      createReviewIcon('review-post-icon', '<path d="m21 3-7.2 18-3.6-7.2L3 10.2 21 3Z"/><path d="m10.2 13.8 5-5"/>')
    );
    const source = document.createElement('span');
    source.className = 'review-source';
    source.textContent = 'Fjalë nga klientët';
    actions.append(actionIcons, source, createReviewIcon('review-bookmark-icon', '<path d="M6 4.5h12v16l-6-4-6 4v-16Z"/>'));

    card.append(profile, quote, actions);
    cards.push(card);
  }

  reviewsGrid.replaceChildren(...cards);
  reviewsGrid.setAttribute('aria-label', 'Komentet e klientëve — faqe ' + (activeReviewPage + 1) + ' nga ' + reviewPageStarts.length);
  if (reviewsCount) reviewsCount.textContent = String(activeReviewPage + 1).padStart(2, '0') + ' / ' + String(reviewPageStarts.length).padStart(2, '0');
  if (previousReviews) previousReviews.disabled = activeReviewPage === 0;
  if (nextReviews) nextReviews.disabled = activeReviewPage === reviewPageStarts.length - 1;
}

previousReviews?.addEventListener('click', () => renderReviewPage(activeReviewPage - 1));
nextReviews?.addEventListener('click', () => renderReviewPage(activeReviewPage + 1));
reviewsGrid?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' && nextReviews && !nextReviews.disabled) nextReviews.click();
  if (event.key === 'ArrowLeft' && previousReviews && !previousReviews.disabled) previousReviews.click();
});
renderReviewPage(0);

const partnersTrack = document.querySelector('#partnersTrack');
const partnersGroup = document.querySelector('#partnersGroup');

if (partnersTrack && partnersGroup) {
  const partnerCopy = partnersGroup.cloneNode(true);
  partnerCopy.removeAttribute('id');
  partnerCopy.classList.add('partners-group-copy');
  partnerCopy.setAttribute('aria-hidden', 'true');
  partnerCopy.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach((item) => item.setAttribute('tabindex', '-1'));
  partnersTrack.append(partnerCopy);
  partnersTrack.classList.add('is-moving');
}

const bookingForm = document.querySelector('#bookingForm');
const bookingStatus = document.querySelector('#bookingStatus');
const serviceSelect = bookingForm?.querySelector('[name="service"]');

document.querySelectorAll('[data-service]').forEach((choice) => {
  choice.addEventListener('click', () => {
    if (!serviceSelect) return;
    const serviceName = choice.dataset.service;
    const matchingOption = Array.from(serviceSelect.options).find((option) => option.value.trim() === serviceName);
    if (matchingOption) serviceSelect.value = matchingOption.value;
  });
});

bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(bookingForm);
  const details = [
    ['Shërbimi', fields.get('service')],
    ['Emri', fields.get('name')],
    ['Telefoni', fields.get('phone')],
    ['Zona ose adresa', fields.get('area')],
    ['Sipërfaqja', fields.get('size') ? fields.get('size') + ' m²' : ''],
    ['Data e preferuar', fields.get('date')],
    ['Shënime', fields.get('notes')]
  ].filter(([, value]) => String(value || '').trim());
  const message = [
    'Përshëndetje Dany Cleaning, kërkoj preventiv ose çmim.',
    '',
    ...details.map(([label, value]) => `${label}: ${String(value).trim()}`)
  ].join('\n');
  const whatsappUrl = 'https://wa.me/355695621614?text=' + encodeURIComponent(message);
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

  if (bookingStatus) {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = whatsappUrl;
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener noreferrer';
    fallbackLink.textContent = 'Hap WhatsApp me kërkesën gati';
    bookingStatus.replaceChildren(document.createTextNode('Kërkesa është gati. Dërgojeni mesazhin në WhatsApp për të konfirmuar. '), fallbackLink);
  }
});

document.querySelector('#year')?.replaceChildren(document.createTextNode(String(new Date().getFullYear())));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -45px 0px', threshold: 0.08 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}


