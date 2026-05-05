import { test } from '@playwright/test';

test('Find archive view toggle', async ({ page }) => {
  await page.goto('/vehicles-equips/equipments', { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  // Try clicking "Архивировать" without selecting anything
  const archiveBtn = page.locator('button:has-text("Архивировать")');
  const isDisabled = await archiveBtn.isDisabled().catch(() => true);
  console.log(`Archive button disabled: ${isDisabled}`);

  if (!isDisabled) {
    await archiveBtn.click();
    await page.waitForTimeout(2000);

    const modal = page.locator('.ant-modal-content:visible');
    if (await modal.count() > 0) {
      console.log('Modal appeared');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
  }

  // Look for a small icon/toggle near "Добавить оборудование"
  // Maybe it's a segmented control or dropdown
  const segmented = await page.locator('.ant-segmented-item, .ant-segmented').all();
  console.log(`Segmented controls: ${segmented.length}`);

  // Look for anything with "Архив" text
  const archiveElements = await page.locator(':text("Архив")').all();
  console.log(`Elements with "Архив": ${archiveElements.length}`);
  for (let i = 0; i < Math.min(archiveElements.length, 5); i++) {
    const tag = await archiveElements[i].evaluate(e => e.tagName).catch(() => '');
    const text = await archiveElements[i].textContent().catch(() => '');
    const visible = await archiveElements[i].isVisible().catch(() => false);
    console.log(`  [${i}] tag=${tag} visible=${visible} text="${text?.trim().substring(0, 100)}"`);
  }

  // Check the area around the header for tabs or toggles
  const header = page.locator('h1, .ant-page-header, [class*="page-header"]');
  const headerArea = header.first();
  if (await headerArea.isVisible().catch(() => false)) {
    const parent = headerArea.locator('..');
    const parentHTML = await parent.evaluate(e => e.innerHTML.substring(0, 1000)).catch(() => '');
    console.log(`\nHeader area HTML (first 1000): ${parentHTML}`);
  }

  // Check for a dropdown near the title
  const dropdowns = await page.locator('.ant-dropdown, .ant-dropdown-button').all();
  console.log(`Dropdowns: ${dropdowns.length}`);

  // Try clicking the "Добавить оборудование" area
  const addArea = page.locator('button:has-text("Добавить оборудование")').locator('..');
  const addAreaHTML = await addArea.evaluate(e => e.innerHTML.substring(0, 500)).catch(() => '');
  console.log(`Add button area HTML: ${addAreaHTML}`);

  // Look for hidden toggle
  const toolbars = await page.locator('[class*="toolbar"], [class*="actions"], [class*="controls"]').all();
  console.log(`Toolbar elements: ${toolbars.length}`);
  for (const tb of toolbars) {
    const text = await tb.textContent().catch(() => '');
    if (text?.includes('Архив')) {
      console.log(`  Found "Архив" in toolbar: ${text?.trim().substring(0, 200)}`);
    }
  }

  // Look for custom toggle (Vue component)
  const switches = await page.locator('.ant-switch').all();
  console.log(`Switches: ${switches.length}`);
  for (const sw of switches) {
    const parentText = await sw.locator('..').textContent().catch(() => '');
    console.log(`  Switch near: "${parentText?.trim().substring(0, 50)}"`);
  }
});
