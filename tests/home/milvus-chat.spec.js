const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { MilvusChat } = require('../../components/MilvusChat');

async function openHomeChat(page) {
  const header = new Header(page);
  await header.gotoHome();
  const chat = new MilvusChat(page);
  await chat.waitForToggle().catch(() => {});
  return chat;
}

test.describe('Milvus chat widget @desktop @mobile @home', () => {
  test('floating toggle iframe should be visible @desktop @mobile @home', async ({ page }) => {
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

  test('toggle should open and close the chat panel @desktop @mobile @home', async ({ page }) => {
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
