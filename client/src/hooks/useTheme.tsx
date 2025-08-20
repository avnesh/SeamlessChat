import { useContext } from "react";
import { ThemeProvider, useTheme as useThemeInternal } from "@/components/ui/theme-provider";

export { ThemeProvider };
export const useTheme = useThemeInternal;
