import { Page, Locator } from '@playwright/test';

export interface EquipmentData {
  name: string;
  type: string;
  status: string;
  inventoryNumber: string;
  serialNumber: string;
}

export class EquipmentsPage {
  readonly page: Page;
  readonly addBtn: Locator;
  readonly archiveBtn: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addBtn = page.locator('button:has-text("Добавить оборудование")');
    this.archiveBtn = page.locator('button:has-text("Архивировать")');
    this.tableRows = page.locator('.ant-table-row');
  }

  async gotoList() {
    await this.page.goto('/vehicles-equips/equipments', { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(3000);
  }

  async gotoAddForm() {
    await this.page.goto('/vehicles-equips/equipments/add', { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(3000);
  }

  async selectDropdown(fieldId: string, value?: string) {
    const input = this.page.locator(`#${fieldId}`);
    if (!(await input.isVisible().catch(() => false))) return;
    if (!(await input.isEnabled().catch(() => false))) return;
    await input.click({ force: true });
    await this.page.waitForTimeout(800);
    let options = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    let optCount = await options.count();
    for (let wait = 0; wait < 3 && optCount === 0; wait++) {
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(500);
      await input.click({ force: true });
      await this.page.waitForTimeout(800);
      options = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
      optCount = await options.count();
    }
    if (optCount === 0) {
      await this.page.keyboard.press('Escape');
      return;
    }
    if (value) {
      for (let i = 0; i < optCount; i++) {
        const text = await options.nth(i).textContent();
        if (text?.includes(value)) {
          await options.nth(i).click();
          await this.page.waitForTimeout(300);
          return;
        }
      }
    }
    await options.first().click();
    await this.page.waitForTimeout(300);
  }

  async selectDropdownAndWait(fieldId: string, value?: string, retries = 5) {
    for (let attempt = 0; attempt < retries; attempt++) {
      const input = this.page.locator(`#${fieldId}`);
      if (!(await input.isVisible().catch(() => false))) return;
      if (!(await input.isEnabled().catch(() => false))) {
        await this.page.waitForTimeout(1000);
        continue;
      }
      await input.click({ force: true });
      await this.page.waitForTimeout(800);
      const options = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
      const optCount = await options.count();
      if (optCount === 0) {
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
        continue;
      }
      if (value) {
        for (let i = 0; i < optCount; i++) {
          const text = await options.nth(i).textContent();
          if (text?.includes(value)) {
            await options.nth(i).click();
            await this.page.waitForTimeout(300);
            return;
          }
        }
      }
      await options.first().click();
      await this.page.waitForTimeout(300);
      return;
    }
  }

  async selectBrandWithModel() {
    const brandInput = this.page.locator('#addEquipment_equipmentBrand');
    if (!(await brandInput.isVisible().catch(() => false))) return;
    if (!(await brandInput.isEnabled().catch(() => false))) return;
    await brandInput.click({ force: true });
    await this.page.waitForTimeout(500);
    const brandOptions = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    const brandCount = await brandOptions.count();
    for (let b = 0; b < brandCount; b++) {
      const brandText = await brandOptions.nth(b).textContent();
      await brandOptions.nth(b).click();
      await this.page.waitForTimeout(500);
      const modelInput = this.page.locator('#addEquipment_equipmentModel');
      if (await modelInput.isEnabled().catch(() => false)) {
        await modelInput.click({ force: true });
        await this.page.waitForTimeout(500);
        const modelOpts = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
        const modelCount = await modelOpts.count();
        if (modelCount > 0) {
          await modelOpts.first().click();
          await this.page.waitForTimeout(300);
          return;
        }
        await this.page.keyboard.press('Escape');
      }
      await brandInput.click({ force: true });
      await this.page.waitForTimeout(500);
      const freshBrands = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
      if (await freshBrands.count() > b + 1) {
        continue;
      }
      break;
    }
  }

  async fillCreateForm(data: EquipmentData) {
    await this.selectDropdown('addEquipment_type', data.type);
    await this.selectDropdown('addEquipment_status', data.status);
    await this.selectDropdown('addEquipment_premises');
    await this.selectDropdown('addEquipment_garage');

    const storageField = this.page.locator('#addEquipment_storage');
    if (await storageField.isVisible().catch(() => false)) {
      await this.selectDropdown('addEquipment_storage');
    }

    await this.selectDropdownAndWait('addEquipment_organizationOwner', undefined, 5);
    await this.selectDropdown('addEquipment_organizationClient');
    await this.selectBrandWithModel();

    await this.page.locator('#addEquipment_name').fill(data.name);
    await this.page.locator('#addEquipment_inventoryNumber').fill(data.inventoryNumber);
    await this.page.locator('#addEquipment_serialNumber').fill(data.serialNumber);

    const dateInput = this.page.locator('#addEquipment_commissionDate');
    await dateInput.scrollIntoViewIfNeeded();
    await dateInput.click({ force: true });
    await this.page.waitForTimeout(300);
    await this.page.keyboard.type('01.01.2025');
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(300);
  }

  async clickSave() {
    const saveBtn = this.page.locator('button:has-text("Добавить"), button.ant-btn-primary:has-text("Добавить"):not(.ant-btn-link)').first();
    await saveBtn.click();
    await this.page.waitForTimeout(3000);

    if (this.page.url().includes('/add')) {
      const errorItems = await this.page.locator('.ant-form-item-has-error').all();
      if (errorItems.length > 0) {
        for (const item of errorItems) {
          const select = item.locator('.ant-select').first();
          if (await select.count() > 0) {
            await select.click();
            await this.page.waitForTimeout(800);
            const opts = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
            if (await opts.count() > 0) {
              await opts.first().click();
              await this.page.waitForTimeout(300);
            } else {
              await this.page.keyboard.press('Escape');
            }
          }
        }
        const retryBtn = this.page.locator('button:has-text("Добавить"), button.ant-btn-primary:has-text("Добавить"):not(.ant-btn-link)').first();
        await retryBtn.click();
        await this.page.waitForTimeout(3000);
      }
    }
  }

  private async findRowByText(searchStr: string): Promise<Locator | null> {
    const rows = this.tableRows;
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const text = await rows.nth(i).textContent();
      if (text?.includes(searchStr)) return rows.nth(i);
    }
    return null;
  }

  async searchEquipment(name: string) {
    const searchInput = this.page.locator('input[placeholder*="наименован" i]').first();
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.clear();
      await searchInput.fill(name);
      await this.page.waitForTimeout(500);
      const searchBtn = this.page.locator('button:has-text("search"), button[ref_e128]').first();
      if (await searchBtn.isVisible().catch(() => false)) {
        await searchBtn.click();
      } else {
        await this.page.keyboard.press('Enter');
      }
      await this.page.waitForTimeout(2000);
    }
  }

  async isEquipmentInList(name: string): Promise<boolean> {
    await this.page.goto('/vehicles-equips/equipments', { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(3000);
    await this.searchEquipment(name);
    return (await this.findRowByText(name)) !== null;
  }

  async selectEquipmentCheckbox(name: string) {
    await this.gotoList();
    await this.searchEquipment(name);
    const row = await this.findRowByText(name);
    if (!row) throw new Error(`Equipment "${name}" not found in list`);
    await row.locator('.ant-checkbox').first().click();
    await this.page.waitForTimeout(500);
  }

  async archiveSelectedEquipment() {
    await this.archiveBtn.click();
    await this.page.waitForTimeout(1000);
    const confirmBtn = this.page.locator('.ant-modal-content:visible button:has-text("Архивировать"), .ant-modal-content:visible button:has-text("Да"), .ant-modal-content:visible button:has-text("Подтвердить")').first();
    if (await confirmBtn.count() > 0) {
      await confirmBtn.click();
      await this.page.waitForTimeout(2000);
    }
  }

  async switchToArchiveView() {
    await this.gotoList();
    const archiveRadio = this.page.locator('.ant-radio-button-wrapper:has-text("Архив")');
    if (await archiveRadio.count() > 0) {
      await archiveRadio.click();
      await this.page.waitForTimeout(2000);
      return;
    }
    const filterBtn = this.page.locator('button:has-text("Фильтры"), button:has-text("Фильтр")');
    if (await filterBtn.count() > 0) {
      await filterBtn.first().click();
      await this.page.waitForTimeout(1000);
      const drawer = this.page.locator('.ant-drawer:visible');
      if (await drawer.count() > 0) {
        const statusFormItem = drawer.locator('.ant-form-item').filter({ hasText: 'Статус' });
        const statusSelect = statusFormItem.locator('.ant-select').first();
        if (await statusSelect.count() > 0) {
          await statusSelect.click();
          await this.page.waitForTimeout(500);
          const archiveOpt = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option:has-text("Архив"), .ant-select-dropdown:visible .ant-select-item-option:has-text("Архивировано")').first();
          if (await archiveOpt.count() > 0) {
            await archiveOpt.click();
            await this.page.waitForTimeout(500);
          } else {
            await this.page.keyboard.press('Escape');
            return;
          }
        }
        const submitBtn = drawer.locator('button:has-text("Применить"), button:has-text("Найти"), button:has-text("Поиск"), button[type="submit"]').first();
        if (await submitBtn.count() > 0) {
          await submitBtn.click();
          await this.page.waitForTimeout(2000);
        } else {
          await filterBtn.first().click();
          await this.page.waitForTimeout(2000);
        }
      }
    }
  }

  async isEquipmentInArchive(name: string): Promise<boolean> {
    await this.switchToArchiveView();
    await this.searchEquipment(name);
    return (await this.findRowByText(name)) !== null;
  }
}
