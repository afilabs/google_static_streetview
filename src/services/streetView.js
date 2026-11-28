const STREET_VIEW_API = 'https://maps.googleapis.com/maps/api/streetview'
const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

export function streetViewImageUrl(location, { width = IMAGE_WIDTH, height = IMAGE_HEIGHT } = {}) {
  const params = new URLSearchParams({
    size: `${width}x${height}`,
    location: `${location.lat},${location.lng}`,
    source: 'outdoor',
    return_error_code: 'true',
    key: API_KEY,
  })

  return `${STREET_VIEW_API}?${params}`
}

// Asks the free metadata endpoint whether imagery exists near a location.
// Resolves to the JSON response: { status, date, pano_id, location, copyright }.
export async function fetchStreetViewMetadata(location) {
  const params = new URLSearchParams({
    location: `${location.lat},${location.lng}`,
    source: 'outdoor',
    key: API_KEY,
  })

  const response = await fetch(`${STREET_VIEW_API}/metadata?${params}`)
  if (!response.ok) {
    throw new Error(`Street View metadata request failed with HTTP ${response.status}`)
  }
  return response.json()
}