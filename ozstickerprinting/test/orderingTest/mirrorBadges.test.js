import { test, expect } from '@playwright/test';
import { login } from '../../../utils/login.js';
import { ospConfig } from '../../config/ospConfig.js';
import { saveResultSheet } from '../../../utils/saveResult.js';
import * as XLSX from 'xlsx'; // 📊 Excel export support
import fs from 'fs';

// 🕒 Extend timeout (50 min)
test.setTimeout(3000000);

// 🧭 Safe click helper
async function scrollAndClick(page, xpath, description) {
  if (page.isClosed()) {
    console.warn(`⚠️ Page closed before clicking ${description}`);
    return;
  }

  const locator = page.locator(`xpath=${xpath}`);
  try {
    await locator.waitFor({ state: 'attached', timeout: 5000 });
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 5000 });
    await locator.click({ timeout: 5000 });
    console.log(`✅ Clicked ${description}`);
  } catch (e) {
    console.warn(`⚠️ Could not click ${description}: ${e.message}`);
  }
}

test('🪞 Add to Cart Flow - Mirror Badges (ozstickerprinting) - All Shapes', async ({ page }) => {
  const env = process.env.ENV || 'dev';
  const targetEnv = ospConfig.environment[env];
  const baseUrl = targetEnv.baseUrl;

  console.log(`🌐 Environment: ${env}`);
  console.log(`🔗 Base URL: ${baseUrl}`);

  const results = []; // 📊 Collect all combinations

  try {
    // 1️⃣ LOGIN
    const loggedIn = await login(page, env);
    if (!loggedIn) throw new Error('❌ Login failed — cannot proceed.');

    // 2️⃣ NAVIGATE TO PRODUCT PAGE
    const productUrl = `${baseUrl}badges/mirror-badge?featured=1`;
    await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
    console.log(`✅ Navigated to Mirror Badges: ${productUrl}`);



    // 3️⃣ DEFINE TEST DATA
    const shapes = [
      { name: 'Circle', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[2]/div/div[1]/ul/li[1]' },
    ];

    const circleSizes = [
      { label: '58x58mm', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[3]/div/div/ul/li[1]' },
      { label: '75x75mm', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[3]/div/div/ul/li[2]' },
    ];

    const finishings = [
      { name: 'Gloss', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[4]/div/div[1]/ul/li[1]' },
      { name: 'Matte', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[4]/div/div[1]/ul/li[2]' },
    ];

    // 🧩 Individual Packaging (Yes / No)
    const individualPackagingOptions = [
      { name: 'Yes', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[6]/div/div/ul/li[1]' },
      { name: 'No', xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[6]/div/div/ul/li[2]' },
    ];

    const quantities = [
      { qty: 10, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/li[1]' },
      { qty: 20, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/li[2]' },
      { qty: 30, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[1]' },
      { qty: 50, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[2]' },
      { qty: 100, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[3]' },
      { qty: 200, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[4]' },
      { qty: 300, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[5]' },
      { qty: 500, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[6]' },
      { qty: 1000, xpath: '//*[@id="product_details"]/div[1]/aside/div[1]/section[5]/div[2]/div[1]/ul/ul/li[7]' }
    ];

    // XPaths for modal actions
    const uploadModalXPath = 'xpath=//*[@id="__layout"]/div/div[1]/header/div[3]/div';
    const artworkInputXPath = 'xpath=//*[@id="artwork_input_file"]';
    const specialInstructionXPath = 'xpath=//*[@id="__layout"]/div/div[1]/header/div[3]/div/div[2]/div[1]/textarea';
    const continueButtonXPath = 'xpath=//*[@id="__layout"]/div/div[1]/header/div[3]/div/div[2]/div[2]/div/button';
    const cartCloseXPath = 'xpath=//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[3]/div/a';

    let uploadCounter = 1;
    const maxFiles = 10;

    // 4️⃣ LOOP THROUGH COMBINATIONS
    for (const shape of shapes) {
      await scrollAndClick(page, shape.xpath, `Shape: ${shape.name}`);
      await page.waitForTimeout(800);

      const sizes = shape.name === 'Circle' ? circleSizes : [];
      for (const size of sizes) {
        await scrollAndClick(page, size.xpath, `Size: ${size.label}`);

        for (const finishing of finishings) {
          await scrollAndClick(page, finishing.xpath, `Finishing: ${finishing.name}`);

          for (const packaging of individualPackagingOptions) {
            await scrollAndClick(page, packaging.xpath, `Individual Packaging: ${packaging.name}`);

            for (const qty of quantities) {
              try {
                // Click See More if visible
                const seeMoreButton = page.locator(
                  'xpath=//*[@id="product_details"]/div[1]/aside/div[1]/section[5]//li[contains(@class,"see_more")] | //*[@id="product_details"]/div[1]/aside/div[1]/section[5]//a[contains(text(),"See More")]'
                );
                if (await seeMoreButton.isVisible()) {
                  await seeMoreButton.first().click();
                  await page.waitForTimeout(1000);
                }

                await scrollAndClick(page, qty.xpath, `Quantity: ${qty.qty}`);
                await page.waitForTimeout(800);

                // Capture info
                const comboInfo = (await page.locator('xpath=//*[@id="product_details"]/div[1]/aside/div[2]').textContent())?.trim() || '';
                const price = (await page.locator('xpath=//*[@id="product_details"]/div[1]/aside/div[3]/div[1]/h2').textContent())?.trim() || '';
                console.log(`ℹ️ comboInfo: ${comboInfo}`);
                console.log(`💰 price: ${price}`);
                
                // Add to Cart
                await scrollAndClick(page, '//*[@id="product_details"]/div[1]/aside/div[3]/div[2]/button[1]', 'Add to Cart');

                await page.waitForSelector(uploadModalXPath, { timeout: 5000 });
                const filePath = `Materials/${uploadCounter}.png`;
                await page.setInputFiles(artworkInputXPath, filePath);
                uploadCounter = uploadCounter >= maxFiles ? 1 : uploadCounter + 1;

                const note = `${shape.name} / ${size.label} / ${finishing.name} / Packaging: ${packaging.name} / Qty: ${qty.qty} / Price: ${price}`;
                await page.locator(specialInstructionXPath).fill(note);
                await page.locator(continueButtonXPath).click();
                await page.waitForTimeout(1000);
                await page.locator(cartCloseXPath).click();
                await page.waitForTimeout(1200);

                // Extract shipping info
                let shipping = '';
                const match = comboInfo.match(/dispatched around (.+)/i);
                if (match) shipping = match[1].trim();

                // Save result
                results.push({
                  Shape: shape.name,
                  Size: size.label,
                  Finishing: finishing.name,
                  IndividualPackaging: packaging.name,
                  Quantity: qty.qty,
                  Price: price,
                  Shipping: shipping,
                  ComboInfo: comboInfo.replace(/\s+/g, ' '),
                });

                console.log(`✅ Logged combo: ${note}`);
              } catch (err) {
                console.warn(`⚠️ Skipped combo due to error: ${err.message}`);
              }
            }
          }
        }
      }
    }
  } catch (err) {
    console.error(`❌ Test stopped early: ${err.message}`);
  } finally {
    try {
      console.log('🧮 Comparing prices with baseline before saving...');
      const baselinePath = 'ozstickerprinting/test/pricingData/baselinePrice.json';
      const baselineData = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));

      const productName = 'Mirror Badges';
      const productBaseline = baselineData[productName];

      for (const result of results) {
        const [width, height] = result.Size.replace('mm', '').split('x').map(Number);
        const qtyKey = result.Quantity.toString();
        const actual = parseFloat(result.Price.replace(/[^0-9.]/g, ''));

        const baselineEntry = productBaseline.find(
          e => e.width === width && e.height === height
        );

        if (baselineEntry && baselineEntry[qtyKey] !== undefined) {
          const expected = baselineEntry[qtyKey];
          const diff = Math.abs(expected - actual);
          result.Status = diff <= 0.5
            ? '✅ Match'
            : `❌ Mismatch (Expected: ${expected}, Got: ${actual})`;
        } else {
          result.Status = '⚠️ No baseline data';
        }
      }

      console.log(`🧾 Price comparison complete for ${productName}.`);
      console.log('Note: Mirror Badges have Individual Packaging option, but no additional cost adjustment.');
    } catch (error) {
      console.warn(`⚠️ Could not compare prices: ${error.message}`);
    }

    await saveResultSheet(results, env, 'osp', 'MirrorBadges');
  }
});
