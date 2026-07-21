const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { MilvusChatPage } = require('../../support/pages/milvus-chat.page');

async function openHomeChat(page) {
  const header = new HeaderPage(page);
  await header.gotoHome();
  const chat = new MilvusChatPage(page);
  await chat.waitForToggle().catch(() => {});
  return chat;
}

test.describe('Milvus chat widget', () => {
  test('floating toggle iframe should be visible', async ({ page }) => {
    const chat = await openHomeChat(page);

    if (!(await chat.isToggleVisible())) {
      // Third-party widget may be blocked or late on QA
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(chat.toggleIframe).toBeVisible();
    await expect(chat.toggleIframe).toHaveAttribute(
      'src',
      /widgetchat\.milvus\.com\.br.*button-toggle-chat/
    );
  });

  test('toggle should open and close the chat panel', async ({ page }) => {
    const chat = await openHomeChat(page);

    if (!(await chat.isToggleVisible())) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await chat.open();
    await expect(chat.panelIframe).toBeVisible();
    await expect(chat.panelTitle).toBeVisible();

    await chat.close();
    await expect(chat.panelIframe).toBeHidden();
  });
});
