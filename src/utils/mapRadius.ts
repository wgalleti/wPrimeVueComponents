/** Raio em metros → texto pt-BR: "350 m" até 999 m, "1,2 km" a partir de 1000. */
export function formatRadius(metros: number): string {
  const m = Math.round(metros)
  if (m < 1000) return `${m} m`
  return `${(Math.round(m / 100) / 10).toString().replace('.', ',')} km`
}

/** Metros → grau de longitude ao longo do paralelo de `lat` (esfera de 6.371 km,
 *  a mesma que o `map.distance` do Leaflet usa). Posiciona a alça na borda leste. */
export function metrosParaGrausLng(metros: number, lat: number): number {
  return ((metros / (6371000 * Math.cos((lat * Math.PI) / 180))) * 180) / Math.PI
}
