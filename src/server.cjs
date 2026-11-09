const React = require('react');

const h = React.createElement;

function text(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function tenantPath(props, path) {
  const base = text(props.websiteSlug).replace(/\/+$/, '');
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${base}${suffix}` || '/';
}

function categorySlug(label) {
  return text(label).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function AccountIcon({ name }) {
  const paths = {
    calendar: h('rect', { x: 3, y: 5, width: 18, height: 16, rx: 2 }),
    cart: h('path', { d: 'M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6' }),
    tagihan: h('path', { d: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3Z M9 8h6 M9 12h6' }),
    orders: h('path', { d: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }),
    chat: h('path', { d: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z' }),
  };
  return h('svg', {
    'aria-hidden': 'true',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'sc-account-icon',
  }, paths[name]);
}

function AccountLink({ href, label, icon }) {
  return href ? h('a', { className: 'sc-account-link', href, 'aria-label': label, title: label },
    h(AccountIcon, { name: icon }),
  ) : null;
}

function idr(value) {
  const number = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (!Number.isFinite(number)) return '';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
}

function cssVars(props) {
  const theme = { ...(props.templateTheme?.colors || {}), ...(props.websiteTheme?.colors || {}) };
  const pick = (websiteKey, templateKey, fallback) => props.websiteTheme?.colors?.[websiteKey] ?? props.templateTheme?.colors?.[templateKey] ?? fallback;
  return {
    '--sc-bg': pick('background', 'background', '#f8fafc'),
    '--sc-text': pick('text', 'text', '#172033'),
    '--sc-muted': pick('textMuted', 'muted', '#64748b'),
    '--sc-surface': pick('surface', 'surface', '#ffffff'),
    '--sc-border': pick('border', 'border', '#e2e8f0'),
    '--sc-accent': pick('accent', 'accent', '#e0679a'),
    '--sc-accent-hover': pick('accentHover', 'accent', '#c95586'),
    '--sc-accent-ink': pick('onAccent', 'onAccent', '#ffffff'),
  };
}

function Header(props) {
  const profile = props.profile || {};
  const pages = Array.isArray(props.pages) ? props.pages : [];
  const auth = props.auth || {};
  const accountItems = [
    { href: auth.cartHref, label: 'Keranjang', icon: 'cart' },
    { href: auth.ordersHref, label: 'Transaksi', icon: 'orders' },
    { href: auth.tagihanHref, label: 'Tagihan', icon: 'tagihan' },
    { href: auth.calendarHref, label: 'Kalender', icon: 'calendar' },
    { href: auth.chatHref, label: 'Inbox', icon: 'chat' },
  ].filter((item) => typeof item.href === 'string');
  const displayName = text(auth.username, 'Akun');
  const avatar = text(auth.avatar);
  return h('header', { className: 'sc-header' },
    h('a', { className: 'sc-brand', href: tenantPath(props, '/') },
      profile.logoUrl ? h('img', { src: profile.logoUrl, alt: text(profile.name, 'Logo') }) : null,
      h('strong', null, text(profile.name, 'Store Classic')),
    ),
    h('nav', { className: 'sc-nav', 'aria-label': 'Navigasi utama' },
      ...pages.filter((page) => page.placement !== 'footer').slice(0, 6).map((page) =>
        h('a', {
          href: tenantPath(props, page.isHome ? '/' : `/${encodeURIComponent(page.slug)}`),
          key: page.slug,
        }, page.title),
      ),
    ),
    h('div', { className: 'sc-account-actions' },
      auth.isLoggedIn ? accountItems.map((item) => h(AccountLink, { ...item, key: item.label })) : null,
      auth.isLoggedIn
        ? h('details', { className: 'sc-account-menu' },
            h('summary', { 'aria-label': 'Buka menu akun' },
              avatar
                ? h('img', { className: 'sc-avatar', src: avatar, alt: '' })
                : h('span', { className: 'sc-avatar sc-avatar-fallback', 'aria-hidden': 'true' }, displayName.charAt(0).toUpperCase()),
              h('span', { className: 'sc-account-name' }, displayName),
            ),
            h('div', { className: 'sc-account-dropdown' },
              ...accountItems.map((item) => h('a', { href: item.href, key: item.label }, item.label)),
              auth.profileHref ? h('a', { href: auth.profileHref }, 'Profil') : null,
              auth.logoutHref ? h('a', { href: auth.logoutHref }, 'Keluar') : null,
            ),
          )
        : auth.loginHref ? h('a', { className: 'sc-login-link', href: auth.loginHref }, 'Masuk') : null,
    ),
  );
}

function Hero(props, section) {
  const content = section?.content || {};
  const profile = props.profile || {};
  const imageUrl = text(content.image_url);
  return h('section', { className: `sc-hero${imageUrl ? ' sc-hero-with-image' : ''}` },
    h('div', { className: 'sc-hero-copy' },
      content.subtitle ? h('p', { className: 'sc-eyebrow' }, text(content.subtitle)) : null,
      h('h1', null, text(content.title, profile.name || 'Toko Pilihan')),
      h('p', { className: 'sc-lead' }, text(content.tagline || content.body, profile.tagline || 'Temukan produk terbaik untuk kebutuhan Anda.')),
      profile.whatsapp || content.button_text ? h('a', { className: 'sc-button', href: profile.whatsapp ? `https://wa.me/${String(profile.whatsapp).replace(/\D/g, '')}` : '#', rel: profile.whatsapp ? 'noopener noreferrer' : undefined }, text(content.button_text, 'Hubungi Kami')) : null,
    ),
    imageUrl ? h('img', { className: 'sc-hero-image', src: imageUrl, alt: '' }) : null,
  );
}

function Heading(title) {
  return title ? h('h2', { className: 'sc-section-heading' }, title) : null;
}

function SectionFrame(props, section, child) {
  return h('section', {
    className: 'sc-section',
    'data-bagdja-section': section.id || section.type,
  }, child);
}

function TextBlock(section) {
  const content = section.content || {};
  return h('div', { className: 'sc-center' },
    Heading(text(content.title)),
    h('p', { className: 'sc-body' }, text(content.body)),
  );
}

function About(section) {
  const content = section.content || {};
  return h('div', { className: `sc-grid ${content.image_url ? '' : 'sc-grid-single'}` },
    h('div', null, Heading(text(content.title)), h('p', { className: 'sc-body' }, text(content.body))),
    content.image_url ? h('img', { className: 'sc-about-image', src: content.image_url, alt: text(content.title, '') }) : null,
  );
}

function Features(section) {
  const content = section.content || {};
  const items = [1, 2, 3, 4].map((n) => ({
    title: text(content[`feature_${n}_title`]),
    desc: text(content[`feature_${n}_desc`]),
  })).filter((item) => item.title || item.desc);
  return h('div', null,
    Heading(text(content.title, 'Keunggulan')),
    h('div', { className: `sc-card-grid sc-card-grid-${Math.min(items.length || 3, 3)}` },
      ...items.map((item, index) => h('article', { className: 'sc-card sc-feature', key: index },
        h('span', { className: 'sc-feature-number' }, String(index + 1).padStart(2, '0')),
        h('h3', null, item.title),
        item.desc ? h('p', null, item.desc) : null,
      )),
    ),
  );
}

function ProductGrid(props, section) {
  const products = Array.isArray(props.products) ? props.products.slice(0, 8) : [];
  if (!products.length) return null;
  const content = section.content || {};
  return h('div', null,
    Heading(text(content.title, 'Produk Kami')),
    h('div', { 'data-sc-live-filter': '' },
      h('label', { className: 'sc-product-filter', hidden: true },
        h('span', null, 'Cari produk'),
        h('input', { type: 'search', 'data-sc-product-filter': '', placeholder: 'Ketik nama produk…', 'aria-label': 'Cari produk' }),
      ),
      h('p', { className: 'sc-filter-results', 'data-sc-filter-results': '', role: 'status', 'aria-live': 'polite', hidden: true }),
      h('div', { className: 'sc-product-grid' }, ...products.map((product, index) => {
        const href = tenantPath(props, `/products/${encodeURIComponent(product.slug)}`);
        return h('article', {
          className: 'sc-product',
          'data-sc-product-name': text(product.name, '').toLocaleLowerCase('id-ID'),
          key: product.id || index,
        },
          product.image ? h('img', { className: 'sc-product-image', src: product.image, alt: text(product.name) }) : h('div', { className: 'sc-product-placeholder' }, 'Bagdja'),
          h('div', { className: 'sc-product-copy' },
            h('h3', null, h('a', { href }, text(product.name))),
            product.priceLabel ? h('p', { className: 'sc-price' }, product.priceLabel) : product.price ? h('p', { className: 'sc-price' }, idr(product.price)) : null,
          ),
        );
      })),
    ),
  );
}

function CategoryGrid(props, section) {
  const categories = Array.isArray(props.categories) ? props.categories.slice(0, 8) : [];
  if (!categories.length) return null;
  const content = section.content || {};
  return h('div', null,
    Heading(text(content.title, 'Kategori Pilihan')),
    h('div', { className: 'sc-category-grid' }, ...categories.map((category, index) =>
      h('a', {
        className: 'sc-category',
        href: tenantPath(props, `/kategori/${categorySlug(category.label)}`),
        key: category.id || index,
      },
        category.images?.[0] ? h('img', { src: category.images[0], alt: text(category.label) }) : h('div', { className: 'sc-category-placeholder' }, text(category.label, 'Kategori')),
      ),
    )),
  );
}

function Gallery(section) {
  const content = section.content || {};
  const images = Array.isArray(content.images) ? content.images.filter((item) => typeof item?.url === 'string').slice(0, 8) : [];
  if (!images.length) return null;
  return h('div', null,
    Heading(text(content.title, 'Galeri')),
    h('div', { className: 'sc-gallery' }, ...images.map((image, index) => h('img', { src: image.url, alt: text(image.alt), key: index }))),
  );
}

function Faq(section, props) {
  const content = section.content || {};
  const items = Array.isArray(props.faqs) ? props.faqs.slice(0, 8) : [];
  if (!items.length) return null;
  return h('div', null,
    Heading(text(content.title, 'Pertanyaan Umum')),
    h('div', { className: 'sc-faqs' }, ...items.map((item, index) => h('details', { key: item.id || index }, h('summary', null, item.question), h('p', null, item.answer)))),
  );
}

function Locations(props, section) {
  const locations = Array.isArray(props.locations) ? props.locations.slice(0, 8) : [];
  if (!locations.length) return null;
  return h('div', null,
    Heading(text(section.content?.title, 'Lokasi')),
    h('div', { className: 'sc-card-grid sc-card-grid-3' }, ...locations.map((location, index) => h('article', { className: 'sc-card', key: location.id || index },
      h('h3', null, location.name), location.address ? h('p', null, location.address) : null, location.city ? h('p', null, location.city) : null,
    ))),
  );
}

function Blog(props, section) {
  const posts = Array.isArray(props.blogPosts) ? props.blogPosts.slice(0, 6) : [];
  if (!posts.length) return null;
  return h('div', null,
    Heading(text(section.content?.title, 'Artikel Terbaru')),
    h('div', { className: 'sc-card-grid sc-card-grid-3' }, ...posts.map((post, index) => h('article', { className: 'sc-card', key: post.slug || index },
      post.cover_image ? h('img', { className: 'sc-blog-image', src: post.cover_image, alt: text(post.title) }) : null,
      h('h3', null, post.title), post.excerpt ? h('p', null, post.excerpt) : null,
    ))),
  );
}

function Cta(props, section) {
  const content = section.content || {};
  const whatsapp = props.profile?.whatsapp;
  return h('div', { className: 'sc-cta' },
    h('div', null, Heading(text(content.title, 'Siap mulai?')), content.body ? h('p', null, content.body) : null),
    whatsapp ? h('a', { className: 'sc-button sc-button-light', href: `https://wa.me/${String(whatsapp).replace(/\D/g, '')}`, rel: 'noopener noreferrer' }, text(content.button_text, 'Hubungi Kami')) : null,
  );
}

function Contact(props, section) {
  const profile = props.profile || {};
  return h('div', null,
    Heading(text(section.content?.title, 'Hubungi Kami')),
    h('address', { className: 'sc-contact' },
      profile.whatsapp ? h('span', null, 'WhatsApp: ', profile.whatsapp) : null,
      profile.phone ? h('span', null, 'Telepon: ', profile.phone) : null,
      profile.email ? h('span', null, 'Email: ', profile.email) : null,
    ),
  );
}

function Footer(props) {
  const profile = props.profile || {};
  return h('footer', { className: 'sc-footer' },
    h('strong', null, text(profile.name, 'Store Classic')),
    profile.tagline ? h('span', null, profile.tagline) : null,
    h('small', null, 'Template package sample by Bagdja'),
  );
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Tanggal tidak tersedia'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function OrderDetailPage(props) {
  const page = props.page;
  const transaction = page?.transaction || {};
  const items = Array.isArray(transaction.items) ? transaction.items : [];
  const actionLabels = {
    'order.retry_payment': 'Lanjutkan Pembayaran',
    'order.cancel': 'Batalkan Pesanan',
    'order.complete': 'Selesai — Terima Barang',
    'order.dispute': 'Ajukan Komplain',
  };
  const actions = Array.isArray(page?.actions) ? page.actions : [];
  const shipping = transaction.shipping || null;

  return h('div', { className: 'storefront-classic sc-order-page', style: cssVars(props) },
    h('style', { dangerouslySetInnerHTML: { __html: `${styles()}${orderDetailStyles()}` } }),
    Header(props),
    h('main', { className: 'sc-order-main' },
      h('header', { className: 'sc-order-heading' },
        h('div', null,
          h('p', { className: 'sc-eyebrow' }, 'Ringkasan Pesanan'),
          h('h1', null, text(transaction.title, 'Detail Transaksi')),
          transaction.reference ? h('p', { className: 'sc-order-reference' }, 'Nomor transaksi ', h('strong', null, transaction.reference)) : null,
        ),
        h('span', { className: 'sc-order-label' }, text(transaction.paymentModeLabel, 'Sudah checkout')),
      ),
      h('section', { className: 'sc-order-status-card', 'aria-label': 'Status transaksi' },
        h('span', { className: 'sc-order-status' }, text(transaction.statusLabel, 'Status tidak tersedia')),
        transaction.progressLabel ? h('p', null, transaction.progressLabel) : null,
      ),
      h('div', { className: 'sc-order-layout' },
        h('div', { className: 'sc-order-content' },
          h('section', { className: 'sc-order-panel' },
            h('div', { className: 'sc-order-panel-heading' },
              h('h2', null, 'Detail Pemesanan'),
              h('span', null, `${items.length} item`),
            ),
            ...items.map((item, index) => h('article', { className: 'sc-order-item', key: item.key || index },
              item.image
                ? h('img', { className: 'sc-order-image', src: item.image, alt: '' })
                : h('div', { className: 'sc-order-image sc-order-image-empty', 'aria-hidden': 'true' }, text(item.name, 'P').charAt(0)),
              h('div', { className: 'sc-order-item-copy' },
                h('h3', null, text(item.name, 'Produk')),
                item.description ? h('p', { className: 'sc-order-muted' }, item.description) : null,
                h('p', { className: 'sc-order-muted' }, `${item.quantity} × ${text(item.unitPriceLabel)}${item.unit ? `/${item.unit}` : ''}`),
                item.detailHref ? h('a', { href: item.detailHref, className: 'sc-order-inline-link' }, 'Detail invoice') : null,
              ),
              h('strong', { className: 'sc-order-item-total' }, text(item.totalLabel)),
            )),
          ),
          shipping ? h('section', { className: 'sc-order-panel' },
            h('h2', null, 'Alamat Pengiriman'),
            h('dl', { className: 'sc-order-details' },
              shipping.recipient ? h('div', null, h('dt', null, 'Penerima'), h('dd', null, shipping.recipient)) : null,
              shipping.phone ? h('div', null, h('dt', null, 'No. HP'), h('dd', null, shipping.phone)) : null,
              shipping.address ? h('div', null, h('dt', null, 'Alamat'), h('dd', null, shipping.address)) : null,
            ),
          ) : null,
          transaction.courierLabel ? h('section', { className: 'sc-order-panel' },
            h('h2', null, 'Kurir Pengiriman'),
            h('p', { className: 'sc-order-muted' }, transaction.courierLabel),
          ) : null,
        ),
        h('aside', { className: 'sc-order-summary' },
          h('h2', null, 'Ringkasan'),
          h('dl', { className: 'sc-order-details' },
            h('div', null, h('dt', null, `${items.length} item`), h('dd', null, text(transaction.subtotalLabel))),
            h('div', null, h('dt', null, 'Ongkir'), h('dd', null, text(transaction.shippingLabel, 'Ditentukan penjual'))),
            h('div', { className: 'sc-order-total' }, h('dt', null, 'Total'), h('dd', null, text(transaction.totalLabel))),
            transaction.reference ? h('div', null, h('dt', null, 'Ref Number'), h('dd', null, transaction.reference)) : null,
            transaction.createdAt ? h('div', null, h('dt', null, 'Tanggal'), h('dd', null, formatDate(transaction.createdAt))) : null,
          ),
          transaction.statusMessage ? h('p', { className: 'sc-order-status-message' }, transaction.statusMessage) : null,
          actions.length ? h('div', { className: 'sc-order-actions' },
            ...actions.filter((action) => Object.hasOwn(actionLabels, action)).map((action) =>
              h('button', {
                type: 'button',
                className: `sc-button${action === 'order.cancel' || action === 'order.dispute' ? ' sc-button-secondary' : ''}`,
                'data-bagdja-action': action,
                key: action,
              }, actionLabels[action]),
            ),
            h('p', { className: 'sc-order-action-feedback', 'data-bagdja-action-feedback': '', role: 'status', 'aria-live': 'polite' }),
          ) : null,
        ),
      ),
    ),
    Footer(props),
  );
}

function orderDetailStyles() {
  return `.sc-order-main{max-width:1120px;margin:auto;padding:48px 24px 72px}.sc-order-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;padding:28px;border:1px solid var(--sc-border);border-radius:22px;background:var(--sc-surface)}.sc-order-heading h1{margin:8px 0;font-size:clamp(28px,4vw,42px);line-height:1.1}.sc-order-reference,.sc-order-muted,.sc-order-status-card p{color:var(--sc-muted);font-size:14px}.sc-order-reference strong{color:var(--sc-text);font-family:ui-monospace,monospace}.sc-order-label,.sc-order-status{display:inline-flex;align-items:center;border:1px solid var(--sc-border);border-radius:999px;padding:8px 12px;font-size:12px;font-weight:700}.sc-order-status-card{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:16px;padding:16px 20px;border:1px solid var(--sc-border);border-radius:16px;background:var(--sc-surface)}.sc-order-status-card p{margin:0}.sc-order-layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:24px;margin-top:24px;align-items:start}.sc-order-content{display:grid;gap:20px}.sc-order-panel,.sc-order-summary{padding:22px;border:1px solid var(--sc-border);border-radius:18px;background:var(--sc-surface)}.sc-order-panel h2,.sc-order-summary h2{margin:0;font-size:16px}.sc-order-panel-heading{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}.sc-order-panel-heading span{color:var(--sc-muted);font-size:12px}.sc-order-item{display:flex;align-items:center;gap:16px;padding:16px 0;border-top:1px solid var(--sc-border)}.sc-order-image{width:84px;height:84px;flex:none;border-radius:12px;object-fit:cover}.sc-order-image-empty{display:grid;place-items:center;background:var(--sc-border);color:var(--sc-muted);font-size:24px;font-weight:800}.sc-order-item-copy{min-width:0;flex:1}.sc-order-item-copy h3{margin:0 0 6px;font-size:15px}.sc-order-item-copy p{margin:4px 0}.sc-order-item-total{white-space:nowrap;color:var(--sc-accent)}.sc-order-inline-link{font-size:12px;color:var(--sc-accent);text-decoration:underline}.sc-order-details{display:grid;gap:12px;margin:18px 0 0}.sc-order-details>div{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;font-size:13px}.sc-order-details dt{color:var(--sc-muted)}.sc-order-details dd{margin:0;text-align:right;font-weight:600;overflow-wrap:anywhere}.sc-order-total{padding-top:14px;border-top:1px solid var(--sc-border);font-size:15px!important}.sc-order-total dd{font-size:20px;color:var(--sc-accent)}.sc-order-summary{position:sticky;top:24px}.sc-order-status-message{margin:18px 0 0;padding:12px;border:1px solid var(--sc-border);border-radius:12px;color:var(--sc-muted);font-size:12px;line-height:1.6}.sc-order-actions{display:grid;gap:10px;margin-top:18px}.sc-order-actions .sc-button{width:100%;justify-content:center;border:0;cursor:pointer;font:inherit;font-weight:700}.sc-order-actions .sc-button:disabled{opacity:.55;cursor:not-allowed}.sc-order-actions .sc-button-secondary{border:1px solid var(--sc-border);background:transparent;color:var(--sc-text)}.sc-order-main+.sc-footer{max-width:1120px}@media(max-width:760px){.sc-order-main{padding:28px 16px 48px}.sc-order-heading{padding:20px;align-items:flex-start;flex-direction:column}.sc-order-status-card{align-items:flex-start;flex-direction:column}.sc-order-layout{grid-template-columns:1fr}.sc-order-summary{position:static}.sc-order-panel,.sc-order-summary{padding:18px}.sc-order-item{align-items:flex-start;flex-wrap:wrap}.sc-order-image{width:68px;height:68px}.sc-order-item-total{margin-left:84px}}`;
}

function productFilterStyles() {
  return `.sc-product-filter{display:grid;gap:7px;max-width:420px;margin:0 0 20px;font-size:13px;font-weight:600}.sc-product-filter input{width:100%;padding:12px 14px;border:1px solid var(--sc-border);border-radius:12px;background:var(--sc-surface);color:var(--sc-text);font:inherit}.sc-product-filter input:focus-visible{outline:2px solid var(--sc-accent);outline-offset:2px}.sc-filter-results{margin:-10px 0 18px;color:var(--sc-muted);font-size:13px}.sc-product-filter[hidden],.sc-filter-results[hidden]{display:none}`;
}

function styles() {
  return `*{box-sizing:border-box}body{margin:0}.storefront-classic{min-height:100vh;background:var(--sc-bg);color:var(--sc-text);font-family:Inter,system-ui,-apple-system,sans-serif}.sc-header{height:72px;max-width:1200px;margin:auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--sc-border)}.sc-brand{display:flex;align-items:center;gap:10px;color:var(--sc-text);text-decoration:none}.sc-brand img{width:36px;height:36px;object-fit:contain}.sc-nav{display:flex;gap:18px}.sc-nav a{color:var(--sc-muted);text-decoration:none;font-size:14px}.sc-account-actions{display:flex;align-items:center;gap:12px}.sc-account-link{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;color:var(--sc-muted);text-decoration:none}.sc-account-link:hover,.sc-login-link:hover{background:var(--sc-border);color:var(--sc-text)}.sc-account-icon{width:20px;height:20px}.sc-account-menu{position:relative}.sc-account-menu summary{display:flex;align-items:center;gap:8px;list-style:none;cursor:pointer}.sc-account-menu summary::-webkit-details-marker{display:none}.sc-avatar{width:34px;height:34px;border-radius:50%;object-fit:cover}.sc-avatar-fallback{display:grid;place-items:center;background:var(--sc-accent);color:var(--sc-accent-ink);font-size:13px;font-weight:700}.sc-account-name{max-width:100px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.sc-account-dropdown{position:absolute;right:0;top:calc(100% + 10px);z-index:5;display:grid;min-width:190px;padding:6px;border:1px solid var(--sc-border);border-radius:12px;background:var(--sc-surface);box-shadow:0 8px 24px #0002}.sc-account-menu:not([open])>.sc-account-dropdown{display:none}.sc-account-dropdown a{padding:10px 12px;border-radius:8px;color:var(--sc-text);font-size:13px;text-decoration:none}.sc-account-dropdown a:hover{background:var(--sc-bg)}.sc-login-link{padding:9px 14px;border-radius:999px;color:var(--sc-text);font-size:13px;text-decoration:none}.sc-hero{max-width:1200px;margin:auto;padding:72px 24px;display:grid;gap:48px;align-items:center}.sc-hero-with-image{grid-template-columns:minmax(0,1fr) minmax(280px,.8fr)}.sc-eyebrow{color:var(--sc-accent);text-transform:uppercase;letter-spacing:.18em;font-size:12px;font-weight:700}.sc-hero h1{font-size:clamp(40px,7vw,72px);line-height:.98;margin:12px 0 20px}.sc-lead,.sc-body{color:var(--sc-muted);line-height:1.75}.sc-hero-image{width:100%;max-height:460px;object-fit:cover;border-radius:24px}.sc-button{display:inline-flex;border-radius:999px;padding:13px 22px;background:var(--sc-accent);color:var(--sc-accent-ink);font-weight:700;text-decoration:none}.sc-section{max-width:1200px;margin:auto;padding:64px 24px;border-top:1px solid var(--sc-border)}.sc-section-heading{font-size:32px;margin:0 0 28px}.sc-center{text-align:center;max-width:760px;margin:auto}.sc-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.75fr);gap:40px;align-items:center}.sc-grid-single{grid-template-columns:1fr}.sc-about-image{width:100%;border-radius:18px}.sc-card-grid{display:grid;gap:18px}.sc-card-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-card-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sc-card{background:var(--sc-surface);border:1px solid var(--sc-border);border-radius:16px;padding:20px}.sc-feature-number{color:var(--sc-accent);font-weight:800}.sc-card h3{margin:12px 0 8px}.sc-card p{color:var(--sc-muted);line-height:1.6}.sc-product-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.sc-product{background:var(--sc-surface);border:1px solid var(--sc-border);border-radius:16px;overflow:hidden}.sc-product-image,.sc-product-placeholder{width:100%;aspect-ratio:1;object-fit:cover}.sc-product-placeholder,.sc-category-placeholder{display:grid;place-items:center;background:var(--sc-border);color:var(--sc-muted)}.sc-product-copy{padding:16px}.sc-product-copy h3{font-size:16px;margin:0}.sc-product-copy a{color:var(--sc-text);text-decoration:none}.sc-price{color:var(--sc-accent);font-weight:800;margin:10px 0 0}.sc-category-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.sc-category{aspect-ratio:4/3;border-radius:16px;overflow:hidden;text-decoration:none}.sc-category img,.sc-category-placeholder{width:100%;height:100%;object-fit:cover}.sc-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.sc-gallery img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px}.sc-faqs details{border-bottom:1px solid var(--sc-border);padding:16px 0}.sc-faqs summary{cursor:pointer;font-weight:700}.sc-faqs p{color:var(--sc-muted)}.sc-cta{background:var(--sc-accent);color:var(--sc-accent-ink);border-radius:20px;padding:36px;display:flex;align-items:center;justify-content:space-between;gap:24px}.sc-cta .sc-section-heading{margin-bottom:8px}.sc-button-light{background:var(--sc-accent-ink);color:var(--sc-accent)}.sc-contact{display:grid;gap:10px;font-style:normal}.sc-blog-image{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px}.sc-footer{max-width:1200px;margin:auto;padding:32px 24px;border-top:1px solid var(--sc-border);display:grid;gap:8px;color:var(--sc-muted)}@media(max-width:760px){.sc-header{height:auto;min-height:72px;padding-top:14px;padding-bottom:14px}.sc-nav{display:none}.sc-account-name{display:none}.sc-hero-with-image,.sc-grid{grid-template-columns:1fr}.sc-product-grid,.sc-category-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-card-grid-3,.sc-card-grid-2{grid-template-columns:1fr}.sc-cta{align-items:flex-start;flex-direction:column}}${productFilterStyles()}`;
}

exports.render = function render(props = {}) {
  if (props.headerOnly === true) {
    return h('div', { className: 'storefront-classic', style: cssVars(props) },
      h('style', { dangerouslySetInnerHTML: { __html: `${styles()}.storefront-classic{min-height:0}@media(max-width:420px){.sc-account-actions>.sc-account-link{display:none}}` } }),
      Header(props),
    );
  }
  if (props.page?.type === 'order_detail') {
    return OrderDetailPage(props);
  }
  const sections = Array.isArray(props.sections) ? props.sections : [];
  const heroSection = sections.find((section) => section.type === 'hero');
  const contentSections = sections.filter((section) => section.type !== 'hero');

  const sectionNodes = contentSections.map((section, index) => {
    let child = null;
    switch (section.type) {
      case 'text_block': child = TextBlock(section); break;
      case 'about': child = About(section); break;
      case 'features_grid': child = Features(section); break;
      case 'services_grid':
      case 'products_grid':
      case 'featured_product': child = ProductGrid(props, section); break;
      case 'category_grid': child = CategoryGrid(props, section); break;
      case 'gallery': child = Gallery(section); break;
      case 'faq_list': child = Faq(section, props); break;
      case 'locations_list': child = Locations(props, section); break;
      case 'blog_list':
      case 'blog_collection':
      case 'blog_search': child = Blog(props, section); break;
      case 'cta': child = Cta(props, section); break;
      case 'contact': child = Contact(props, section); break;
      case 'logo_wall': child = Gallery(section); break;
      case 'testimonial': child = TextBlock(section); break;
      default: return null;
    }
    return child ? SectionFrame(props, section, child) : null;
  });

  return h('div', { className: 'storefront-classic', style: cssVars(props) },
    h('style', { dangerouslySetInnerHTML: { __html: styles() } }),
    Header(props),
    Hero(props, heroSection),
    ...sectionNodes,
    Footer(props),
  );
};
