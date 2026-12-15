// Pinned version of the official Moyasar payment form library.
const MOYASAR_VERSION = '2.3.0';
// Base address of the library files on the jsDelivr CDN.
const MOYASAR_CDN = `https://cdn.jsdelivr.net/npm/moyasar-payment-form@${MOYASAR_VERSION}/dist`;

// Settings of the hosted Moyasar payment form.
export const moyasarConfig = {
  // Script that exposes the global Moyasar object.
  scriptUrl: `${MOYASAR_CDN}/moyasar.umd.min.js`,
  // Stylesheet that styles the payment form.
  styleUrl: `${MOYASAR_CDN}/moyasar.css`,
  // CSS selector of the element that hosts the form; it must match the class used in the payment step.
  formSelector: '.mysr-form',
  // Payment methods offered to the member.
  methods: ['creditcard', 'stcpay'],
  // Card networks accepted by the form.
  supportedNetworks: ['visa', 'mastercard', 'mada'],
};
