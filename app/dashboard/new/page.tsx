'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface CreateTenantResponse {
  success: boolean
  data?: {
    id: string
    apiToken: string
    webhookURL: string
  }
  error?: string
}

export default function NewTenantPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [surveyLink, setSurveyLink] = useState('')
  const [customMessage, setCustomMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/create-tenant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          surveyLink: surveyLink.trim(),
          customMessage: customMessage.trim(),
        }),
      })

      const data = (await response.json()) as CreateTenantResponse

      if (!response.ok || !data.success || !data.data) {
        setError(data.error || 'Bir hata oluştu')
        setLoading(false)
        return
      }

      const params = new URLSearchParams({
        webhookURL: data.data.webhookURL,
        apiToken: data.data.apiToken,
        name: name.trim(),
        surveyLink: surveyLink.trim(),
        customMessage: customMessage.trim(),
      })
      router.push(`/dashboard/tenant/${data.data.id}?${params.toString()}`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Bir hata oluştu. Lütfen tekrar deneyin.'
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Yeni Müşteri Ekle</CardTitle>
          <CardDescription>
            Yeni bir müşteri eklemek için aşağıdaki formu doldurun
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 bg-destructive/15 text-destructive text-sm p-3 rounded-md border border-destructive/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">İsim</Label>
              <Input
                type="text"
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Müşteri ismi"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="surveyLink">Survey Link</Label>
              <Input
                type="url"
                id="surveyLink"
                required
                value={surveyLink}
                onChange={(e) => setSurveyLink(e.target.value)}
                placeholder="https://example.com/survey"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customMessage">Özel Mesaj</Label>
              <Textarea
                id="customMessage"
                required
                rows={4}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Müşterilere gönderilecek özel mesaj"
                disabled={loading}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
                İptal
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

