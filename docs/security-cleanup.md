# Limpeza segura de artefatos e dados

Depois de confirmar que os dados não são necessários e que a branch correta está ativa, remova
artefatos do índice do Git e apague as fixtures sensíveis:

```bash
git status --short --branch
git rm -r --cached --ignore-unmatch reports playwright-report test-results blob-report
git rm --ignore-unmatch fixtures/personalData.json fixtures/accessData.json fixtures/addressData.json
rm -rf -- reports/ playwright-report/ test-results/ blob-report/
git diff --cached --check
git status --short
```

`git rm --cached` deixa o arquivo local intacto; `git rm` remove do índice e do diretório de
trabalho. Se qualquer fixture continha dados reais, considere-os comprometidos: revogue credenciais,
notifique o responsável por segurança e use uma ferramenta aprovada para limpar o histórico Git.
