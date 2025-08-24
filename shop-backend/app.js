const express = require('express');
const bodyParser = require('body-parser');
const { getStoredItems, storeItems } = require('./data/items');

const app = express();
app.use(bodyParser.json());

// Allow frontend to call API
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Utility function to safely convert price to number
function parsePrice(price) {
  if (!price) return 0; // fallback
  return Number(price.toString().replace(/,/g, '').trim());
}

// Get all items
app.get('/items', async (req, res) => {
  const storedItems = await getStoredItems();
  res.json({ items: storedItems });
});

// Get single item by id
app.get('/items/:id', async (req, res) => {
  const storedItems = await getStoredItems();
  const item = storedItems.find((item) => item.id === req.params.id);
  res.json({ item });
});

// Add new item
app.post('/items', async (req, res) => {
  const existingItems = await getStoredItems();
  let { image, company, item_name, original_price, current_price, delivery_date } = req.body;

  // Convert prices to numbers safely
  const originalPriceNum = parsePrice(original_price);
  const currentPriceNum = parsePrice(current_price);

  if (!originalPriceNum || !currentPriceNum) {
    return res.status(400).json({ message: "original_price and current_price are required" });
  }

  // Calculate discount percentage automatically
  const discount_percentage = Math.round(((originalPriceNum - currentPriceNum) / originalPriceNum) * 100);

  // Generate delivery date +7 days if not provided
  const finalDeliveryDate = delivery_date || (() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  })();

  const newItem = {
    id: Date.now().toString(),
    image,
    company,
    item_name,
    original_price: originalPriceNum,
    current_price: currentPriceNum,
    discount_percentage,
    delivery_date: finalDeliveryDate
  };

  const updatedItems = [newItem, ...existingItems];
  await storeItems(updatedItems);

  res.status(201).json({ message: 'Stored new item.', item: newItem });
});

app.listen(8080, () => console.log("✅ Backend running on http://localhost:8080"));
