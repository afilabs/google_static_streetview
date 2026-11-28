import { useEffect } from 'react'
import { InfoWindow } from '@vis.gl/react-google-maps'
import { streetViewImageUrl } from '../services/streetView'
import { useStreetViewStatus } from '../hooks/useStreetViewStatus'
import { trackEvent } from '../services/analytics'
import './StreetViewCard.css'

const IMAGE_SIZE = { width: 400, height: 200 }

const MESSAGES = {
  checking: 'Loading Street View…',
  unavailable: 'No Street View imagery is available for this location.',
  error: 'The Street View image could not be loaded.',
}

export default function StreetViewCard({ place, anchor, onClose }) {
  const { status, markImageError } = useStreetViewStatus(place.location)
  const imageUrl = streetViewImageUrl(place.location, IMAGE_SIZE)

  useEffect(() => {
    if (status === 'ok') trackEvent('streetview_shown')
    if (status === 'unavailable') trackEvent('streetview_unavailable', { reason: 'no_imagery' })
    if (status === 'error') trackEvent('streetview_unavailable', { reason: 'error' })
  }, [status])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      trackEvent('card_close', { method: 'escape' })
      onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <InfoWindow
      anchor={anchor}
      headerContent={<p className="StreetViewCard-title">{place.address}</p>}
      ariaLabel={`Street View of ${place.address}`}
      maxWidth={IMAGE_SIZE.width + 32}
      shouldFocus={false}
      onCloseClick={() => {
        trackEvent('card_close', { method: 'button' })
        onClose()
      }}
    >
      <div className="StreetViewCard-frame">
        {status === 'ok' ? (
          <img
            src={imageUrl}
            alt={`Street View of ${place.address}`}
            width={IMAGE_SIZE.width}
            height={IMAGE_SIZE.height}
            onError={markImageError}
          />
        ) : (
          <p className="StreetViewCard-message">{MESSAGES[status]}</p>
        )}
      </div>
    </InfoWindow>
  )
}