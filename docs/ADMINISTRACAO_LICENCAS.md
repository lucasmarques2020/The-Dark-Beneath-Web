# Administração das licenças

Tudo roda **só no seu computador**, na raiz do projeto web (Node 22.18 ou mais novo roda os scripts TypeScript
direto).

## Onde ficam as credenciais

A pasta é `~/.config/the-dark-beneath-access/`, ou a de `TDB_ACCESS_HOME`. Ela tem permissão 700 e os arquivos, 600.
Fica **fora** do repositório: o script se recusa a usar uma pasta dentro do projeto.

| Arquivo | Conteúdo |
|---|---|
| `issuer-<kid>.key.pem` | Chave privada administrativa, PKCS#8 **cifrada com a sua senha** |
| `issuer-<kid>.pub.json` | Chave pública (JWK) |
| `active-kid` | Chave usada para emitir |
| `registro.json` | Licenças emitidas (nome, e-mail, validade, situação). Dados pessoais |
| `licencas/<jti>.tdblicense` | Cópia de cada licença emitida |

## 1. Criar a chave administrativa (uma vez)

```bash
npm run access:init
```

- Pede uma senha de no mínimo 12 caracteres, sem eco. Se já existir uma chave, **não sobrescreve** nada.
- Depois, publique só a parte pública:

```bash
npm run access:public-keys -- --write-site
```

- Isso imprime o JWKS para o Netlify (`ACCESS_ISSUER_PUBLIC_KEY`).
- Também grava `src/security/issuer-public-keys.json`, que o site usa para conferir licenças no navegador. Faça o
  commit desse arquivo: são só chaves públicas.

## 2. Backup (faça logo)

- Copie a pasta inteira para um local seguro **fora da nuvem pública**, por exemplo um pendrive cifrado ou um
  cofre de senhas que aceite arquivos.
- A chave privada já está cifrada. Guarde a senha separada dela.
- Sem a chave, não há como emitir licenças com o mesmo `kid`: só criando outra (rotação) e atualizando a chave
  pública no site e no Netlify.

## 3. Emitir uma licença

```bash
npm run access:grant -- --request "TDB-REQ-…" --expires-in 90d
npm run access:grant -- --request-file solicitacao.txt --expires-in 30d --perms download:linux-x64
npm run access:grant -- --request "TDB-REQ-…" --expires-at 2027-03-31
```

**O script:**
1. decodifica o código e confere o formato;
2. confere a assinatura da solicitação com a chave pública embutida nela (prova de que quem pediu tem a chave);
3. valida os campos;
4. recalcula o thumbprint;
5. mostra nome, e-mail, data e thumbprint, e avisa se já houver licença para a mesma chave;
6. pede a sua **confirmação** e a senha da chave;
7. assina e grava no registro;
8. imprime o código `TDB-LIC-…` e salva o `.tdblicense`.

**Validade:** `7d`, `30d`, `90d` (padrão), `365d`, `<N>d` ou `--expires-at`, até 730 dias.

**Permissões:** `download:linux-x64` (padrão), `download:windows-x64`, `download:macos`, separadas por vírgula.

**Depois de emitir** (veja também `DISTRIBUICAO_GOOGLE_DRIVE.md`):
1. compartilhe o arquivo do jogo no Drive com o e-mail aprovado (modo Restrito);
2. envie o código ou o arquivo `.tdblicense` à pessoa.

## 4. Consultar

```bash
npm run access:list
npm run access:inspect -- --id <jti ou começo dele>
```

## 5. Revogar

```bash
npm run access:revoke -- --id <jti> --reason "motivo"
npm run access:export-revocations       # → ACCESS_REVOKED_IDS=...
```

1. Atualize `ACCESS_REVOKED_IDS` no Netlify e faça um **novo deploy**. Sem isso, a revogação não vale no site.
2. **Remova o e-mail do compartilhamento no Google Drive.** Essa é a revogação definitiva do arquivo.

## 6. Rotação da chave

```bash
npm run access:rotate
npm run access:public-keys -- --write-site
```

1. A rotação cria um `kid` novo, que passa a emitir, e mantém as chaves antigas no JWKS para que as licenças já
   emitidas continuem valendo.
2. Atualize `ACCESS_ISSUER_PUBLIC_KEY` e faça commit do `issuer-public-keys.json`.
3. Para invalidar tudo o que uma chave antiga assinou (por exemplo, se ela vazou), tire essa chave do JWKS: apague o
   `issuer-<kid>.pub.json` dela da lista publicada.

## Automação

`TDB_ADMIN_PASSPHRASE` evita a pergunta da senha, mas deixa a senha no ambiente do terminal. Prefira digitar.
