/* SAKAW. — small interactions */

// ---------- Products data ----------
const PRODUCTS = {
  newest: [
    { img: 'assets/prod-1.jpg', cat: 'مردانه',    name: 'تیشرت روزمره', price: '۱۲۶٬۵۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۱۰٪' },
    { img: 'assets/prod-2.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۲۶٬۵۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۱۶٪' },
    { img: 'assets/prod-3.jpg', cat: 'مردانه',    name: 'تیشرت روزمره', price: '۱۴۹٬۰۰۰ روپیه', old: null,         badge: null },
    { img: 'assets/prod-4.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۴۹٬۰۰۰ روپیه', old: null,         badge: null },
  ],
  featured: [
    { img: 'assets/prod-3.jpg', cat: 'مردانه',    name: 'تیشرت روزمره', price: '۹۹٬۰۰۰ روپیه',  old: '۱۲۹٬۰۰۰ روپیه', badge: '۲۳٪' },
    { img: 'assets/prod-4.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۱۹٬۰۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۲۰٪' },
    { img: 'assets/prod-1.jpg', cat: 'مردانه',    name: 'تیشرت روزمره', price: '۸۹٬۰۰۰ روپیه',  old: null,         badge: null },
    { img: 'assets/prod-2.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۳۹٬۰۰۰ روپیه', old: '۱۶۹٬۰۰۰ روپیه', badge: '۱۸٪' },
  ],
};

const grid = document.getElementById('productGrid');

function renderProducts(key) {
  grid.innerHTML = PRODUCTS[key].map(p => `
    <article class="product-card">
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
      </div>
      <p class="product-cat">${p.cat}</p>
      <h4 class="product-name">${p.name}</h4>
      <div class="product-price">
        <span class="price-now">${p.price}</span>
        ${p.old ? `<span class="price-old">${p.old}</span>` : ''}
      </div>
    </article>
  `).join('');
}

renderProducts('newest');

// ---------- Tabs ----------
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderProducts(tab.dataset.tab);
  });
});

// ---------- Banner dots ----------
const dots = document.querySelectorAll('#bannerDots .dot');
let dotIndex = 0;
function setDot(i) {
  dots.forEach(d => d.classList.remove('active'));
  dots[i].classList.add('active');
  dotIndex = i;
}
dots.forEach((dot, i) => dot.addEventListener('click', () => setDot(i)));
setInterval(() => setDot((dotIndex + 1) % dots.length), 4000);

// ---------- Mobile menu ----------
document.getElementById('burger').addEventListener('click', () => {
  document.getElementById('nav').classList.toggle('open');
});

// ---------- Header shadow on scroll ----------
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});
