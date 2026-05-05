import { Page, Locator } from '@playwright/test';

export interface VehicleData {
  stateRegistrationMark: string;
  startMileage: string;
  fuelType: string;
  brand: string;
  manufactureDate: string;
  chassisNumber: string;
  identificationNumber: string;
  engineNumber: string;
  maxMass: string;
}

export class VehiclesPage {
  readonly page: Page;
  readonly archiveBtn: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.archiveBtn = page.locator('button:has-text("Архивировать")');
    this.tableRows = page.locator('.ant-table-row');
  }

  async gotoList() {
    await this.page.goto('/vehicles-equips/vehicles', { waitUntil: 'load' });
    await this.page.waitForTimeout(2000);
  }

  async gotoAddForm() {
    await this.page.goto('/vehicles-equips/vehicles/add', { waitUntil: 'load' });
    await this.page.waitForTimeout(3000);
  }

  async selectDropdownOption(fieldId: string, value?: string) {
    const input = this.page.locator(`#${fieldId}`);
    if (!(await input.isEnabled().catch(() => false))) return;
    await input.click({ force: true });
    await this.page.waitForTimeout(500);
    const options = await this.page.locator('.ant-select-dropdown:visible .ant-select-item-option').all();
    if (value) {
      for (const opt of options) {
        const text = await opt.textContent();
        if (text?.includes(value)) {
          await opt.click();
          await this.page.waitForTimeout(500);
          return;
        }
      }
    }
    if (options.length > 0) {
      await options[0].click();
      await this.page.waitForTimeout(500);
    } else {
      await this.page.keyboard.press('Escape');
    }
  }

  async fillDate(fieldId: string, date: string) {
    const input = this.page.locator(`#${fieldId}`);
    await input.scrollIntoViewIfNeeded();
    await input.click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.keyboard.type(date);
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(300);
  }

  async fillCreateForm(data: VehicleData) {
    await this.page.locator('#addVehicle_stateRegistrationMark').fill(data.stateRegistrationMark);
    await this.page.locator('#addVehicle_mileage_startMileage').fill(data.startMileage);
    await this.fillYear('addVehicle_manufactureDate', data.manufactureDate);
    await this.selectDropdownOption('addVehicle_fuelType_id', data.fuelType);
    await this.selectDropdownOption('addVehicle_brand', data.brand);
    await this.page.waitForTimeout(500);
    await this.selectDropdownOption('addVehicle_model');
    await this.page.waitForTimeout(1500);
    await this.fillDynamicAttributes();
    await this.fillDate('addVehicle_commissionDate', '01.01.2025');

    await this.selectDropdownOption('addVehicle_orgOwner');
    await this.selectDropdownOption('addVehicle_status');
    await this.selectDropdownOption('addVehicle_orgUser');
    await this.selectDropdownOption('addVehicle_garage');
  }

  async fillStep2Fields(data: VehicleData) {
    await this.page.locator('#addVehicle_chassisNumber').scrollIntoViewIfNeeded();
    await this.page.locator('#addVehicle_chassisNumber').fill(data.chassisNumber);
    await this.page.locator('#addVehicle_identificationNumber').fill(data.identificationNumber);
    await this.selectDropdownOption('addVehicle_engine_model');
    await this.page.locator('#addVehicle_engine_number').fill(data.engineNumber);
    await this.page.locator('#addVehicle_attributes_12').fill(data.maxMass);
  }

  async fillYear(fieldId: string, year: string) {
    const input = this.page.locator(`#${fieldId}`);
    await input.scrollIntoViewIfNeeded();
    await input.click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.keyboard.type(year);
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(300);
  }

  async fillDynamicAttributes() {
    const attrSelects = this.page.locator('[id^="addVehicle_attributes_"]');
    await attrSelects.first().waitFor({ state: 'attached', timeout: 5000 }).catch(() => {});
    const count = await attrSelects.count();
    for (let i = 0; i < count; i++) {
      const el = attrSelects.nth(i);
      if (!(await el.isVisible().catch(() => false))) continue;
      const isSelect = await el.evaluate(e => e.closest('.ant-select') !== null).catch(() => false);
      if (isSelect) {
        const id = await el.getAttribute('id');
        if (id) await this.selectDropdownOption(id);
      } else {
        const currentValue = await el.inputValue().catch(() => '');
        if (!currentValue) await el.fill('1');
      }
    }
  }

  async clickNext() {
    await this.page.locator('button:has-text("Далее")').click();
    await this.page.waitForTimeout(2000);
  }

  async clickSave() {
    const saveBtn = this.page.locator('.ant-form button[type="submit"], .ant-form button:has-text("Сохранить"), .ant-form button:has-text("Сохранить и создать")').first();
    if (!(await saveBtn.isVisible().catch(() => false))) return;
    await saveBtn.click();
    await this.page.waitForTimeout(3000);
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

  async isVehicleInListBy(searchStr: string): Promise<boolean> {
    await this.gotoList();
    return (await this.findRowByText(searchStr)) !== null;
  }

  async isVehicleInList(registrationMark: string): Promise<boolean> {
    return this.isVehicleInListBy(registrationMark);
  }

  async selectVehicleCheckboxBy(searchStr: string) {
    await this.gotoList();
    const row = await this.findRowByText(searchStr);
    if (!row) throw new Error(`Vehicle with "${searchStr}" not found in list`);
    await row.locator('.ant-checkbox').first().click();
    await this.page.waitForTimeout(500);
  }

  async selectVehicleCheckbox(registrationMark: string) {
    await this.selectVehicleCheckboxBy(registrationMark);
  }

  async archiveSelectedVehicle() {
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
    const filterBtn = this.page.locator('button:has-text("Фильтры")');
    await filterBtn.click();
    await this.page.waitForTimeout(500);
    const statusSelect = this.page.locator('.ant-drawer:visible .ant-select, .ant-popover:visible .ant-select').first();
    if (await statusSelect.count() > 0) {
      await statusSelect.click();
      await this.page.waitForTimeout(300);
      const archiveOpt = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option:has-text("Архив")').first();
      if (await archiveOpt.count() > 0) {
        await archiveOpt.click();
      }
    }
  }

  async switchToActiveView() {
    await this.page.goto('/vehicles-equips/vehicles', { waitUntil: 'networkidle' });
    await this.page.waitForTimeout(3000);
  }

  async isVehicleNotInListBy(searchStr: string): Promise<boolean> {
    await this.switchToActiveView();
    return (await this.findRowByText(searchStr)) === null;
  }

  async isVehicleNotInList(registrationMark: string): Promise<boolean> {
    return this.isVehicleNotInListBy(registrationMark);
  }

  async isVehicleInArchiveBy(searchStr: string): Promise<boolean> {
    await this.switchToArchiveView();
    return (await this.findRowByText(searchStr)) !== null;
  }

  async isVehicleInArchive(registrationMark: string): Promise<boolean> {
    return this.isVehicleInArchiveBy(registrationMark);
  }
}
