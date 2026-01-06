
'use client'

import { Button } from '@/components/ui/button'
import { Camera, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@clerk/nextjs'

export function ContributionButton() {
  const [uploading, setUploading] = useState(false)
  const { user } = useUser()

  const openCamera = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment'
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      if (!user) {
        toast.error('Please sign in to contribute')
        return
      }

      setUploading(true)
      const toastId = toast.loading('Analyzing sign...')

      try {
        // Get location
        navigator.geolocation.getCurrentPosition(async (position) => {
          const formData = new FormData()
          formData.append('file', file)
          formData.append('lat', position.coords.latitude.toString())
          formData.append('lng', position.coords.longitude.toString())
          formData.append('userId', user.id)

          const res = await fetch('/api/contribute', {
            method: 'POST',
            body: formData
          })

          if (!res.ok) throw new Error('Upload failed')

          const data = await res.json()
          toast.success('Report submitted! ID: ' + data.reportId, { id: toastId })
        }, (err) => {
           toast.error('Location required', { id: toastId })
           setUploading(false)
        })
      } catch (err) {
        toast.error('Failed to submit report', { id: toastId })
      } finally {
        setUploading(false)
      }
    }

    input.click()
  }

  return (
    <Button 
      variant="default" 
      size="icon" 
      className="rounded-full h-14 w-14 shadow-lg bg-indigo-600 hover:bg-indigo-700"
      onClick={openCamera}
      disabled={uploading}
    >
      {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Camera className="h-6 w-6" />}
    </Button>
  )
}
