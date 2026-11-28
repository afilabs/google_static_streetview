import { useCallback, useEffect, useState } from 'react'
import { AdvancedMarker, useAdvancedMarkerRef, Map, useMap } from '@vis.gl/react-google-maps'
import PlaceSearch from './components/PlaceSearch'
import StreetViewCard from './components/StreetViewCard'
import { trackEvent } from './services/analytics'
import './App.css'

const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'

const DEFAULT_CENTER = { lat: 49.2827, lng: -123.1207 }
const DEFAULT_ZOOM = 13
const PLACE_ZOOM = 17
const MARKER_POSITION = 0.8

export default function App() {
  const map = useMap()
  const [markerRef, marker] = useAdvancedMarkerRef()
  const [place, setPlace] = useState(null)
  const [isStreetViewOpen, setIsStreetViewOpen] = useState(false)

  const handleSelectPlace = useCallback((selected) => {
    setPlace(selected)
    setIsStreetViewOpen(true)
    trackEvent('search_place')
  }, [])

  const openStreetView = useCallback(() => setIsStreetViewOpen(true), [])
  const closeStreetView = useCallback(() => setIsStreetViewOpen(false), [])

  useEffect(() => {
    if (!map || !place || !isStreetViewOpen) return

    map.setZoom(PLACE_ZOOM)
    map.setCenter(place.location)

    const mapHeight = map.getDiv().clientHeight
    map.panBy(0, -mapHeight * (MARKER_POSITION - 0.5))
  }, [map, place, isStreetViewOpen])

  return (
    <div className="App">
      <Map
        mapId={MAP_ID}
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={DEFAULT_ZOOM}
        gestureHandling="greedy"
        disableDefaultUI
        clickableIcons={false}
      >
        {place && (
          <AdvancedMarker
            ref={markerRef}
            position={place.location}
            title={place.address}
            onClick={openStreetView}
          />
        )}
      </Map>

      <div className="SearchPanel">
        <p className="SearchPanel-label">Location</p>
        <PlaceSearch onSelectPlace={handleSelectPlace} />
      </div>

      {place && isStreetViewOpen && marker && (
          <StreetViewCard key={place.id} place={place} anchor={marker} onClose={closeStreetView} />
        )}
    </div>
  )
}