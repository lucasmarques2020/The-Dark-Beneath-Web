import type { FaqItem } from "@/types/content";

export const faq: FaqItem[] = [
  { q: "O que é The Dark Beneath?", a: "Um jogo de estratégia em tempo real de sobrevivência, exploração marítima e horror das profundezas. Você lidera náufragos num arquipélago perigoso: coleta, constrói, aprende, navega e sobrevive ao que sai do mar." },
  { q: "O jogo está finalizado?", a: "Não. É um projeto independente em desenvolvimento. As versões disponíveis são de teste, para um grupo privado de amigos convidados." },
  { q: "Preciso pagar?", a: "Não. O acesso antecipado é gratuito e só por convite. Não há compra nem monetização." },
  { q: "Como solicito acesso?", a: "Na página Acesso antecipado, preencha a candidatura à tripulação e, no fim, fale com o desenvolvedor pelo WhatsApp. Se você for convidado, ele manda o link do jogo direto para você." },
  { q: "Como instalo no Linux?", a: "Baixe o arquivo .AppImage pelo link que o desenvolvedor mandar, dê permissão de execução (chmod +x arquivo.AppImage) e execute." },
  { q: "Como executo o AppImage?", a: "No terminal, na pasta do arquivo: chmod +x TheDarkBeneath-*.AppImage e depois ./TheDarkBeneath-*.AppImage. Em alguns sistemas é preciso instalar o suporte a FUSE." },
  { q: "Posso jogar no Windows?", a: "Sim, há uma versão de teste para Windows (.zip). Descompacte e abra o TheDarkBeneath.exe. Ela ainda não foi testada em muitas máquinas: conte se algo der errado." },
  { q: "Existe versão para macOS?", a: "Sim, uma versão de teste (.zip com o app, para Intel e Apple Silicon). Como o app não tem assinatura paga da Apple, na primeira vez clique com o botão direito nele, escolha Abrir e confirme." },
  { q: "Quais são os requisitos?", a: "Os requisitos mínimos e recomendados ainda estão sendo avaliados. Por enquanto: Windows, Linux ou macOS de 64 bits." },
  { q: "Como reporto um problema?", a: "Pela mesma conversa em que você recebeu o link. Diga a versão, o sistema, o que aconteceu e, se puder, envie o log do jogo." },
  { q: "Como atualizo o jogo?", a: "Quando houver uma versão nova, o desenvolvedor manda o link. Baixe o novo arquivo e substitua o anterior. Os saves são guardados pelo jogo, fora do pacote." },
];
