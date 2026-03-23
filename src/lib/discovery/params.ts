export type GeoPoint = {
  lat: number
  lon: number
}

export const discoveryParams = {
  nearby: {
    radiusKm: 20,
    originPlaceSlug: 'zagreb'
  },
  disclaimer:
    'Testna verzija: podaci su demonstracijski i mogu odstupati od stvarnih termina, lokacija i voditelja.',
  placeCoordinates: {
    zagreb: { lat: 45.815, lon: 15.9819 },
    samobor: { lat: 45.804, lon: 15.764 },
    medugorje: { lat: 43.1962, lon: 17.6772 },
    split: { lat: 43.5081, lon: 16.4402 },
    rijeka: { lat: 45.3271, lon: 14.4422 },
    'marija-bistrica': { lat: 45.9422, lon: 16.1114 },
    osijek: { lat: 45.5511, lon: 18.6939 },
    zadar: { lat: 44.1194, lon: 15.2314 }
  } as Record<string, GeoPoint>
} as const
