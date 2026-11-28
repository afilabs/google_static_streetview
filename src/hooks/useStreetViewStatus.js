import { useCallback, useEffect, useState } from 'react'
import { fetchStreetViewMetadata } from '../services/streetView'

export function useStreetViewStatus(location) {
  const { lat, lng } = location
  const key = `${lat},${lng}`
  const [result, setResult] = useState({ key: null, status: 'checking' })

  useEffect(() => {
    let isCancelled = false
    const resultKey = `${lat},${lng}`

    fetchStreetViewMetadata({ lat, lng })
      .then((metadata) => {
        if (isCancelled) return
        if (metadata.status === 'OK') {
          setResult({ key: resultKey, status: 'ok' })
        } else if (metadata.status === 'ZERO_RESULTS') {
          setResult({ key: resultKey, status: 'unavailable' })
        } else {
          setResult({ key: resultKey, status: 'error' })
        }
      })
      .catch(() => {
        if (isCancelled) return
        setResult({ key: resultKey, status: 'error' })
      })

    return () => {
      isCancelled = true
    }
  }, [lat, lng])

  const markImageError = useCallback(() => {
    setResult({ key, status: 'error' })
  }, [key])

  const status = result.key === key ? result.status : 'checking'
  return { status, markImageError }
}