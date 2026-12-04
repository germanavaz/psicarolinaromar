# Carolina Romar · Psicoterapia

Landing page de psicarolinaromar.com.br, migrada do WordPress/Elementor para Astro (HTML estático, sem framework de UI e com pouco JavaScript).

## Rodar

```powershell
npm install
npm run dev      # http://localhost:4321
npm run build    # gera ./dist, que pode ser publicado em qualquer host estático
```

## Onde mexer

- `src/data/site.ts` tem todos os textos, depoimentos, FAQ e links (Doctoralia, WhatsApp, redes).
- `src/pages/index.astro` tem a estrutura das seções.
- `src/styles/global.css` tem os tokens (cores, tipografia, espaçamento, curvas de animação) e todos os estilos.
- `src/scripts/site.ts` tem as melhorias progressivas: header, revelação das imagens, carrossel de relatos e barra de agendamento no celular.
- `scripts/prepare-assets.mjs` recorta e trata as imagens originais (em `_source-assets/`, fora do build).

## Princípios de motion

Seguem as skills de [emilkowalski/skills](https://github.com/emilkowalski/skills):

- Anima só `transform`, `opacity` e `clip-path`, com as curvas `--ease-out`, `--ease-in-out` e `--ease-drawer`. Nunca `ease-in` nem `transition: all`.
- A única entrada coreografada é a do hero. No resto da página, só as imagens se revelam ao rolar; o texto nunca espera pelo scroll.
- Pressionar um botão aplica `scale(0.97)` em 160ms. Hover só vale em `(hover: hover) and (pointer: fine)`.
- Com `prefers-reduced-motion`, sobram só fades curtos: sem deslocamento, escala, recorte ou sementes flutuando.
