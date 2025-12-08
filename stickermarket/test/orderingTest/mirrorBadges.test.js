import { test, expect } from '@playwright/test';
import { login } from '../../../utils/login.js';
import { smConfig } from '../../config/smConfig.js';
import { saveResultSheet } from '../../../utils/saveResult.js';
import * as XLSX from 'xlsx'; //  Excel export support
import fs from 'fs';

//  Extend timeout (50 min)
test.setTimeout(3000000);

//  Safe click helper
async function scrollAndClick(page, xpath, description) {
  if (page.isClosed()) {
    console.warn(` Page closed before clicking ${description}`);
    return;
  }

  const locator = page.locator(`xpath=${xpath}`);
  try {
    await locator.waitFor({ state: 'attached', timeout: 5000 });
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 5000 });
    await locator.click({ timeout: 5000 });
    console.log(` Clicked ${description}`);
  } catch (e) {
    console.warn(` Could not click ${description}: ${e.message}`);
  }
}

test(' Add to Cart Flow - Mirror Badges (stickermarket) - All Shapes', async ({ page }) => {
  const env = process.env.ENV || 'dev';
  const targetEnv = smConfig.environment[env];
  const baseUrl = targetEnv.baseUrl;

  console.log(` Environment: ${env}`);
  console.log(` Base URL: ${baseUrl}`);

  const results = []; // 📊 Collect all combinations

  try {
    // 1️ LOGIN
    const loggedIn = await login(page, env);
    if (!loggedIn) throw new Error('❌ Login failed — cannot proceed.');

    // 2️ NAVIGATE TO PRODUCT PAGE
    const productUrl = `${baseUrl}badges/mirror-badge?featured=1`;
    await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
    console.log(`✅ Navigated to Mirror Badges: ${productUrl}`);



    // 3️ DEFINE TEST DATA
    const shapes = [
      { name: 'Circle',                     xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[1]/div/div/div/label/i/em' },
    ];

    const circleSizes = [
      { label: '58x58mm',                   xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[2]/div/div[1]/label/i' },
      { label: '75x75mm',                   xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[2]/div/div[2]/label/i' },
    ];

    const finishings = [
      { name: 'Gloss',                      xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[4]/div/div[1]/label/i' },
      { name: 'Matte',                      xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[4]/div/div[2]/label/i' },
    ];

    //  Individual Packaging (Yes / No)
    const individualPackagingOptions = [
      { name: 'Yes',                        xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/div/div[1]/label/i' },
      { name: 'No',                         xpath: '//*[@id="__layout"]/div/div[1]/div[2]/section/div[1]/aside/form/div[6]/div/div[2]/label/i' },
    ];

    const quantities = [
      { qty: 10,                            xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[1]/label/i' },
      { qty: 20,                            xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[2]/label/i' },
      { qty: 30,                            xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[1]' },
      { qty: 50,                            xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[2]' },
      { qty: 100,                           xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[3]' },
      { qty: 200,                           xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[4]' },
      { qty: 300,                           xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[5]' },
      { qty: 500,                           xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[6]' },
      { qty: 1000,                          xpath: '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/ul/li[7]' },
    ];

    // XPaths for modal actions
    const uploadModalXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div';
    const artworkInputXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/label[1]/input';
    const specialInstructionXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[1]/textarea';
    const continueButtonXPath = '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[2]/button';
    const cartCloseXPath = '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[3]/div/a';

    let uploadCounter = 1;
    const maxFiles = 10;

    // 4️ LOOP THROUGH COMBINATIONS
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
                const seeMoreButton = page.locator('//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[5]/div/div[3]/div/label/i');
                if (await seeMoreButton.isVisible()) {
                  await seeMoreButton.first().click();
                  await page.waitForTimeout(1000);
                }

                await scrollAndClick(page, qty.xpath, `Quantity: ${qty.qty}`);
                await page.waitForTimeout(800);

                // Get price and combo info
                const comboInfo = (await page.locator('//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[7]/p[1]').textContent())?.trim() || '';
                const priceText = await page.locator('//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[8]/p/span[2]').textContent();
                const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

                console.log(`Combo Info: ${comboInfo}`);
                console.log(`Price: ${priceText}`);

                // Extract shipping info
                const shippingXPath = '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[7]/p[2]';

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
                IndividualPackaging: packaging.name,
                Quantity: qty.qty,
                PriceText: priceText,
                Price: priceValue,
                Shipping: shipping,
                ComboInfo: comboInfo.replace(/\s+/g, ' ')
              });

                // Add to Cart
                await scrollAndClick(page, '//*[@id="__layout"]/div/div[1]/div/section/div[1]/aside/form/div[9]/div/button[1]', 'Add to Cart');

                await page.waitForSelector(uploadModalXPath, { timeout: 5000 });
                const filePath = `Materials/${uploadCounter}.png`;
                await page.setInputFiles(artworkInputXPath, filePath);
                uploadCounter = uploadCounter >= maxFiles ? 1 : uploadCounter + 1;

                const note = `${shape.name} / ${size.label} / ${finishing.name} / Packaging: ${packaging.name} / Qty: ${qty.qty} / Price: ${priceText}`;
                await page.locator(specialInstructionXPath).fill(note);
                await page.locator(continueButtonXPath).click();
                await page.waitForTimeout(1000);
                await page.locator(cartCloseXPath).click();
                await page.waitForTimeout(1200);

               console.log(` Logged combo: ${note}`);

              } catch (err) {
                console.warn(` Skipped combo due to error: ${err.message}`);
              }
            }
          }
        }
      }
    }
  } catch (err) {
    console.error(` Test stopped early: ${err.message}`);
  } finally {
    try {
      console.log(' Comparing prices with baseline before saving...');
      const baselinePath = 'stickermarket/test/pricingData/baselinePrice.json';
      const baselineData = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));

      const productName = 'Mirror Badges';
      const productBaseline = baselineData[productName];

      for (const result of results) {
        const [width, height] = result.Size.replace('mm', '').split('x').map(Number);
        const qtyKey = result.Quantity.toString();
        const actual = result.Price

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

      console.log(` Price comparison complete for ${productName}.`);
      console.log('Note: Mirror Badges have Individual Packaging option, but no additional cost adjustment.');
    } catch (error) {
      console.warn(`⚠️ Could not compare prices: ${error.message}`);
    }

    await saveResultSheet(results, env, 'sm', 'MirrorBadges');
  }
});
