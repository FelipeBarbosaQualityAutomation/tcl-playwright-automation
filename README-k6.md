# k6 Performance Tests

Este repositório também conta com uma suíte de carga em k6 para validar a performance das APIs da TCL Brasil.

## Requisitos

- Instale o k6: https://k6.io/docs/getting-started/installation/
- Node.js 18+ (já usado pelo projeto Playwright)

## Instalação

No Ubuntu/Debian:

```bash
sudo apt-get update
sudo apt-get install -y gnupg wget
curl -fsSL https://dl.k6.io/key.gpg | sudo gpg --dearmor -o /usr/share/keyrings/k6-archive-keyring.gpg

echo 'deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main' | sudo tee /etc/apt/sources.list.d/k6.list >/dev/null

sudo apt-get update
sudo apt-get install -y k6
```

No macOS:

```bash
brew install k6
```

## Execução

```bash
k6 run tests/performance-k6/load-test.js
```

## Saídas

Os resultados são exportados para:

- `allure-results/performance-k6-junit.xml`
- `allure-results/performance-k6-summary.txt`
