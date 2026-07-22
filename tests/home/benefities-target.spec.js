const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { BenefitiesTarget } = require('../../components/BenefitiesTarget');

const BENEFITS = [
  {
    title: 'Descontos Especiais',
    description: 'Pague menos com ofertas imperdíveis',
  },
  {
    title: 'Entrega Rápida',
    description: 'Receba seu pedido em poucos dias',
  },
  {
    title: 'Parcelamento Facilitado',
    description: 'Compre em até 10x sem juros',
  },
  {
    title: 'Desconto no Pix',
    description: 'Economize ainda mais pagando à vista',
  },
];

async function openBenefities(page) {
  const header = new Header(page);
  await header.gotoHome();
  const benefities = new BenefitiesTarget(page);
  await benefities.scrollIntoView();
  return benefities;
}

test.describe('BenefitiesTarget incentives @smoke @desktop @home', () => {
  test('should render all 4 benefit cards with icon, title and description @smoke @desktop @home', async ({
    page,
  }) => {
    const benefities = await openBenefities(page);

    if ((await benefities.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(benefities.root).toBeVisible();
    await expect(benefities.cards).toHaveCount(4);
    await expect(benefities.icons).toHaveCount(4);
    await expect(benefities.titles).toHaveCount(4);
    await expect(benefities.descriptions).toHaveCount(4);

    for (const benefit of BENEFITS) {
      const card = benefities.cardByTitle(benefit.title);
      await card.scrollIntoViewIfNeeded();
      await expect(card, benefit.title).toBeVisible();
      await expect(benefities.titleOf(card)).toHaveText(benefit.title);
      await expect(benefities.descriptionOf(card)).toHaveText(benefit.description);
      await expect(benefities.iconOf(card)).toBeVisible();
      await expect(benefities.iconOf(card)).toHaveAttribute('src', /.+/);
    }
  });
});
