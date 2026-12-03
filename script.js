/* SAKAW. — small interactions + eshobe-cms client */

// ---------- Fallback Products data (used when CMS is unreachable or empty) ----------
const FALLBACK_PRODUCTS = {
  newest: [
    { img: 'assets/prod-1.jpg', cat: 'مردانه', name: 'تیشرت روزمره', price: '۱۲۶٬۵۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۱۰٪' },
    { img: 'assets/prod-2.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۲۶٬۵۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۱۶٪' },
    { img: 'assets/prod-3.jpg', cat: 'مردانه', name: 'تیشرت روزمره', price: '۱۴۹٬۰۰۰ روپیه', old: null, badge: null },
    { img: 'assets/prod-4.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۴۹٬۰۰۰ روپیه', old: null, badge: null },
  ],
  featured: [
    { img: 'assets/prod-3.jpg', cat: 'مردانه', name: 'تیشرت روزمره', price: '۹۹٬۰۰۰ روپیه', old: '۱۲۹٬۰۰۰ روپیه', badge: '۲۳٪' },
    { img: 'assets/prod-4.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۱۹٬۰۰۰ روپیه', old: '۱۴۹٬۰۰۰ روپیه', badge: '۲۰٪' },
    { img: 'assets/prod-1.jpg', cat: 'مردانه', name: 'تیشرت روزمره', price: '۸۹٬۰۰۰ روپیه', old: null, badge: null },
    { img: 'assets/prod-2.jpg', cat: 'زنانه', name: 'تیشرت روزمره', price: '۱۳۹٬۰۰۰ روپیه', old: '۱۶۹٬۰۰۰ روپیه', badge: '۱۸٪' },
  ],
};

let PRODUCTS = {
  newest: [...FALLBACK_PRODUCTS.newest],
  featured: [...FALLBACK_PRODUCTS.featured],
};

let currentTab = 'newest';
const grid = document.getElementById('productGrid');

// ---------- eshobe-cms helpers ----------
const CMS_BASE = (window.ESHOBE_CMS_URL || '').replace(/\/+$/, '');

function toPersianDigits(str) {
  return String(str).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

function formatCmsPrice(amount, currency = 'IRT', locale = 'fa') {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  const isFa = locale === 'fa';
  const formatted = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US').format(amount);
  const units = {
    IRT: isFa ? 'تومان' : 'Toman',
    IRR: isFa ? 'ریال' : 'Rial',
    USD: '$',
    EUR: '€',
  };
  const unit = units[currency] || currency;
  if (currency === 'USD' || currency === 'EUR') {
    return `${unit}${formatted}`;
  }
  return `${formatted} ${unit}`;
}

function resolveMediaUrl(media, site) {
  if (!media) return null;
  const rawUrl = typeof media === 'string' ? media : media.url;
  if (!rawUrl) return null;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  if (CMS_BASE) return `${CMS_BASE}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
  if (site?.media?.origin) {
    try {
      return new URL(rawUrl, site.media.origin).href;
    } catch {
      return rawUrl;
    }
  }
  return rawUrl;
}

function mapCmsProduct(doc, site, fallbackImg) {
  const currency = site?.store?.currency || 'IRT';
  const locale = site?.defaultLocale || 'fa';
  const img = resolveMediaUrl(doc.image, site) || fallbackImg || 'assets/prod-1.jpg';
  const firstCat = Array.isArray(doc.categories) && doc.categories.length > 0 ? doc.categories[0] : null;
  const cat = (firstCat && typeof firstCat === 'object' ? firstCat.title || firstCat.name : '') || 'محصولات';
  const hasDiscount = typeof doc.compareAtPrice === 'number' && typeof doc.price === 'number' && doc.compareAtPrice > doc.price;
  const pct = hasDiscount ? Math.round(((doc.compareAtPrice - doc.price) / doc.compareAtPrice) * 100) : null;

  return {
    img,
    cat,
    name: doc.title || 'محصول',
    price: formatCmsPrice(doc.price, currency, locale),
    old: hasDiscount ? formatCmsPrice(doc.compareAtPrice, currency, locale) : null,
    badge: pct ? `${locale === 'fa' ? toPersianDigits(pct) : pct}٪` : null,
  };
}

function renderProducts(key) {
  currentTab = key;
  const items = PRODUCTS[key] || [];
  grid.innerHTML = items.map((p) => `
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

async function hydrateFromCms() {
  try {
    const siteRes = await fetch(`${CMS_BASE}/api/site`, { headers: { Accept: 'application/json' } });
    if (!siteRes.ok) return;
    const site = await siteRes.json();
    const locale = site.defaultLocale || 'fa';

    // Apply branding if provided by CMS
    const displayName = site.branding?.displayName || site.name;
    if (displayName) {
      document.title = displayName;
    }
    const logoMedia = site.branding?.primaryLogo || site.branding?.logo;
    const logoUrl = resolveMediaUrl(logoMedia, site);
    if (logoUrl) {
      const logoImg = document.querySelector('.logo-img');
      if (logoImg) {
        logoImg.src = logoUrl;
        if (displayName) logoImg.alt = displayName;
      }
    }

    // Fetch products from CMS
    const prodRes = await fetch(
      `${CMS_BASE}/api/products?locale=${encodeURIComponent(locale)}&limit=8&sort=-createdAt&depth=1`,
      { headers: { Accept: 'application/json' } },
    );
    if (prodRes.ok) {
      const prodData = await prodRes.json();
      const docs = Array.isArray(prodData.docs) ? prodData.docs : [];
      if (docs.length > 0) {
        const mapped = docs.map((d, i) =>
          mapCmsProduct(d, site, FALLBACK_PRODUCTS.newest[i % FALLBACK_PRODUCTS.newest.length].img),
        );
        PRODUCTS.newest = mapped.slice(0, 4);
        PRODUCTS.featured = mapped.length > 4 ? mapped.slice(4, 8) : [...mapped].reverse().slice(0, 4);
        renderProducts(currentTab);
      }
    }

    // Fetch categories from CMS (optional)
    const catRes = await fetch(
      `${CMS_BASE}/api/categories?locale=${encodeURIComponent(locale)}&limit=5&depth=1`,
      { headers: { Accept: 'application/json' } },
    );
    if (catRes.ok) {
      const catData = await catRes.json();
      const catDocs = Array.isArray(catData.docs) ? catData.docs : [];
      const catGrid = document.querySelector('.cat-grid');
      if (catDocs.length > 0 && catGrid) {
        const fallbackImgs = ['assets/cat-men.jpg', 'assets/cat-ladies.jpg', 'assets/cat-kids.jpg', 'assets/cat-1.jpg', 'assets/cat-2.jpg'];
        catGrid.innerHTML = catDocs.map((c, i) => {
          const title = c.title || c.name || 'دسته‌بندی';
          const img = resolveMediaUrl(c.image, site) || fallbackImgs[i % fallbackImgs.length];
          return `
            <a href="#products" class="cat-card">
              <img src="${img}" alt="${title}" />
              <span>${title}</span>
            </a>
          `;
        }).join('');
      }
    }
  } catch {
    // Graceful fallback: keep static content when CMS is offline
  }
}

hydrateFromCms();

// ---------- Tabs ----------
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    renderProducts(tab.dataset.tab);
  });
});

// ---------- Banner dots ----------
const dots = document.querySelectorAll('#bannerDots .dot');
let dotIndex = 0;
function setDot(i) {
  dots.forEach((d) => d.classList.remove('active'));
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
