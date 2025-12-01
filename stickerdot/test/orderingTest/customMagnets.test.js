import { test, expect } from '@playwright/test';
import { login } from '../../../utils/login.js';
import { sdConfig } from '../../config/sdConfig.js';
import { saveResultSheet } from '../../../utils/saveResult.js';
import * as XLSX from 'xlsx'; //  Excel export support
import fs from 'fs';

// Extend timeout (default 60s → 50min)
test.setTimeout(6000000);

//  Helper: scroll into view then click
async function scrollAndClick(page, xpath, description) {
  const locator = page.locator(`xpath=${xpath}`);
  try {
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 4000 });
    await locator.click();
    console.log(`Clicked ${description}`);
  } catch (e) {
    console.warn(`Could not click ${description}: ${e.message}`);
  }
}

test('🛒 Add to Cart Flow - Custom Magnets (stickerdot) - All Shapes', async ({ page }) => {
  const env = process.env.ENV || 'dev';
  const targetEnv = sdConfig.environment[env];
  const baseUrl = targetEnv.baseUrl;

  console.log(`Environment: ${env}`);
  console.log(`Base URL: ${baseUrl}`);

  // 1️ LOGIN FIRST
  const loggedIn = await login(page, env);
  if (!loggedIn) throw new Error('❌ Login failed — cannot proceed.');

  // 2️ NAVIGATE TO Custom Magnets PRODUCT PAGE
  const productUrl = `${baseUrl}magnets/custom-magnet?featured=1`;
  await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
  console.log(`Navigated to Custom Magnets: ${productUrl}`);



  // 3️ DEFINE TEST DATA
    const shapes = [
      // { name: 'Circle',         xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[1]/label/i/em' },
      { name: 'Rectangle',      xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[2]/label/i' },
      { name: 'Custom',         xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[3]/label/i' }
    ];

    const circleSizes = [
      { label: '30x30mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[1]/label/i' },
      { label: '35x35mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[2]/label/i' },
      { label: '40x40mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[3]/label/i' },
      { label: '45x45mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[4]/label/i' },
      { label: '50x50mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[5]/label/i' },
      { label: '55x55mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[6]/label/i' },
    ];

    const rectangleSizes = [
      { label: '53x33mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[1]/label/i' },
      { label: '55x38mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[2]/label/i' },
      { label: '60x41mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[3]/label/i' },
      { label: '65x45mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[4]/label/i' },
      { label: '80x55mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[5]/label/i' },
      { label: '90x65mm',       xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[6]/label/i' },
    ];

    const customQuantities = [
      { qty: 50,                xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[1]/label/i' },
      { qty: 100,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[2]/label/i' },
      { qty: 200,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[1]' },
      { qty: 300,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[2]' },
      { qty: 500,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[3]' },
      { qty: 1000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[4]' },
      { qty: 2000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[5]' },
      { qty: 5000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/ul/li[6]' },
    ];

    const quantities = [
      { qty: 50,                xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[1]/label/i' },
      { qty: 100,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[2]/label/i' },
      { qty: 200,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[1]' },
      { qty: 300,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[2]' },
      { qty: 500,               xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[3]' },
      { qty: 1000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[4]' },
      { qty: 2000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[5]' },
      { qty: 5000,              xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/ul/li[6]' },
    ];

  const uploadModalXPath          = '//*[@id="__layout"]/div/div[1]/header/div[3]/div';
  const artworkInputXPath         = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/label[1]/input';
  const specialInstructionXPath   = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[1]/textarea';
  const continueButtonXPath       = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[2]/button';
  const cartCloseXPath            = '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[3]/div/a';

  let uploadCounter = 1;
  const maxFiles = 10;

  const results = []; //  store all test results

  try {
  // 4️ MAIN TEST LOOP
  for (const shape of shapes) {
    console.log(`Shape: ${shape.name}`);
    await scrollAndClick(page, shape.xpath, `Shape: ${shape.name}`);
    await page.waitForTimeout(1000);

    let sizes = [];
    if (shape.name === 'Circle') sizes = circleSizes;
    else if (shape.name === 'Rectangle') sizes = rectangleSizes;
    else if (shape.name === 'Custom') {
      sizes = [
        { width: 30, height: 30 },
        { width: 50, height: 50 },
        { width: 60, height: 60 },
        { width: 80, height: 80 },
        { width: 100, height: 100 },
        { width: 125, height: 125 },
        { width: 150, height: 150 },
        { width: 200, height: 200 },
        { width: 300, height: 300 },
        { width: 450, height: 350 },
      ];
    }

    for (const size of sizes) {
      if (shape.name === 'Custom') {
        // CUSTOM SIZE LOGIC
        const widthInput = page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div[1]/label[1]/input');
        const heightInput = page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div[1]/label[2]/input');
        const priceLocator = page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/p/span[2]');

        console.log(`Custom Size: ${size.width}x${size.height}`);
        const oldPrice = (await priceLocator.textContent())?.trim() || '';

        await widthInput.click();
        await widthInput.fill(''); // Clear first
        await widthInput.type(size.width.toString(), { delay: 50 });

        await heightInput.click();
        await heightInput.fill('');
        await heightInput.type(size.height.toString(), { delay: 50 });

        const newPrice = (await priceLocator.textContent())?.trim() || '';
        if (oldPrice !== newPrice) console.log(`✅ Price updated from ${oldPrice} → ${newPrice}`);
        else console.warn(`⚠️ Price did not update for ${size.width}x${size.height}`);

        let currentQuantities = quantities;
        if (shape.name === 'Custom') currentQuantities = customQuantities;
        //  Proceed to quantities (no finishing)
        for (const qty of currentQuantities) {
  
          console.log(` Quantity: ${qty.qty}`);

          // Expand quantities if needed
          const seeMoreButton = page.locator(
            '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[3]/div/div[3]/div/label/i'
          );
          if (await seeMoreButton.isVisible()) {
            await seeMoreButton.first().click();
            await page.waitForTimeout(1000);
          }

          await scrollAndClick(page, qty.xpath, `Quantity: ${qty.qty}`);
          await page.waitForTimeout(1000);

          // Capture combo info and price
          const comboInfo = (await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/p[1]').textContent())?.trim() || '';
          const price = (await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/p/span[2]').textContent())?.trim() || '';
          console.log(`comboInfo: ${comboInfo}`);
          console.log(`price: ${price}`);

          // Extract shipping info
          const shippingXPath = '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/p[2]';

          // Try to extract from comboInfo first
          let shipping = '';
          const match = comboInfo.match(/dispatched around (.+)/i);

          if (match) {
              shipping = match[1].trim();
          } else {
              // Actually READ the text from the page
              shipping = await page.locator(shippingXPath).textContent();
              shipping = shipping?.trim() || '';
          }

          console.log(`Shipping Info: ${shipping}`);

          // Save result
          results.push({
            Shape: shape.name,
            Size: `${size.width}x${size.height}`,
            Quantity: qty.qty,
            Price: price,
            Shipping: shipping,
            ComboInfo: comboInfo.replace(/\s+/g, ' '),
          });

          //  Add to cart + upload
          await scrollAndClick(page, '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/div/button[1]', 'Add to Cart');
          try {
            await page.waitForSelector(uploadModalXPath, { timeout: 5000 });
          } catch {
            console.warn('⚠️ Upload modal did not appear — skipping this qty.');
            continue;
          }

          const filePath = `Materials/${uploadCounter}.png`;
          await page.setInputFiles(artworkInputXPath, filePath).catch(() => {});
          console.log(`Uploaded: ${filePath}`);
          uploadCounter = uploadCounter >= maxFiles ? 1 : uploadCounter + 1;

          const instructionText = `${shape.name} / ${size.width}x${size.height} / Qty: ${qty.qty} / Price: ${price}`;
          await page.locator(specialInstructionXPath).fill(instructionText);
          console.log(`illed instruction: ${instructionText}`);

          await page.locator(continueButtonXPath).click();
          console.log('Clicked Continue.');
          await page.waitForTimeout(1000);

          // Close cart modal
          try {
            await page.locator(cartCloseXPath).waitFor({ state: 'visible', timeout: 8000 });
            await page.locator(cartCloseXPath).click();
            console.log('Closed cart modal.');
          } catch {
            console.warn('Cart close button not visible; continuing.');
          }

          await page.waitForTimeout(1200);
        }
      } else {
        // CIRCLE & RECTANGLE — NO FINISHING
        console.log('Circle/Rectangle Loop');
        console.log(`Size: ${size.label}`);
        await scrollAndClick(page, size.xpath, `Size: ${size.label}`);
        await page.waitForTimeout(200);

        for (const qty of quantities) {
          console.log(`Quantity: ${qty.qty}`);

          // Expand quantities if needed
         const seeMoreButton = page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[3]/div/label/i');

          if (await seeMoreButton.isVisible()) {
            await seeMoreButton.first().click();
            await page.waitForTimeout(800);
          }

          await scrollAndClick(page, qty.xpath, `Quantity: ${qty.qty}`);
          await page.waitForTimeout(800);

          // Capture combo info and price
          const comboInfo = (await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/p[1]').textContent())?.trim() || '';
          const price = (await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/p/span[2]').textContent())?.trim() || '';
          console.log(`comboInfo: ${comboInfo}`);
          console.log(`price: ${price}`);

          // Extract shipping info
          const shippingXPath = '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/p[2]';

          // Try to extract from comboInfo first
          let shipping = '';
          const match = comboInfo.match(/dispatched around (.+)/i);

          if (match) {
              shipping = match[1].trim();
          } else {
              // Actually READ the text from the page
              shipping = await page.locator(shippingXPath).textContent();
              shipping = shipping?.trim() || '';
          }

          console.log(`Shipping Info: ${shipping}`);

          // Save result
          results.push({
            Shape: shape.name,
            Size: size.label,
            Quantity: qty.qty,
            Price: price,
            Shipping: shipping,
            ComboInfo: comboInfo.replace(/\s+/g, ' '),
          });

          //  Add to cart + upload
          await scrollAndClick(page, '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[7]/div/button[1]');
          try {
            await page.waitForSelector(uploadModalXPath, { timeout: 5000 });
          } catch {
            console.warn('⚠️ Upload modal did not appear — skipping this qty.');
            continue;
          }

          const filePath = `Materials/${uploadCounter}.png`;
          await page.setInputFiles(artworkInputXPath, filePath).catch(() => {});
          console.log(`Uploaded: ${filePath}`);
          uploadCounter = uploadCounter >= maxFiles ? 1 : uploadCounter + 1;

          const instructionText = `${shape.name} / ${size.label} / Qty: ${qty.qty} / Price: ${price}`;
          await page.locator(specialInstructionXPath).fill(instructionText);
          console.log(`Filled instruction: ${instructionText}`);

          await page.locator(continueButtonXPath).click();
          console.log('Clicked Continue.');
          await page.waitForTimeout(1000);

          // Close cart modal
          try {
            await page.locator(cartCloseXPath).waitFor({ state: 'visible', timeout: 8000 });
            await page.locator(cartCloseXPath).click();
            console.log('Closed cart modal.');
          } catch {
            console.warn('Cart close button not visible; continuing.');
          }

          await page.waitForTimeout(1200);
        }
      }
    }
  }} catch (err) {
    console.error(`❌ Test interrupted due to error: ${err.message}`);
   } finally {
  try {
    console.log('Comparing prices with baseline...');
    const baselinePath = 'stickerdot/test/pricingData/baselinePrice.json';
    const baselineData = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));

    // Fixed product name
    const productName = 'Custom Magnets';
    const productBaseline = baselineData[productName];
    if (!productBaseline) throw new Error(`No baseline for: ${productName}`);

    for (const result of results) {
      const shape = result.Shape.trim();
      const shapeGroup = productBaseline[shape];

      if (!shapeGroup) {
        result.Status = `⚠️ No shape data for ${shape}`;
        continue;
      }

      const [width, height] = result.Size.replace('mm', '').split('x').map(n => parseFloat(n.trim()));
      const qtyKey = result.Quantity.toString();
      const actual = parseFloat(result.Price.replace(/[^0-9.]/g, ''));

      // Find matching size in that shape group
      const matched = shapeGroup.find(s => s.width === width && s.height === height);

      if (matched && matched[qtyKey] !== undefined) {
        const expected = matched[qtyKey];
        const diff = Math.abs(expected - actual);
        result.Status = diff <= 0.5 ? '✅ Match' : `❌ Mismatch (Expected: ${expected}, Got: ${actual})`;
      } else {
        result.Status = '⚠️ No baseline data for this size/qty';
      }
    }

    console.log('Price comparison complete.');
  } catch (e) {
    console.warn(`⚠️ Could not compare prices: ${e.message}`);
  }

  await saveResultSheet(results, env, 'sd', 'CustomMagnets');
}

});

