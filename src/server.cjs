const React = require('react');

const h = React.createElement;

function text(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback;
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
  return h('header', { className: 'sc-header' },
    h('a', { className: 'sc-brand', href: '/' },
      profile.logoUrl ? h('img', { src: profile.logoUrl, alt: text(profile.name, 'Logo') }) : null,
      h('strong', null, text(profile.name, 'Store Classic')),
    ),
    h('nav', { className: 'sc-nav', 'aria-label': 'Navigasi utama' },
      ...pages.filter((page) => page.placement !== 'footer').slice(0, 6).map((page) =>
        h('a', { href: page.isHome ? '/' : `/${page.slug}`, key: page.slug }, page.title),
      ),
      props.auth?.cartHref ? h('a', { href: props.auth.cartHref }, 'Keranjang') : null,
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
      profile.whatsapp || content.button_text ? h('a', { className: 'sc-button', href: profile.whatsapp ? `https://wa.me/${String(profile.whatsapp).replace(/\D/g, '')}` : '#', target: profile.whatsapp ? '_blank' : undefined, rel: profile.whatsapp ? 'noopener noreferrer' : undefined }, text(content.button_text, 'Hubungi Kami')) : null,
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
    h('div', { className: 'sc-product-grid' }, ...products.map((product, index) => {
      const href = props.websiteSlug ? `${props.websiteSlug}/product/${product.slug}` : `/product/${product.slug}`;
      return h('article', { className: 'sc-product', key: product.id || index },
        product.image ? h('img', { className: 'sc-product-image', src: product.image, alt: text(product.name) }) : h('div', { className: 'sc-product-placeholder' }, 'Bagdja'),
        h('div', { className: 'sc-product-copy' },
          h('h3', null, h('a', { href }, text(product.name))),
          product.priceLabel ? h('p', { className: 'sc-price' }, product.priceLabel) : product.price ? h('p', { className: 'sc-price' }, idr(product.price)) : null,
        ),
      );
    })),
  );
}

function CategoryGrid(props, section) {
  const categories = Array.isArray(props.categories) ? props.categories.slice(0, 8) : [];
  if (!categories.length) return null;
  const content = section.content || {};
  return h('div', null,
    Heading(text(content.title, 'Kategori Pilihan')),
    h('div', { className: 'sc-category-grid' }, ...categories.map((category, index) =>
      h('a', { className: 'sc-category', href: '#', key: category.id || index },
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
    whatsapp ? h('a', { className: 'sc-button sc-button-light', href: `https://wa.me/${String(whatsapp).replace(/\D/g, '')}`, target: '_blank', rel: 'noopener noreferrer' }, text(content.button_text, 'Hubungi Kami')) : null,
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

function styles() {
  return `*{box-sizing:border-box}body{margin:0}.storefront-classic{min-height:100vh;background:var(--sc-bg);color:var(--sc-text);font-family:Inter,system-ui,-apple-system,sans-serif}.sc-header{height:72px;max-width:1200px;margin:auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--sc-border)}.sc-brand{display:flex;align-items:center;gap:10px;color:var(--sc-text);text-decoration:none}.sc-brand img{width:36px;height:36px;object-fit:contain}.sc-nav{display:flex;gap:18px}.sc-nav a{color:var(--sc-muted);text-decoration:none;font-size:14px}.sc-hero{max-width:1200px;margin:auto;padding:72px 24px;display:grid;gap:48px;align-items:center}.sc-hero-with-image{grid-template-columns:minmax(0,1fr) minmax(280px,.8fr)}.sc-eyebrow{color:var(--sc-accent);text-transform:uppercase;letter-spacing:.18em;font-size:12px;font-weight:700}.sc-hero h1{font-size:clamp(40px,7vw,72px);line-height:.98;margin:12px 0 20px}.sc-lead,.sc-body{color:var(--sc-muted);line-height:1.75}.sc-hero-image{width:100%;max-height:460px;object-fit:cover;border-radius:24px}.sc-button{display:inline-flex;border-radius:999px;padding:13px 22px;background:var(--sc-accent);color:var(--sc-accent-ink);font-weight:700;text-decoration:none}.sc-section{max-width:1200px;margin:auto;padding:64px 24px;border-top:1px solid var(--sc-border)}.sc-section-heading{font-size:32px;margin:0 0 28px}.sc-center{text-align:center;max-width:760px;margin:auto}.sc-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.75fr);gap:40px;align-items:center}.sc-grid-single{grid-template-columns:1fr}.sc-about-image{width:100%;border-radius:18px}.sc-card-grid{display:grid;gap:18px}.sc-card-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-card-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sc-card{background:var(--sc-surface);border:1px solid var(--sc-border);border-radius:16px;padding:20px}.sc-feature-number{color:var(--sc-accent);font-weight:800}.sc-card h3{margin:12px 0 8px}.sc-card p{color:var(--sc-muted);line-height:1.6}.sc-product-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.sc-product{background:var(--sc-surface);border:1px solid var(--sc-border);border-radius:16px;overflow:hidden}.sc-product-image,.sc-product-placeholder{width:100%;aspect-ratio:1;object-fit:cover}.sc-product-placeholder,.sc-category-placeholder{display:grid;place-items:center;background:var(--sc-border);color:var(--sc-muted)}.sc-product-copy{padding:16px}.sc-product-copy h3{font-size:16px;margin:0}.sc-product-copy a{color:var(--sc-text);text-decoration:none}.sc-price{color:var(--sc-accent);font-weight:800;margin:10px 0 0}.sc-category-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.sc-category{aspect-ratio:4/3;border-radius:16px;overflow:hidden;text-decoration:none}.sc-category img,.sc-category-placeholder{width:100%;height:100%;object-fit:cover}.sc-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.sc-gallery img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px}.sc-faqs details{border-bottom:1px solid var(--sc-border);padding:16px 0}.sc-faqs summary{cursor:pointer;font-weight:700}.sc-faqs p{color:var(--sc-muted)}.sc-cta{background:var(--sc-accent);color:var(--sc-accent-ink);border-radius:20px;padding:36px;display:flex;align-items:center;justify-content:space-between;gap:24px}.sc-cta .sc-section-heading{margin-bottom:8px}.sc-button-light{background:var(--sc-accent-ink);color:var(--sc-accent)}.sc-contact{display:grid;gap:10px;font-style:normal}.sc-blog-image{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px}.sc-footer{max-width:1200px;margin:auto;padding:32px 24px;border-top:1px solid var(--sc-border);display:grid;gap:8px;color:var(--sc-muted)}@media(max-width:760px){.sc-header{height:auto;padding-top:14px;padding-bottom:14px}.sc-nav{display:none}.sc-hero-with-image,.sc-grid{grid-template-columns:1fr}.sc-product-grid,.sc-category-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.sc-card-grid-3,.sc-card-grid-2{grid-template-columns:1fr}.sc-cta{align-items:flex-start;flex-direction:column}}`;
}

exports.render = function render(props = {}) {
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
