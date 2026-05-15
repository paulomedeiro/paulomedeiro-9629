# Design Direction — #eucansei

## Brand
- **Tom**: institucional, sério, cívico, sem partidarismo, sem agressividade
- **Voz**: direta, empática, corajosa

## Cores
```
Background:     #0a0a0a  (quase preto)
Surface:        #111111  (cards)
Surface-2:      #1a1a1a  (bordas/separadores)
Accent Red:     #e63946  (CTA, destaques)
Accent Muted:   #c1121f  (hover)
Text Primary:   #f8f9fa
Text Secondary: #adb5bd
Text Muted:     #6c757d
Border:         #222222
```

## Tipografia
- **Display**: Sora (weights 400, 600, 700, 800)
- **Body**: Inter (weights 400, 500)
- Import via Google Fonts
- Headline Hero: 72–96px, weight 800
- Section title: 40–56px, weight 700
- Body: 16–18px, weight 400

## Layout
- Mobile-first, max-width: 1280px
- Sections alternando dark/surface background
- Grid-breaking nos títulos (offset, sangria)
- Padding section: 80px vertical (mobile: 48px)

## Motion (framer-motion / motion)
- Entrada de seções: fade-up com stagger
- Cards: hover scale(1.02)
- Contadores: animate number on scroll
- Nenhuma animação contínua que distraia

## Componentes
- Botão primário: bg-red, text-white, rounded-full
- Botão outline: border-red, text-red
- Card: bg-surface, border border-surface-2, rounded-2xl
- Badge de categoria: pill colorida
- Input/Textarea: bg-surface-2, border-surface, focus:border-accent

## Iconografia
- Lucide React
- Stroke weight 1.5
- Size: 20–24px inline, 40–48px decorativo

## Mapas / Charts
- Mapa: escala do vermelho (baixo = `#3d0007`, alto = `#e63946`) sobre fundo escuro
- Recharts: cores das categorias, sem grid visível, tooltips dark
- Word cloud: tons de vermelho e cinza
