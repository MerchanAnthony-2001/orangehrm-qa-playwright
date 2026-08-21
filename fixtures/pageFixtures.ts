import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PimPage } from '../pages/PimPage';
import { RecruitmentPage } from '../pages/RecruitmentPage';
import { BuzzPage } from '../pages/BuzzPage';

// Definición de los tipos de Fixtures que estarán disponibles en los tests
type MyPageFixtures = {
  loginPage: LoginPage;
  pimPage: PimPage;
  recruitmentPage: RecruitmentPage;
  buzzPage: BuzzPage;
};

// Extensión del 'test' base de Playwright para inyectar automáticamente los Page Objects
export const test = base.extend<MyPageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  pimPage: async ({ page }, use) => {
    await use(new PimPage(page));
  },
  recruitmentPage: async ({ page }, use) => {
    await use(new RecruitmentPage(page));
  },
  buzzPage: async ({ page }, use) => {
    await use(new BuzzPage(page));
  },
});

// Re-exportar 'expect' para que los tests solo importen desde este archivo
export { expect } from '@playwright/test';