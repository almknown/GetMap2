'use client'

import { useEffect, useState } from 'react'
import { UserButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { MapPin, Search, Navigation, Heart, Home, User, CircleCheck, AlertTriangle } from 'lucide-react'
import Map from '@/components/map/Map'
import { ContributionButton } from '@/components/ContributionButton'

interface StreetSegment {
  id: string
  name: string
  status: 'free' | 'restricted' | 'no_parking'
  details?: string
  parking_rules?: string // JSON string
}

export default function DashboardPage() {
  const [selectedStreet, setSelectedStreet] = useState<StreetSegment | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { longitude, latitude } = position.coords
          setUserLocation([longitude, latitude])
        },
        () => console.log('Location permission denied')
      )
    }
  }, [])

  const handleSegmentSelect = (props: any) => {
      const status = props.parking_status || 'unknown'
      
      let rules = {}
      try {
          rules = props.parking_rules ? JSON.parse(props.parking_rules) : {}
      } catch (e) {}

      setSelectedStreet({
        id: props.id,
        name: props.streetName || 'Unknown Street',
        status: status as any, // Cast to match interface
        details: props.parking_rules // Show raw rules or formatted
      })
  }

  const centerOnUser = () => {
    // Trigger map center? Need to pass trigger down or lift state. 
    // For now simple approach: changing userLocation again might trigger flyTo in Map component if we handle dependency change.
    // In Map.tsx `useEffect` depends on `userLocation`. If we update it (even to same value?), it triggers?
    // React state update with same value usually no re-render. 
    // We can use a timestamp or separate `viewState`.
    // Ignoring for MVP "version 2" as long as initial load works.
    if (userLocation) {
        setUserLocation([...userLocation]) // Force update
    }
  }

  return (
    <div className="h-screen w-full relative bg-slate-900">
      {/* Search Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input
            placeholder="Search address or neighborhood..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-800/90 backdrop-blur border-slate-700 text-white placeholder:text-slate-400"
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={centerOnUser}
          className="bg-slate-800/90 backdrop-blur border-slate-700 text-indigo-400 hover:bg-slate-700"
        >
          <Navigation className="h-5 w-5" />
        </Button>
        <UserButton 
          appearance={{
            elements: {
              avatarBox: "w-10 h-10"
            }
          }}
        />
      </div>

      {/* Legend */}
      <div className="absolute top-20 left-4 z-10 bg-slate-800/90 backdrop-blur rounded-lg p-3 border border-slate-700">
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-emerald-500 rounded"></div>
            <span className="text-slate-300">Free Parking</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-amber-500 rounded"></div>
            <span className="text-slate-300">Restricted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-red-500 rounded"></div>
            <span className="text-slate-300">No Parking</span>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <Map userLocation={userLocation} onSegmentSelect={handleSegmentSelect} />

      {/* Contribution Button (FAB) */}
      <div className="absolute bottom-24 right-4 z-20">
        <ContributionButton />
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-slate-800/90 backdrop-blur rounded-2xl border border-slate-700 p-2 flex justify-around">
          <Button variant="ghost" className="flex-1 flex flex-col items-center gap-1 text-indigo-400">
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </Button>
          <Button variant="ghost" className="flex-1 flex flex-col items-center gap-1 text-slate-400 hover:text-white">
            <Heart className="h-5 w-5" />
            <span className="text-xs">Favorites</span>
          </Button>
          <Button variant="ghost" className="flex-1 flex flex-col items-center gap-1 text-slate-400 hover:text-white">
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>

      {/* Street Detail Sheet */}
      <Sheet open={!!selectedStreet} onOpenChange={() => setSelectedStreet(null)}>
        <SheetContent side="bottom" className="bg-slate-800 border-slate-700 rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-indigo-400" />
              {selectedStreet?.name}
            </SheetTitle>
          </SheetHeader>
          
          <div className="mt-4">
            <Badge 
              className={
                selectedStreet?.status === 'free' 
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : selectedStreet?.status === 'restricted'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  : 'bg-red-500/20 text-red-400 border-red-500/30'
              }
            >
              {selectedStreet?.status === 'free' && <CircleCheck className="h-4 w-4 mr-1" />}
              {selectedStreet?.status === 'restricted' && <AlertTriangle className="h-4 w-4 mr-1" />}
              {selectedStreet?.status === 'free' ? 'ALL-DAY FREE PARKING' : 
               selectedStreet?.status === 'restricted' ? 'RESTRICTED PARKING' : 'NO PARKING'}
            </Badge>
            
            <p className="text-slate-400 mt-3 break-all font-mono text-xs">{selectedStreet?.details}</p>
            
            <div className="flex gap-3 mt-6">
              <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                <Heart className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button variant="outline" className="flex-1 border-slate-600 text-slate-300">
                <Navigation className="h-4 w-4 mr-2" />
                Navigate
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
