/**
 * Tema com que nasce a página de quem se cadastra: claro, com o verde-esmeralda
 * escuro da marca. Os 11 temas do LinkBreeze continuam disponíveis como são.
 */
import { base, type ThemePreset } from "@/lib/theme-presets";

export const TEMA_DA_MARCA: ThemePreset = {
  ...base,
  name: "Inova Claro",
  isPreset: true,
  isActive: false,
  mode: "light",
  backgroundType: "solid",
  backgroundValue: "#ffffff",
  fontFamily: "outfit",
  primaryColor: "#1f4e3d",
  secondaryColor: "#2f6b55",
  cardBackground: "#ffffff",
  cardBorderColor: "#d8d2c5",
  textColor: "#1b2a24",
  mutedTextColor: "#4d5e57",
  linkStyle: "outline",
  animationType: "lift",
  radius: "12px",
  borderWidth: "1px",
  shadowStrength: "subtle",
};
