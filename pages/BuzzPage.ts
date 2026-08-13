import { Page, Locator, expect } from '@playwright/test';

export class BuzzPage {
  readonly page: Page;
  readonly buzzMenu: Locator;
  readonly shareVideoBtn: Locator;
  readonly videoUrlInput: Locator;
  readonly shareSubmitBtn: Locator;
  readonly mostCommentedBtn: Locator;
  readonly commentIcon: Locator;
  readonly commentInput: Locator;

  constructor(page: Page) {
    this.page = page;

    // Navegación aislada al Sidepanel
    this.buzzMenu = page
      .getByRole('navigation', { name: 'Sidepanel' })
      .getByRole('link', { name: 'Buzz' });

    this.shareVideoBtn = page.getByRole('button', { name: 'Share Video' });
    this.videoUrlInput = page.getByPlaceholder('Paste Video URL');

    // FIX: Localizador por rol de accesibilidad dentro del modal activo
    this.shareSubmitBtn = page
      .getByRole('dialog')
      .getByRole('button', { name: 'Share' });

    this.mostCommentedBtn = page.getByRole('button', { name: 'Most Commented Posts' });
    this.commentIcon = page.locator('.orangehrm-buzz-post-actions .bi-chat-text-fill').first();
    this.commentInput = page.getByPlaceholder('Write your comment...');
  }

  async shareVideo(url: string): Promise<void> {
    await this.buzzMenu.click();
    await this.shareVideoBtn.click();
    await this.videoUrlInput.fill(url);
    await this.shareSubmitBtn.click();

    // Espera explícita a que el modal se cierre (elimina waitForTimeout)
    await expect(this.page.getByRole('dialog')).toBeHidden();
  }

  async commentOnMostCommentedPost(commentText: string): Promise<void> {
    await this.mostCommentedBtn.click();
    await this.commentIcon.click();
    await this.commentInput.fill(commentText);
    await this.commentInput.press('Enter');

    // Espera explícita a que el comentario aparezca en pantalla
    await expect(this.page.getByText(commentText).first()).toBeVisible();
  }
}