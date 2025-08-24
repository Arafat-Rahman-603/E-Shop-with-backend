const fs = require('fs').promises;
const path = require('path');

const filePath = path.join(__dirname, '..', 'items.json');

// Read items.json
async function getStoredItems() {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data).items || [];
  } catch (err) {
    return [];
  }
}

// Write items.json
async function storeItems(items) {
  await fs.writeFile(filePath, JSON.stringify({ items: items }, null, 2));
}

module.exports = { getStoredItems, storeItems };
