// Order form: running total, delivery address toggle and submission.
(function () {
  'use strict';

  const form = document.getElementById('order-form');
  if (!form) return;

  const TSHIRT_PRICE = 15;
  const DELIVERY_FEE = 5;
  // Order matters: it is the order lines appear in the order email.
  const PRODUCTS = [
    { id: 'tshirt-small', label: 'T-Shirts Small', price: TSHIRT_PRICE },
    { id: 'tshirt-medium', label: 'T-Shirts Medium', price: TSHIRT_PRICE },
    { id: 'tshirt-large', label: 'T-Shirts Large', price: TSHIRT_PRICE },
    { id: 'tshirt-xl', label: 'T-Shirts Xl', price: TSHIRT_PRICE },
    { id: 'tshirt-xxl', label: 'T-Shirts Xxl', price: TSHIRT_PRICE },
    { id: 'yard-signs', label: 'Yard Signs', price: 0 },
    { id: 'handheld-signs', label: 'Handheld Signs', price: 0 }
  ];

  const byId = (id) => document.getElementById(id);
  const money = (amount) => `$${amount.toFixed(2)}`;
  const quantity = (id) => Math.max(0, parseInt(byId(id).value, 10) || 0);

  const addressSection = byId('delivery-address-section');
  const addressFields = ['order-address', 'order-city', 'order-state', 'order-zip'].map(byId);
  const feeLine = byId('delivery-fee-line');
  const message = byId('order-message');
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.textContent;

  function isDelivery() {
    return form.elements['delivery-method'].value === 'delivery';
  }

  function totals() {
    const subtotal = PRODUCTS.reduce((sum, { id, price }) => sum + quantity(id) * price, 0);
    return { subtotal, total: subtotal + (isDelivery() ? DELIVERY_FEE : 0) };
  }

  function update() {
    const delivery = isDelivery();
    const { subtotal, total } = totals();
    addressSection.style.display = delivery ? 'block' : 'none';
    feeLine.style.display = delivery ? 'flex' : 'none';
    addressFields.forEach((field) => { field.required = delivery; });
    byId('subtotal').textContent = money(subtotal);
    byId('total').textContent = money(total);
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const lines = PRODUCTS
      .filter(({ id }) => quantity(id) > 0)
      .map(({ id, label }) => `${label}: ${quantity(id)}`);

    if (lines.length === 0) {
      window.PMC.showMessage(message, 'Please select at least one item to order.', 'error');
      return;
    }

    byId('hidden-total').value = money(totals().total);
    byId('hidden-order-details').value = lines.join(', ');

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
    try {
      await window.PMC.submitForm(form);
      form.reset();
      update();
      window.PMC.showMessage(message, "Thank you for your order! We'll contact you within 24 hours to confirm your order and arrange payment.", 'success');
    } catch (error) {
      console.error(error);
      window.PMC.showMessage(message, 'There was an error submitting your order. Please try again or contact us directly.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = submitLabel;
    }
  });

  update();
})();
