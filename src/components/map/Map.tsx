
'use client'

import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

interface MapProps {
  userLocation: [number, number] | null
  onSegmentSelect: (segment: any) => void
}

export default function Map({ userLocation, onSegmentSelect }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
      center: [-122.4194, 37.7749], // San Francisco default
      zoom: 14,
    })

    map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right')

    map.current.on('load', () => {
      // 1. Update Map Source (Vector Tiles)
      map.current!.addSource("street-segments", {
        type: "vector",
        tiles: [`${window.location.origin}/api/tiles/{z}/{x}/{y}`],
        minzoom: 12,
        maxzoom: 20,
      });

      // 2. Universal Styling
      map.current!.addLayer({
        id: "streets-line",
        type: "line",
        source: "street-segments",
        "source-layer": "default", 
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-width": ["interpolate", ["linear"], ["zoom"], 12, 2, 18, 8],
          "line-color": ["get", "status_color"], 
        },
      });

      // 3. Interaction Handlers
      map.current!.on("click", "streets-line", (e) => {
        const feature = e.features?.[0];
        if (feature) {
             onSegmentSelect(feature.properties)
        }
      });
      
      map.current!.on('mouseenter', 'streets-line', () => {
        if (map.current) map.current.getCanvas().style.cursor = 'pointer'
      })
      map.current!.on('mouseleave', 'streets-line', () => {
        if (map.current) map.current.getCanvas().style.cursor = ''
      })
    })

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, []) // Initial load

  // Effect for user location
  useEffect(() => {
      if (userLocation && map.current) {
          map.current.flyTo({ center: userLocation, zoom: 15 })
          
          // Clear existing markers if we want strictly one user marker? 
          // For now just add new one or assume only one update.
          new maplibregl.Marker({ color: '#6366F1' })
            .setLngLat(userLocation)
            .addTo(map.current)
      }
  }, [userLocation])

  return <div ref={mapContainer} className="h-full w-full" />
}
