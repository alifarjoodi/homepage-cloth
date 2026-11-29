/* SAKAW. — small interactions */

// ---------- Products data ----------
const PRODUCTS = {
  newest: [
    { img: 'assets/prod-1.jpg', cat: 'Men',    name: 'Casual T-shirt', price: 'Rp 126.500', old: 'Rp 149.000', badge: '10%' },
    { img: 'assets/prod-2.jpg', cat: 'Ladies', name: 'Casual T-shirt', price: 'Rp 126.500', old: 'Rp 149.000', badge: '16%' },
    { img: 'assets/prod-3.jpg', cat: 'Men',    name: 'Casual T-shirt', price: 'Rp 149.000', old: null,         badge: null },
    { img: 'assets/prod-4.jpg', cat: 'Ladies', name: 'Casual T-shirt', price: 'Rp 149.000', old: null,         badge: null },
  ],
  featured: [
    { img: 'assets/prod-3.jpg', cat: 'Men',    name: 'Casual T-shirt', price: 'Rp 99.000',  old: 'Rp 129.000', badge: '23%' },
    { img: 'assets/prod-4.jpg', cat: 'Ladies', name: 'Casual T-shirt', price: 'Rp 119.000', old: 'Rp 149.000', badge: '20%' },
    { img: 'assets/prod-1.jpg', cat: 'Men',    name: 'Casual T-shirt', price: 'Rp 89.000',  old: null,         badge: null },
    { img: 'assets/prod-2.jpg', cat: 'Ladies', name: 'Casual T-shirt', price: 'Rp 139.000', old: 'Rp 169.000', badge: '18%' },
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

// ---------- Marquee ----------
const track = document.getElementById('marqueeTrack');
const chunk = Array.from({ length: 12 }, () => '<span>SAKAW <b>+</b></span>').join('');
track.innerHTML = chunk + chunk; // duplicate for seamless loop

// ---------- Mobile menu ----------
document.getElementById('burger').addEventListener('click', () => {
  document.getElementById('nav').classList.toggle('open');
});

// ---------- Header shadow on scroll ----------
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});
