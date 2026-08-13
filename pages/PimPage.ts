import { Page, Locator, expect } from '@playwright/test';

export class PimPage {
  readonly page: Page;
  readonly pimMenu: Locator;
  readonly addEmployeeBtn: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly fileInput: Locator;
  readonly createLoginSwitch: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveBtn: Locator;
  readonly otherIdInput: Locator;
  readonly driverLicenseInput: Locator;
  readonly personalDetailsSaveBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pimMenu = page.getByRole('link', { name: 'PIM' });
    this.addEmployeeBtn = page.getByRole('button', { name: 'Add' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.fileInput = page.locator('input[type="file"]');
    this.createLoginSwitch = page.locator('.oxd-switch-input');
    this.usernameInput = page.locator('.oxd-input-group:has-text("Username") input');
    this.passwordInput = page.locator('.oxd-input-group:has-text("Password") input').first();
    this.confirmPasswordInput = page.locator('.oxd-input-group:has-text("Confirm Password") input');
    this.saveBtn = page.getByRole('button', { name: 'Save' }).first();

    // Localizadores para Detalles Personales
    this.otherIdInput = page.locator('.oxd-input-group:has-text("Other Id") input');
    this.driverLicenseInput = page.locator('.oxd-input-group:has-text("Driver\'s License Number") input');
    
    // Botón de guardado específico para el primer bloque de formulario (Personal Details)
    this.personalDetailsSaveBtn = page.locator('.orangehrm-horizontal-padding button[type="submit"]').first();
  }

  async navigateToAddEmployee(): Promise<void> {
    await this.pimMenu.click();
    await this.addEmployeeBtn.click();
  }

  async createEmployeeWithLogin(
    first: string,
    middle: string,
    last: string,
    imagePath: string,
    username: string,
    pass: string
  ): Promise<void> {
    await this.firstNameInput.fill(first);
    await this.middleNameInput.fill(middle);
    await this.lastNameInput.fill(last);

    // Subida de imagen directa
    await this.fileInput.setInputFiles(imagePath || 'assets/avatar.jpg');

    // Crear credenciales
    await this.createLoginSwitch.click();
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(pass);
    await this.confirmPasswordInput.fill(pass);

    await this.saveBtn.click();

    // Esperar a que la SPA de OrangeHRM redirija dinámicamente al perfil recién creado
    await this.page.waitForURL(/viewPersonalDetails/, { timeout: 15000 }).catch(() => {});
  }

  async editEmployeeDetails(otherId: string): Promise<void> {
    // Esperar explícitamente a que el campo esté listo en el DOM antes de intentar llenar datos
    await this.otherIdInput.waitFor({ state: 'visible', timeout: 15000 });

    await this.otherIdInput.fill(otherId);

    await this.personalDetailsSaveBtn.click();
    await expect(this.page.locator('.oxd-toast')).toBeVisible({ timeout: 10000 });
  }
}