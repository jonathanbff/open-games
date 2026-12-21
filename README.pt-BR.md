# Open Games · Guia em português

Quatro jogos para explorar no navegador. O menu da coleção e os jogos estão em inglês.

![Biblioteca de jogos](library/preview.jpg)

## Como abrir

Use o Node.js 22.12 ou mais recente e um navegador com WebGL 2 e aceleração de hardware. No terminal, entre na pasta do repositório e rode os dois comandos.

```sh
npm run setup
npm start
```

Abra o endereço que aparece no terminal. Selecione a capa de um jogo ou use as setas do teclado. Clique em **Controls** para ver os comandos e em **Play game** para começar. Para voltar à biblioteca, use o botão Voltar do navegador.

## Por onde começar

- [The Last Dawn](games/the-last-dawn/README.md) — escolha **Story mode** para acompanhar o escriba. Use **Tab** para abrir o diário e **Enter** para realizar a ação indicada.
- [The Ashen Crown](games/vespers/PLAY.md) — escolha **Sword practice**. Use **J** para atacar e **K** para defender. Tente apertar **K** um instante antes de receber o golpe.
- [Three Journeys](games/vespers/JOURNEYS.md) — pressione **J** e escolha o jardim, a cripta ou a fortaleza. Use a barra de espaço para seguir o cavaleiro.
- [The Three Vigils](games/vespers/README.md) — acompanhe o cantor pela abadia. Aperte **E** em cada parada para acender a vela.

## Jogar sem internet

Execute `npm run build` e abra `dist/index.html`. Guarde a pasta `dist` inteira para preservar o menu e as imagens. Se quiser levar só um dos jogos, copie o arquivo HTML que leva o nome dele. O progresso salvo no navegador não acompanha o arquivo.

[Guia de desenvolvimento](CONTRIBUTING.md) · [Créditos](CREDITS.md)
