export const trainRoutes: Record<string, Record<string, string>> = {
  shibuya: { 'Asakusa Station': 'Tokyo Metro Ginza Line → Asakusa', 'Shibuya Station': 'Walk from Shibuya Station', 'Oshiage Station': 'Tokyo Metro Hanzomon Line → Oshiage', 'Ueno Station': 'Tokyo Metro Ginza Line → Ueno' },
  shinjuku: { 'Asakusa Station': 'JR Chuo Line → Kanda; change to Tokyo Metro Ginza Line → Asakusa', 'Shibuya Station': 'JR Yamanote Line → Shibuya', 'Oshiage Station': 'Toei Shinjuku Line → Jimbocho; change to Tokyo Metro Hanzomon Line → Oshiage', 'Ueno Station': 'JR Yamanote Line → Ueno' },
  asakusa: { 'Asakusa Station': 'Walk from Asakusa Station', 'Shibuya Station': 'Tokyo Metro Ginza Line → Shibuya', 'Oshiage Station': 'Tobu Skytree Line → Tokyo Skytree Station', 'Ueno Station': 'Tokyo Metro Ginza Line → Ueno' },
  ueno: { 'Asakusa Station': 'Tokyo Metro Ginza Line → Asakusa', 'Shibuya Station': 'JR Yamanote Line → Shibuya', 'Oshiage Station': 'Tokyo Metro Ginza Line → Asakusa; change to Tobu Skytree Line → Tokyo Skytree Station', 'Ueno Station': 'Walk from Ueno Station' },
  tokyo: { 'Asakusa Station': 'JR Yamanote Line → Kanda; change to Tokyo Metro Ginza Line → Asakusa', 'Shibuya Station': 'JR Yamanote Line → Shibuya', 'Oshiage Station': 'Tokyo Metro Marunouchi Line → Otemachi; change to Tokyo Metro Hanzomon Line → Oshiage', 'Ueno Station': 'JR Yamanote Line → Ueno' },
};
