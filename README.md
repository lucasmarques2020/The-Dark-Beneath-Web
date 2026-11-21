# The Dark Beneath — site oficial

Site de apresentação do **The Dark Beneath** (RTS de sobrevivência, exploração marítima e horror das profundezas) e
portal **privado** de acesso antecipado: o site é público, a distribuição só vai para licenças assinadas pelo
desenvolvedor.

Projeto independente do jogo (Godot), com Git próprio. Nada aqui é exportado pelo jogo.

## Rodar

```bash
npm install
npm run dev        # site em http://localhost:5173 (as funções de acesso precisam do `netlify dev`)
npm run build      # checagem de tipos + build + pré-renderização em dist/
```

## Administração de licenças (só no seu computador)

```bash
npm run access:init                                         # chave administrativa (não sobrescreve)
npm run access:public-keys -- --write-site                  # chave PÚBLICA para o site e o Netlify
npm run access:grant -- --request "TDB-REQ-…" --expires-in 90d
npm run access:list
npm run access:inspect -- --id <jti>
npm run access:revoke -- --id <jti>
npm run access:export-revocations
npm run access:app                                          # mesma administração numa página local
npm run access:appimage                                     # AppImage "TDB Licenças" em ../builds/admin-licencas
```

## Documentação

- [Arquitetura](docs/ARQUITETURA.md) · [Direção artística](docs/DIRECAO_ARTISTICA.md) · [Conteúdo](docs/CONTEUDO.md)
- [Segurança do acesso](docs/SEGURANCA_ACESSO.md) · [Modelo de ameaças](docs/THREAT_MODEL.md)
- [Administração de licenças](docs/ADMINISTRACAO_LICENCAS.md) · [Google Drive](docs/DISTRIBUICAO_GOOGLE_DRIVE.md)
- [Publicação no Netlify](docs/PUBLICACAO_NETLIFY.md) · [Novas versões](docs/ATUALIZACAO_VERSOES.md)

**Estado:** implementado e compilado; **sem testes executados e sem publicação**. Antes de publicar, siga a proposta
de validação em `docs/SEGURANCA_ACESSO.md`.
