import { test } from '@playwright/test';

test('Debug equipment flow', async ({ page }) => {
  await page.goto('/vehicles-equips/equipments/add', { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  // Select type
  console.log('Selecting type...');
  await page.locator('#addEquipment_type').click({ force: true });
  await page.waitForTimeout(800);
  const typeOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log('Type options:', typeOpts.map(t => t.trim()));
  const typeOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option:has-text("Стационарное")').first();
  if (await typeOpt.count() > 0) await typeOpt.click();
  else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await page.waitForTimeout(1500);

  // Check brand enabled
  const brandEnabled = await page.locator('#addEquipment_equipmentBrand').isEnabled().catch(() => false);
  console.log('Brand enabled after type:', brandEnabled);

  if (brandEnabled) {
    // Click brand dropdown
    await page.locator('#addEquipment_equipmentBrand').click({ force: true });
    await page.waitForTimeout(800);
    const brandOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    console.log('Brand options:', brandOpts.map(t => t.trim()));
    // Select first brand
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
    await page.waitForTimeout(1500);

    // Check model enabled
    const modelEnabled = await page.locator('#addEquipment_equipmentModel').isEnabled().catch(() => false);
    console.log('Model enabled after brand:', modelEnabled);
    if (modelEnabled) {
      await page.locator('#addEquipment_equipmentModel').click({ force: true });
      await page.waitForTimeout(800);
      const modelOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
      console.log('Model options:', modelOpts.map(t => t.trim()));
      if (modelOpts.length > 0) {
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
      } else {
        console.log('No model options! Need to try different brand or add model.');
        await page.keyboard.press('Escape');
      }
    }
  }

  // Check if garage field appeared
  const garageVisible = await page.locator('#addEquipment_garage').isVisible().catch(() => false);
  console.log('Garage visible:', garageVisible);

  // Select premises
  console.log('Selecting premises...');
  await page.locator('#addEquipment_premises').click({ force: true });
  await page.waitForTimeout(800);
  const premisesOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log('Premises options:', premisesOpts.map(t => t.trim()));
  if (premisesOpts.length > 0) {
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
    await page.waitForTimeout(1000);
  } else {
    console.log('No premises options!');
    await page.keyboard.press('Escape');
  }

  // Check garage after premises
  const garageAfterPremises = await page.locator('#addEquipment_garage').isVisible().catch(() => false);
  console.log('Garage visible after premises:', garageAfterPremises);

  // List all visible fields now
  console.log('\n--- All visible fields ---');
  const items = await page.locator('.ant-form-item:visible').all();
  for (const item of items) {
    const label = await item.locator('label').textContent().catch(() => '');
    const input = item.locator('input, select, textarea').first();
    const id = await input.getAttribute('id').catch(() => '');
    const enabled = await input.isEnabled().catch(() => false);
    const required = await item.locator('.ant-form-item-required').count().catch(() => 0);
    const isSelect = await input.evaluate(e => e.closest('.ant-select') !== null).catch(() => false);
    if (id) console.log(`  "${label?.trim()}" id="${id}" enabled=${enabled} required=${required > 0} isSelect=${isSelect}`);
  }

  // Try save button
  console.log('\n--- Buttons ---');
  const buttons = await page.locator('button:visible').all();
  for (const btn of buttons) {
    const text = await btn.textContent().catch(() => '');
    const isPrimary = (await btn.getAttribute('class')?.catch(() => '') || '').includes('ant-btn-primary');
    const disabled = await btn.isDisabled().catch(() => true);
    console.log(`  "${text?.trim()}" primary=${isPrimary} disabled=${disabled}`);
  }
});

test('Debug vehicle Далее flow', async ({ page }) => {
  await page.goto('/vehicles-equips/vehicles/add', { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  // Fill step 1 basics
  await page.locator('#addVehicle_stateRegistrationMark').fill('Т999АА77');
  await page.locator('#addVehicle_mileage_startMileage').fill('100');

  // Select fuel type
  await page.locator('#addVehicle_fuelType_id').click({ force: true });
  await page.waitForTimeout(800);
  const fuelOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log('Fuel options:', fuelOpts.map(t => t.trim()));
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option:has-text("АИ-95")').first().click();
  await page.waitForTimeout(500);

  // Select brand
  await page.locator('#addVehicle_brand').click({ force: true });
  await page.waitForTimeout(800);
  const brandOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  console.log('Brand options (first 5):', brandOpts.slice(0, 5).map(t => t.trim()));
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await page.waitForTimeout(1000);

  // Check model
  const modelEnabled = await page.locator('#addVehicle_model').isEnabled().catch(() => false);
  console.log('Model enabled:', modelEnabled);
  if (modelEnabled) {
    await page.locator('#addVehicle_model').click({ force: true });
    await page.waitForTimeout(800);
    const modelOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    console.log('Model options (first 5):', modelOpts.slice(0, 5).map(t => t.trim()));
    if (modelOpts.length > 0) {
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
    } else {
      console.log('No model options!');
      await page.keyboard.press('Escape');
    }
  }

  // Fill date
  const dateInput = page.locator('#addVehicle_commissionDate');
  await dateInput.scrollIntoViewIfNeeded();
  await dateInput.click({ force: true });
  await page.waitForTimeout(500);
  await page.keyboard.type('01.01.2025');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);

  // Click Далее
  console.log('\nClicking Далее...');
  await page.locator('button.ant-btn-primary:has-text("Далее")').click();
  await page.waitForTimeout(3000);

  // Check what's on step 2
  console.log('\n--- After first Далее ---');
  const step2Items = await page.locator('.ant-form-item:visible').all();
  console.log(`Step 2 form items (${step2Items.length}):`);
  for (const item of step2Items) {
    const label = await item.locator('label').textContent().catch(() => '');
    const input = item.locator('input, select, textarea').first();
    const id = await input.getAttribute('id').catch(() => '');
    const required = await item.locator('.ant-form-item-required').count().catch(() => 0);
    const isSelect = await input.evaluate(e => e.closest('.ant-select') !== null).catch(() => false);
    if (id) console.log(`  "${label?.trim()}" id="${id}" required=${required > 0} isSelect=${isSelect}`);
  }

  // Buttons after Далее
  console.log('\n--- Buttons after Далее ---');
  const buttons2 = await page.locator('button:visible').all();
  for (const btn of buttons2) {
    const text = await btn.textContent().catch(() => '');
    const isPrimary = (await btn.getAttribute('class')?.catch(() => '') || '').includes('ant-btn-primary');
    const disabled = await btn.isDisabled().catch(() => true);
    console.log(`  "${text?.trim()}" primary=${isPrimary} disabled=${disabled}`);
  }
});
