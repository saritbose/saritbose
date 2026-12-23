import type { ThemeCompiler } from "../engine/types";
import { twilightNeuronTheme } from "./v7-twilight-neuron";
import { overdriveStudioTheme } from "./overdrive-studio";

export const THEME_COMPILERS: ThemeCompiler[] = [
  twilightNeuronTheme,
  overdriveStudioTheme,
];
