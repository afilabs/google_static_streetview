import { useEffect, useRef } from 'react'
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps'
import './PlaceSearch.css'

export default function PlaceSearch({ onSelectPlace }) {
  const places = useMapsLibrary('places')
  const map = useMap()
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!places || !map || !container) return

    const autocomplete = new places.PlaceAutocompleteElement()
    container.appendChild(autocomplete)

    const updateBias = () => {
      autocomplete.locationBias = map.getBounds() ?? null
    }
    updateBias()
    const idleListener = map.addListener('idle', updateBias)

    const handleSelect = async (event) => {
      const { placePrediction } = event
      const place = placePrediction.toPlace()

      try {
        await place.fetchFields({ fields: ['formattedAddress', 'location'] })
      } catch (error) {
        console.error('Could not fetch place details', error)
        return
      }
      if (!place.location) return

      onSelectPlace({
        id: place.id,
        address: place.formattedAddress ?? placePrediction.text.toString(),
        location: place.location.toJSON(),
      })
    }
    autocomplete.addEventListener('gmp-select', handleSelect)

    return () => {
      autocomplete.removeEventListener('gmp-select', handleSelect)
      idleListener.remove()
      autocomplete.remove()
    }
  }, [places, map, onSelectPlace])

  return <div ref={containerRef} className="PlaceSearch" />
}
