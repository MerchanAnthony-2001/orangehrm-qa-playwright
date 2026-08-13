import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PimPage } from '../pages/PimPage';
import { RecruitmentPage } from '../pages/RecruitmentPage';
import { BuzzPage } from '../pages/BuzzPage';
import testData from '../data/testData.json';

test.describe('Flujo E2E Completo - OrangeHRM QA', () => {

  test('Ejecución automatizada de extremo a extremo', async ({ page }) => {
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);
    const pimPage = new PimPage(page);
    const recruitmentPage = new RecruitmentPage(page);
    const buzzPage = new BuzzPage(page);

    // Usuario dinámico para evitar colisión de duplicados
    const dynamicUsername = `${testData.newEmployee.username}_${Date.now()}`;


    // PASO 1: LOGIN ADMIN
   
    await test.step('1. Inicio de Sesión Admin', async () => {
      console.log('➜ [1/5] Navegando e iniciando sesión como Admin...');
      await loginPage.navigate();
      await loginPage.login(testData.adminUser, testData.adminPass);
      await loginPage.verifyLoginSuccess();
      console.log('  ✔ Sesión Admin iniciada correctamente.');
    });

   
    // PASO 2: PIM - CREAR Y EDITAR EMPLEADO
    await test.step('2. PIM: Crear y editar empleado con foto', async () => {
      console.log('➜ [2/5] Navegando a PIM...');
      await pimPage.navigateToAddEmployee();

      console.log('  + Subiendo foto de perfil y creando empleado con usuario...');
      await pimPage.createEmployeeWithLogin(
        testData.newEmployee.firstName,
        testData.newEmployee.middleName,
        testData.newEmployee.lastName,
        testData.newEmployee.imageRelativePath,
        dynamicUsername,
        testData.newEmployee.password
      );

      console.log('➜ Editando datos adicionales del empleado...');
      await pimPage.editEmployeeDetails(
        testData.newEmployee.otherId,
       
      );
      console.log('  ✔ Empleado creado y actualizado exitosamente.');
    });
   
    // PASO 3: VALIDACIÓN DE CREDENCIALES DEL NUEVO USUARIO
  
    await test.step('3. Probar login del nuevo usuario y regresar a Admin', async () => {
      console.log('➜ [3/5] Cerrando sesión Admin...');
      await page.locator('.oxd-userdropdown-tab').click();
      await page.getByRole('menuitem', { name: 'Logout' }).click();

      console.log(`➜ Probando inicio de sesión con nuevo usuario (${dynamicUsername})...`);
      await loginPage.login(dynamicUsername, testData.newEmployee.password);
      await loginPage.verifyLoginSuccess();
      console.log('  ✔ Validación de credenciales del nuevo empleado exitosa.');

      console.log('➜ Cerrando sesión de nuevo usuario y reingresando como Admin...');
      await page.locator('.oxd-userdropdown-tab').click();
      await page.getByRole('menuitem', { name: 'Logout' }).click();
      await loginPage.login(testData.adminUser, testData.adminPass);
      console.log('  ✔ Sesión Admin restablecida.');
    });


    // PASO 4: RECRUITMENT
   
    await test.step('4. Recruitment: Crear Vacante y Candidato', async () => {
      console.log('➜ [4/5] Creando vacante de empleo...');
      await recruitmentPage.createVacancy(
        testData.vacancy.name,
        testData.vacancy.description,
        testData.vacancy.hiringManagerHint,
        testData.vacancy.numberOfPositions
      );

      console.log('➜ Registrando nuevo candidato para la vacante...');
      await recruitmentPage.createCandidate(
        testData.candidate.firstName,
        testData.candidate.middleName,
        testData.candidate.lastName,
        testData.candidate.email,
        testData.candidate.contactNumber,
        testData.candidate.keywords,
        testData.candidate.notes
      );
      console.log('  ✔ Vacante y candidato creados correctamente.');
    });

    
    // PASO 5: BUZZ
  
    await test.step('5. Buzz: Publicar video y comentar', async () => {
      console.log('➜ [5/5] Compartiendo enlace de video en Buzz...');
      await buzzPage.shareVideo(testData.buzz.videoUrl);

      console.log('➜ Añadiendo comentario en el post más comentado...');
      await buzzPage.commentOnMostCommentedPost(testData.buzz.commentText);
      console.log('  ✔ Publicación y comentario realizados en Buzz.');
    });

    // -------------------------------------------------------------
    // MENSAJE FINAL EN CONSOLA
    // -------------------------------------------------------------
    console.log('===========================================================');
    console.log('¡EL FLUJO AUTOMATIZADO E2E FINALIZÓ CORRECTAMENTE!');
   
  });

});