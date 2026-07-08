// Generates a human-readable, sortable order number e.g. WOC-20260708-4821
const generateOrderNumber = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `WOC-${datePart}-${randomPart}`;
};

module.exports = generateOrderNumber;
