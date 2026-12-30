/**
 * Inova Link — Fase 1 do painel (desenho aprovado, 30/12/2026):
 * quais controles do editor de temas aparecem para a lojista.
 *
 * Tudo que está `false` fica ESCONDIDO da interface, mas continua existindo:
 * o campo segue no estado do formulário, nos presets, no banco e na
 * renderização da página pública. Para religar um controle, basta trocar
 * o valor para `true` — nada é apagado. Vale para todos os temas, porque o
 * editor é compartilhado.
 */
export const THEME_EDITOR_VISIBLE = {
  // Aba Efeitos inteira (brilho, ruído, cor do brilho, animação de revelação)
  tabEffects: false,

  // Plano de fundo
  backgroundColorList: false, // campo de cores separadas por vírgula
  cardBackgroundOpacity: false, // opacidade do fundo do cartão
  cardBorderColor: false, // cor da borda do cartão (inclui a opacidade dela)

  // Tipografia
  fontUpload: false, // upload de fonte personalizada
  fontScale: false,
  fontWeight: false,
  letterSpacing: false,
  cardFont: false, // fonte diferente para os cartões (+ seletor)

  // Links
  hoverEffect: false,
  cornerRadius: false, // raio dos links
  borderWidth: false, // espessura da borda
  shadow: false,
  glassBlur: false, // desfoque do vidro
  divider: false, // estilo, cor, espessura e opacidade/largura do divisor
  containerWidth: false, // largura do conteúdo
  density: false,
  profileLayoutInLinks: false, // "Layout do perfil" dentro da aba Links

  // Perfil
  avatarBorder: false,
  avatarSize: false,
  avatarFloat: false,
  displayNameAnimation: false,
} as const;
