import { fakerPT_BR as faker } from '@faker-js/faker';

function cpfCheckDigit(digits, factor) {
  const total = digits.reduce((sum, digit) => sum + digit * factor--, 0);
  const remainder = (total * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

export function generateCpf() {
  const digits = Array.from({ length: 9 }, () => faker.number.int({ min: 0, max: 9 }));
  digits.push(cpfCheckDigit(digits, 10));
  digits.push(cpfCheckDigit(digits, 11));

  const value = digits.join('');
  return value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function createUser() {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    firstName,
    lastName,
    cpf: generateCpf(),
    email: faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase(),
  };
}

export function createCheckoutProfile() {
  const user = createUser();

  return {
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    document: user.cpf,
    phone: `119${faker.string.numeric(8)}`,
  };
}

export function createTestPayment(document) {
  return {
    number: process.env.QA_CARD_NUMBER || '4111111111111111',
    name: process.env.QA_CARD_NAME || 'QA AUTOMATION',
    document,
    month: process.env.QA_CARD_MONTH || '12',
    year: process.env.QA_CARD_YEAR || '2030',
    cvv: process.env.QA_CARD_CVV || '123',
    installments: process.env.QA_CARD_INSTALLMENTS || '1',
  };
}
