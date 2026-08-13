import { Page, Locator, expect } from '@playwright/test';

export class RecruitmentPage {
  readonly page: Page;
  readonly recruitmentMenu: Locator;
  readonly vacanciesTab: Locator;
  readonly candidatesTab: Locator;
  readonly addBtn: Locator;

  // Campos de Vacante
  readonly vacancyNameInput: Locator;
  readonly jobTitleDropdown: Locator;
  readonly descriptionInput: Locator;
  readonly hiringManagerInput: Locator;
  readonly positionsInput: Locator;

  // Campos de Candidato
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly vacancyDropdown: Locator;
  readonly emailInput: Locator;
  readonly contactInput: Locator;
  readonly resumeInput: Locator;
  readonly keywordsInput: Locator;
  readonly notesInput: Locator;
  readonly consentCheckbox: Locator;

  // Botón de guardar semántico
  readonly saveBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    // Navegación acotada al Sidepanel para evitar ambigüedad con links del DOM
    this.recruitmentMenu = page
      .getByRole('navigation', { name: 'Sidepanel' })
      .getByRole('link', { name: 'Recruitment' });

    this.vacanciesTab = page.getByRole('link', { name: 'Vacancies' });
    this.candidatesTab = page.getByRole('link', { name: 'Candidates' });
    this.addBtn = page.getByRole('button', { name: 'Add' });

    // Campos de Vacante
    this.vacancyNameInput = page.locator('.oxd-input-group:has-text("Vacancy Name") input');
    this.jobTitleDropdown = page.locator('.oxd-input-group:has-text("Job Title") .oxd-select-text');
    this.descriptionInput = page.getByPlaceholder('Type description here');
    this.hiringManagerInput = page.getByPlaceholder('Type for hints...');
    this.positionsInput = page.locator('.oxd-input-group:has-text("Number of Positions") input');

    // Campos de Candidato
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.vacancyDropdown = page.locator('.oxd-input-group:has-text("Vacancy") .oxd-select-text');
    this.emailInput = page.locator('.oxd-input-group:has-text("Email") input');
    this.contactInput = page.locator('.oxd-input-group:has-text("Contact Number") input');
    this.resumeInput = page.locator('input[type="file"]');
    this.keywordsInput = page.getByPlaceholder('Enter comma seperated words...');
    
    // FIX: Se acota por el grupo del formulario con etiqueta "Notes" especificando 'textarea'
    this.notesInput = page.locator('.oxd-input-group:has-text("Notes") textarea');

    this.consentCheckbox = page.locator('.oxd-checkbox-input');
    this.saveBtn = page.getByRole('button', { name: 'Save' });
  }

  async createVacancy(
    vacancyName: string,
    description: string,
    managerHint: string,
    positions: string
  ): Promise<void> {
    await this.recruitmentMenu.click();
    await this.vacanciesTab.click();
    await this.addBtn.click();

    // 1. Nombre único
    const uniqueVacancyName = `${vacancyName} ${Date.now()}`;
    await this.vacancyNameInput.fill(uniqueVacancyName);

    // 2. Job Title
    await this.jobTitleDropdown.click();
    const jobOption = this.page
      .getByRole('option')
      .filter({ hasNotText: '-- Select --' })
      .first();

    await jobOption.waitFor({ state: 'visible' });
    await jobOption.locator('span').click();
    await expect(this.jobTitleDropdown).not.toHaveText(/-- Select --/);

    // 3. Descripción
    await this.descriptionInput.fill(description);

    // 4. Hiring Manager
    await this.hiringManagerInput.fill(managerHint);
    const managerOption = this.page
      .locator('.oxd-autocomplete-option')
      .filter({ hasNotText: 'Searching' })
      .filter({ hasNotText: 'No Records Found' })
      .first();

    await managerOption.waitFor({ state: 'visible', timeout: 10000 });
    await managerOption.click();

    // 5. Posiciones
    await this.positionsInput.fill(positions);

    // 6. Guardar y verificar la redirección a la vista "Edit Vacancy"
    await this.saveBtn.click();

    await expect(this.page).toHaveURL(/.*\/recruitment\/addJobVacancy\/\d+/);
    await expect(this.page.getByRole('heading', { name: 'Edit Vacancy' })).toBeVisible();
  }

  async createCandidate(
    first: string,
    middle: string,
    last: string,
    email: string,
    contact: string,
    keywords: string,
    notes: string
  ): Promise<void> {
    await this.recruitmentMenu.click();
    await this.candidatesTab.click();
    await this.addBtn.click();

    await this.firstNameInput.fill(first);
    await this.middleNameInput.fill(middle);
    await this.lastNameInput.fill(last);

    // Seleccionar primera vacante válida
    await this.vacancyDropdown.click();
    const validVacancyOption = this.page
      .locator('.oxd-select-option')
      .filter({ hasNotText: '-- Select --' })
      .first();
    await validVacancyOption.waitFor({ state: 'visible', timeout: 5000 });
    await validVacancyOption.click();

    await this.emailInput.fill(email);
    await this.contactInput.fill(contact);

    // Subir Hoja de Vida
    await this.resumeInput.setInputFiles('assets/resume.txt');

    await this.keywordsInput.fill(keywords);
    await this.notesInput.fill(notes);
    await this.consentCheckbox.click();

    await this.saveBtn.click();

    // Confirmación y espera de finalización de red/UI
    const toast = this.page.locator('.oxd-toast');
    await expect(toast).toBeVisible({ timeout: 10000 });
    await expect(toast).toBeHidden({ timeout: 10000 });
  }
}