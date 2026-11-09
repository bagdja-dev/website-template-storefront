(() => {
  document.querySelectorAll('[data-sc-live-filter]').forEach((root) => {
    const input = root.querySelector('[data-sc-product-filter]');
    const status = root.querySelector('[data-sc-filter-results]');
    const products = Array.from(root.querySelectorAll('[data-sc-product-name]'));
    if (!input || !status || products.length === 0) return;

    input.closest('label').hidden = false;
    status.hidden = false;

    const filterProducts = () => {
      const query = input.value.trim().toLocaleLowerCase('id-ID');
      let visibleCount = 0;
      products.forEach((product) => {
        const matches = product.dataset.scProductName.includes(query);
        product.hidden = !matches;
        if (matches) visibleCount += 1;
      });
      status.textContent = query
        ? `${visibleCount} produk ditemukan`
        : `${visibleCount} produk ditampilkan`;
    };

    input.addEventListener('input', filterProducts);
    filterProducts();
  });
})();
