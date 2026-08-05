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
