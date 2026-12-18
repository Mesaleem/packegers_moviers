import { createContext, useContext, useEffect, useState } from 'react'
import type { Service, Navigation } from './api'

export const NavigationContext = createContext<ReturnType<typeof useFetch<Navigation>>>({
  data: null, loading: true, error: null,
})
export const useNavigationData = () => useContext(NavigationContext)

export const ServicesContext = createContext<ReturnType<typeof useFetch<Service[]>>>({
  data: null, loading: true, error: null,
})

export const useServices = () => useContext(ServicesContext)

/** A server-rendered page already has a complete snapshot. Fetch only missing data. */
export function useFetch<T>(load: () => Promise<T>, deps: unknown[] = [], initial: T | null = null) {
  const [data, setData] = useState<T | null>(initial)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(initial === null)

  useEffect(() => {
    if (initial !== null) return
    let alive = true
    setLoading(initial === null)
    setError(null)
    load()
      .then((d) => alive && setData(d))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading }
}
