import type { FaqItem } from "@/types/content";

export const faq: FaqItem[] = [
  { q: "O que é The Dark Beneath?", a: "Um jogo de estratégia em tempo real de sobrevivência, exploração marítima e horror das profundezas. Você lidera náufragos num arquipélago perigoso: coleta, constrói, aprende, navega e sobrevive ao que sai do mar." },
  { q: "O jogo está finalizado?", a: "Não. É um projeto independente em desenvolvimento. As versões disponíveis são de teste, para um grupo privado de amigos convidados." },
  { q: "Preciso pagar?", a: "Não. O acesso antecipado é gratuito e só por convite. Não há compra nem monetização." },
  { q: "Como solicito acesso?", a: "Na página Acesso antecipado, clique em “Gerar meu código”. Envie o código ao desenvolvedor numa conversa particular, junto com o e-mail que você usa no Google Drive. Se aprovado, você recebe de volta um código de licença para ativar no mesmo navegador." },
  { q: "Como instalo no Linux?", a: "A versão atual é um AppImage para Linux x86_64. Baixe pelo Google Drive (depois da autorização), confira o SHA-256 mostrado na página de download, dê permissão de execução (chmod +x arquivo.AppImage) e execute." },
  { q: "Como executo o AppImage?", a: "No terminal, na pasta do arquivo: chmod +x TheDarkBeneath-*.AppImage e depois ./TheDarkBeneath-*.AppImage. Em alguns sistemas é preciso instalar o suporte a FUSE." },
  { q: "Posso jogar no Windows?", a: "Ainda não há versão para Windows disponível. Ela aparecerá na página de download quando for publicada." },
  { q: "Existe versão para macOS?", a: "Ainda não. Uma versão para macOS está nos objetivos, sem data." },
  { q: "Quais são os requisitos?", a: "Os requisitos mínimos e recomendados ainda estão sendo avaliados. Por enquanto: Linux x86_64." },
  { q: "Perdi minha licença. O que faço?", a: "A licença funciona só no navegador (e perfil) em que a solicitação foi gerada. Se você trocou de navegador, de computador, de perfil ou apagou os dados do site, gere uma nova solicitação e envie ao desenvolvedor." },
  { q: "Por que o código não funciona em outro navegador?", a: "A licença está presa a uma chave criptográfica criada no seu navegador, que não sai dele. Isso não identifica você nem o seu computador: só garante que a licença é usada por quem a pediu. Cada navegador ou dispositivo precisa da sua própria licença." },
  { q: "Como reporto um problema?", a: "Pelo mesmo canal em que você recebeu a licença. Diga a versão (por exemplo, 32M.1), o que aconteceu e, se puder, envie o log do jogo." },
  { q: "Como atualizo o jogo?", a: "Quando houver uma versão nova, ela aparece na página de download. Baixe o novo arquivo e confira o SHA-256. Os saves são guardados pelo jogo, fora do AppImage." },
];
