import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#form_item_username');
    this.passwordInput = page.locator('#form_item_password');
    this.submitButton = page.getByRole('button', { name: 'Войти' });
    this.errorMessage = page.locator('.ant-message-error');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async getErrorMessages(): Promise<string[]> {
    try {
      await this.errorMessage.first().waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      return [];
    }
    const elements = await this.errorMessage.locator('span:not(.anticon)').all();
    const texts: string[] = [];
    for (const el of elements) {
      const text = await el.textContent();
      if (text) texts.push(text.trim());
    }
    return texts;
  }
}
