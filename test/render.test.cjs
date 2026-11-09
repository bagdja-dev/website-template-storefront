const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { render } = require('../dist/server.cjs');

test('renders Store Classic-inspired sample with tenant props', () => {
  const element = render({
    isPreview: true,
    profile: { name: 'Toko Nusantara', tagline: 'Pilihan lengkap untuk rumah dan gaya hidup' },
    sections: [
      { id: 'hero-1', type: 'hero', content: { title: 'Produk Pilihan', body: 'Belanja mudah dan terpercaya.' } },
      { id: 'product-1', type: 'products_grid', content: { title: 'Produk Unggulan' } },
      { id: 'category-1', type: 'category_grid', content: { title: 'Kategori' } },
    ],
    products: [{ id: 'p1', name: 'Tas Kulit', slug: 'tas-kulit', price: 750000, priceLabel: 'Rp750.000', image: 'https://example.com/tas.jpg' }],
    categories: [{ id: 'c1', label: 'Anak Anak', images: [] }],
    locations: [],
    faqs: [],
    blogPosts: [],
    websiteSlug: '/fashion-store',
    pages: [
      { slug: 'home', title: 'Home', isHome: true, placement: 'header' },
      { slug: 'faq', title: 'FAQ', isHome: false, placement: 'header' },
    ],
  });
  const html = renderToStaticMarkup(element);
  assert.match(html, /Toko Nusantara/);
  assert.match(html, /Produk Pilihan/);
  assert.match(html, /Tas Kulit/);
  assert.match(html, /href="\/fashion-store\/products\/tas-kulit"/);
  assert.match(html, /href="\/fashion-store\/kategori\/anak-anak"/);
  assert.match(html, /href="\/fashion-store\/faq"/);
  assert.match(html, /class="sc-brand" href="\/fashion-store\/"/);
  assert.match(html, /class="storefront-classic"/);
});

test('uses root-relative tenant routes on custom domains', () => {
  const html = renderToStaticMarkup(render({
    websiteSlug: '',
    products: [{ id: 'p1', name: 'Tas', slug: 'tas', priceLabel: 'Rp10.000' }],
    categories: [{ id: 'c1', label: 'Tas & Dompet', images: [] }],
    sections: [
      { id: 'products', type: 'products_grid', content: {} },
      { id: 'categories', type: 'category_grid', content: {} },
    ],
  }));
  assert.match(html, /href="\/products\/tas"/);
  assert.match(html, /href="\/kategori\/tas-dompet"/);
});

test('lets the designer compose platform account routes into its own header', () => {
  const html = renderToStaticMarkup(render({
    profile: { name: 'Toko Nusantara' },
    auth: {
      isLoggedIn: true,
      username: 'Nandang',
      avatar: 'https://storage.example.test/avatar.png',
      cartHref: '/fashion-store/cart',
      ordersHref: '/fashion-store/orders',
      tagihanHref: '/fashion-store/tagihan',
      calendarHref: '/fashion-store/calendar',
      chatHref: '/fashion-store/chat',
      profileHref: '/fashion-store/profile',
    },
    pages: [{ slug: 'faq', title: 'FAQ', isHome: false, placement: 'header' }],
  }));
  assert.match(html, /class="sc-header"/);
  assert.match(html, /aria-label="Kalender"/);
  assert.match(html, /aria-label="Keranjang"/);
  assert.match(html, /href="\/fashion-store\/tagihan"/);
  assert.match(html, /aria-label="Buka menu akun"/);
  assert.match(html, /href="\/fashion-store\/profile"/);
  assert.match(html, /class="storefront-classic"/);
});

test('renders only the designer header for platform-owned interactive pages', () => {
  const html = renderToStaticMarkup(render({
    headerOnly: true,
    profile: { name: 'Toko Nusantara' },
    sections: [{ id: 'chat', type: 'chat', content: {} }],
    auth: { isLoggedIn: true, username: 'Nandang', chatHref: '/fashion-store/chat' },
  }));
  assert.match(html, /class="sc-header"/);
  assert.match(html, /aria-label="Inbox"/);
  assert.match(html, /\.sc-account-menu:not\(\[open\]\)>\.sc-account-dropdown\{display:none\}/);
  assert.match(html, /\.storefront-classic\{min-height:0\}/);
  assert.match(html, /@media\(max-width:420px\)\{\.sc-account-actions>\.sc-account-link\{display:none\}\}/);
  assert.doesNotMatch(html, /class="sc-hero/);
  assert.doesNotMatch(html, /chat-thread/);
});

test('lets the template own the full order-detail page while exposing only named action intents', () => {
  const html = renderToStaticMarkup(render({
    websiteSlug: '/fashion-store',
    profile: { name: 'Toko Nusantara' },
    page: {
      type: 'order_detail',
      transaction: {
        title: 'Detail Transaksi',
        reference: 'INV-123',
        statusLabel: 'Menunggu pembayaran',
        paymentModeLabel: 'Sudah checkout',
        createdAt: '2026-11-09T08:00:00.000Z',
        subtotalLabel: 'Rp100.000',
        shippingLabel: 'Rp10.000',
        totalLabel: 'Rp110.000',
        items: [
          {
            key: 'item-1',
            name: 'Jaket Denim',
            quantity: 1,
            unitPriceLabel: 'Rp100.000',
            totalLabel: 'Rp100.000',
            image: 'https://storage.example.test/jaket.jpg',
          },
        ],
      },
      actions: ['order.retry_payment', 'order.cancel', 'untrusted.action'],
    },
  }));
  assert.match(html, /class="storefront-classic sc-order-page"/);
  assert.match(html, /Ringkasan Pesanan/);
  assert.match(html, /Jaket Denim/);
  assert.match(html, /INV-123/);
  assert.match(html, /data-bagdja-action="order.retry_payment"/);
  assert.match(html, /data-bagdja-action="order.cancel"/);
  assert.doesNotMatch(html, /untrusted\.action/);
  assert.doesNotMatch(html, /class="sc-hero/);
});

test('builds a client enhancement bundle for accessible product filtering', () => {
  const clientBundle = readFileSync(require.resolve('../dist/client.js'), 'utf8');
  assert.match(clientBundle, /data-sc-live-filter/);
  assert.match(clientBundle, /addEventListener\('input'/);
  assert.match(clientBundle, /data-sc-filter-results/);
});

test('renders safely with empty props', () => {
  const html = renderToStaticMarkup(render());
  assert.match(html, /Store Classic/);
});
