const { test } = require('../../../helpers/test-fixtures');
const accessData = require('../../../fixtures/accessData.json');
const siteTitle = require('../../../fixtures/siteTitle.json');

test.describe('[LOG] - Login tests', () => {
  test.beforeEach(async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.header.clickBtnLogin();
  });

  test('[LOG-001] - Login with valid e-mail and password', async ({ pages }) => {
    await pages.login.typeEmail(process.env.USER_EMAIL_CORRECT);
    await pages.login.typePassword(process.env.USER_PASSWORD_CORRECT);
    await pages.login.clickBtnEnter();
    await pages.header.validateUserLogged('logged', accessData.cookieAuth);
  });

  test('[LOG-002] - Login with incorrect password', async ({ pages }) => {
    await pages.login.typeEmail(process.env.USER_EMAIL_CORRECT);
    await pages.login.typePassword(accessData.incorrectPassword);
    await pages.login.clickBtnEnter();
    await pages.header.validateUserLogged('not logged', accessData.cookieAuth);
    await pages.header.validateMsgLogin('Usuário e/ou senha incorretos');
  });

  test('[LOG-003] - Logout', async ({ pages }) => {
    await pages.login.typeEmail(process.env.USER_EMAIL_CORRECT);
    await pages.login.typePassword(process.env.USER_PASSWORD_CORRECT);
    await pages.login.clickBtnEnter();
    await pages.myAccount.accessMyAccountPage();
    await pages.myAccount.myAccountClickBtnExit();
    await pages.myAccount.clickConfirmExitPopup('myaccount');
    await pages.header.validateUserLogged('not logged', accessData.cookieAuth);
  });
});
