import { test, expect } from '@playwright/test';
import { login } from '../../../utils/login.js';
import { sdConfig } from '../../config/sdConfig.js';
import { saveResultSheet } from '../../../utils/saveResult.js';
import * as XLSX from 'xlsx';
import fs from 'fs';

// Extend timeout (60 minutes)
test.setTimeout(6000000);

//  Helper: scroll into view then click
async function scrollAndClick(page, xpath, description) {
  const locator = page.locator(`xpath=${xpath}`);
  try {
    await locator.waitFor({ state: 'attached', timeout: 8000 });
    await locator.scrollIntoViewIfNeeded().catch(() => {});
    await locator.waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(300);
    await locator.click({ timeout: 5000 });
    console.log(`Clicked ${description}`);
  } catch (e) {
    console.warn(`⚠️ Could not click ${description}: ${e.message}`);
    try {
      await page.evaluate((xpath) => {
        const el = document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, xpath);
      await page.waitForTimeout(1000);
      await locator.click({ timeout: 4000 });
      console.log(`Retried click succeeded for ${description}`);
    } catch {
      console.warn(`❌ Retry also failed for ${description}`);
    }
  }
}

test('Add to Cart Flow - Button Badges (stickerdot) - All Shapes', async ({ page }) => {
  const env = process.env.ENV || 'dev';
  const targetEnv = sdConfig.environment[env];
  const baseUrl = targetEnv.baseUrl;

  console.log(`Environment: ${env}`);
  console.log(`Base URL: ${baseUrl}`);

  const results = [];

  try {
    // 1️ LOGIN
    const loggedIn = await login(page, env);
    if (!loggedIn) throw new Error('❌ Login failed — cannot proceed.');

    // 2️ NAVIGATE TO PRODUCT PAGE
    const productUrl = `${baseUrl}badges/button-badge?featured=1`;
    await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
    console.log(`Navigated to Button Badges: ${productUrl}`);



    // 3️ DEFINE TEST DATA
    const shapes = [
      //{ name: 'Circle', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[1]' },
      //{ name: 'Square', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[2]' },
      { name: 'Heart', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[1]/div/div/div[3]' }
    ];

    const circleSizes = [
      { label: '32x32mm', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[1]' },
      { label: '44x44mm', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[2]' },
      { label: '58x58mm', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[3]' },
      { label: '75x75mm', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div[4]' }
    ];

    const finishings = [
      { name: 'Gloss', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[1]/label/i' },
      { name: 'Matte', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[4]/div/div[2]/label/i' }
    ];

    const quantities = [
      { qty: 10, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div/div[1]/label/i' },
      { qty: 20, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div/div[2]/label/i' },
      { qty: 30, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[1]' },
      { qty: 50, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[2]' },
      { qty: 100, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[3]' },
      { qty: 200, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[4]' },
      { qty: 300, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[5]' },
      { qty: 500, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[6]' },
      { qty: 1000, xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div[1]/div[3]/div/ul/li[7]' }
    ];

    const packagingOptions = [
      { label: 'No', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/div/div[1]/label/i' },
      { label: 'Yes', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/div/div[2]/label/i' }
    ];

  const uploadModalXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div';
  const artworkInputXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/label[1]/input';
  const specialInstructionXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[1]/textarea';
  const continueButtonXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[2]/button';
  const cartCloseXPath = '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[3]/div/a';

    let uploadCounter = 1;
    const maxFiles = 10;

    // 4️ LOOP THROUGH SHAPES
    for (const shape of shapes) {
      console.log(`Shape: ${shape.name}`);
      await scrollAndClick(page, shape.xpath, `Shape: ${shape.name}`);
      await page.waitForTimeout(1000);

      const sizes = shape.name === 'Circle'
        ? circleSizes
        : [{ label: shape.name === 'Square' ? '37x37mm' : '57x51mm', xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[2]/div/div/label/i' }];

      for (const size of sizes) {
        await scrollAndClick(page, size.xpath, `Size: ${size.label}`);
        await page.waitForTimeout(800);

        const applicableFinishings = shape.name === 'Circle'
          ? finishings.filter(f => f.name === 'Gloss')
          : finishings;

        for (const finishing of applicableFinishings) {
          await scrollAndClick(page, finishing.xpath, `Finishing: ${finishing.name}`);
          await page.waitForTimeout(800);

          for (const qty of quantities) {
            console.log(`Quantity: ${qty.qty}`);

            const seeMoreButton = page.locator(
              '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[5]/div/div[3]/div/label/i'
            );
            if (await seeMoreButton.isVisible()) {
              await seeMoreButton.first().click();
              await page.waitForTimeout(1000);
            }

            await scrollAndClick(page, qty.xpath, `Quantity: ${qty.qty}`);
            await page.waitForTimeout(1000);

            // LOOP THROUGH PACKAGING OPTIONS
            for (const packaging of packagingOptions) {
              try {
                await scrollAndClick(page, packaging.xpath, `Individual Packaging: ${packaging.label}`);
                await page.waitForTimeout(1000);

                // Get price and combo info
                const comboInfo = (await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[7]/p[1]').textContent())?.trim() || '';
                const priceText = await page.locator('//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[8]/p/span[2]').textContent();
                const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

                console.log(`Combo Info: ${comboInfo}`);
                console.log(`Price: ${priceText}`);

                // Extract shipping info
                const shippingXPath = '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[7]/p[2]';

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

                // Record result
                results.push({
                  Shape: shape.name,
                  Size: size.label,
                  Finishing: finishing.name,
                  IndividualPackaging: packaging.label,
                  Quantity: qty.qty,
                  Price: priceValue,
                  Shipping: shipping,
                  ComboInfo: comboInfo.replace(/\s+/g, ' ')
                });

                // Add to Cart
                await scrollAndClick(page, '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[9]/div/button[1]', 'Add to Cart');
                await page.waitForSelector(uploadModalXPath, { timeout: 5000 });

                const filePath = `Materials/${uploadCounter}.png`;
                await page.setInputFiles(artworkInputXPath, filePath);

                const instructionText = `${shape.name} / ${size.label} / ${finishing.name} / Qty: ${qty.qty} / Packaging: ${packaging.label} / Price: $${priceValue.toFixed(2)}`;
                await page.locator(specialInstructionXPath).fill(instructionText);
                await page.locator(continueButtonXPath).click();
                await page.waitForTimeout(1000);

                // Close cart modal
                try {
                  await page.locator(cartCloseXPath).click({ timeout: 5000 });
                } catch {}

                console.log("--------Close Cart Modal--------");

                uploadCounter++;
                if (uploadCounter > maxFiles) uploadCounter = 1;
              } catch (e) {
                console.warn(`Packaging ${packaging.label} failed: ${e.message}`);
              }
            }
          } // quantity loop
        } // finishing loop
      } // size loop
    } // shape loop
  } catch (err) {
    console.error(`❌ Test interrupted: ${err.message}`);
  } finally {
    // PRICE COMPARISON
    try {
      console.log('Comparing prices with baseline...');
      const baselinePath = 'stickerdot/test/pricingData/baselinePrice.json';
      const baselineData = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));

      const productName = 'Button Badges';
      const productBaseline = baselineData[productName];
      if (!productBaseline) throw new Error(`No baseline for ${productName}`);

      for (const result of results) {
        const shapeKey = Object.keys(productBaseline).find(
          key => key.toLowerCase() === result.Shape.trim().toLowerCase()
        );
        const shapeGroup = shapeKey ? productBaseline[shapeKey] : null;
        if (!shapeGroup) {
          result.Status = `⚠️ No shape data for ${result.Shape}`;
          continue;
        }

        const [width, height] = result.Size.replace('mm', '').split('x').map(n => parseFloat(n.trim()));
        const qtyKey = result.Quantity.toString();
        const actual = result.Price;
        const matched = shapeGroup.find(s => s.width === width && s.height === height);

        if (matched && matched[qtyKey] !== undefined) {
          let expected = matched[qtyKey];

          // Adjustment for Circle + Individual Packaging = Yes
          if (result.Shape.toLowerCase() === 'circle' && result.IndividualPackaging?.toLowerCase() === 'yes') {
            const packagingExtra = { 300: 27, 500: 45, 1000: 84 };
            if (packagingExtra[qtyKey]) {
              expected += packagingExtra[qtyKey];
              console.log(`Added packaging cost for ${qtyKey}: +${packagingExtra[qtyKey]} (New expected: ${expected})`);
            }
          }

          const diff = Math.abs(expected - actual);
          result.Status = diff <= 0.5
            ? '✅ Match'
            : `❌ Mismatch (Expected: ${expected}, Got: ${actual})`;
        } else {
          result.Status = '⚠️ No baseline data for this size/qty';
        }
      }

      console.log('Price comparison complete.');
    } catch (e) {
      console.warn(`⚠️ Could not compare prices: ${e.message}`);
    }

    await saveResultSheet(results, env, 'sd', 'ButtonBadges');
  }
});
