const test = require('node:test');
const assert = require('node:assert/strict');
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
    ],
    products: [{ id: 'p1', name: 'Tas Kulit', slug: 'tas-kulit', price: 750000, priceLabel: 'Rp750.000', image: 'https://example.com/tas.jpg' }],
    categories: [],
    locations: [],
    faqs: [],
    blogPosts: [],
  });
  const html = renderToStaticMarkup(element);
  assert.match(html, /Toko Nusantara/);
  assert.match(html, /Produk Pilihan/);
  assert.match(html, /Tas Kulit/);
  assert.match(html, /class="storefront-classic"/);
});

test('renders safely with empty props', () => {
  const html = renderToStaticMarkup(render());
  assert.match(html, /Store Classic/);
});
