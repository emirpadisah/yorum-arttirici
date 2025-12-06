'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TenantData {
  name: string
  surveyLink: string
  customMessage: string
}

interface ToastState {
  show: boolean
  message: string
  type: 'success' | 'error'
}

interface ApiResponse {
  success: boolean
  error?: string
  message?: string
}

export default function TenantPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [tenant, setTenant] = useState<TenantData | null>(null)
  const [loading, setLoading] = useState(true)
  const [testLoading, setTestLoading] = useState(false)
  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: '',
    type: 'success',
  })

  const webhookURL = searchParams.get('webhookURL')
  const apiToken = searchParams.get('apiToken')
  const name = searchParams.get('name')
  const surveyLink = searchParams.get('surveyLink')
  const customMessage = searchParams.get('customMessage')

  useEffect(() => {
    if (webhookURL && apiToken && name && surveyLink && customMessage) {
      setTenant({
        name,
        surveyLink,
        customMessage,
      })
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [webhookURL, apiToken, name, surveyLink, customMessage])

  const handleCopyWebhook = async () => {
    if (!webhookURL) return

    try {
      await navigator.clipboard.writeText(webhookURL)
      setToast({ show: true, message: 'Webhook URL kopyalandı!', type: 'success' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    } catch (error) {
      setToast({ show: true, message: 'Kopyalama başarısız oldu', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    }
  }

  const handleTestMessage = async () => {
    if (!apiToken) {
      setToast({ show: true, message: 'API Token bulunamadı', type: 'error' })
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
      return
    }

    setTestLoading(true)
    try {
      const response = await fetch(`/api/incoming?token=${encodeURIComponent(apiToken)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: 'Test Kullanıcı',
          customerPhone: '905555555555',
        }),
      })

      const data = (await response.json()) as ApiResponse

      if (data.success) {
        setToast({ show: true, message: 'Test mesajı başarıyla gönderildi!', type: 'success' })
      } else {
        setToast({ show: true, message: data.error || 'Test mesajı gönderilemedi', type: 'error' })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Bir hata oluştu'
      setToast({ show: true, message: errorMessage, type: 'error' })
    } finally {
      setTestLoading(false)
      setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <p className="text-gray-500 text-center py-8">Yükleniyor...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          ← Geri
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Müşteri Detayları</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Müşteri Bilgileri</CardTitle>
          <CardDescription>Müşteri detaylarını görüntüleyin ve test mesajı gönderin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>İsim</Label>
            <p className="text-sm text-gray-600">{tenant?.name || 'N/A'}</p>
          </div>

          <div className="space-y-2">
            <Label>Survey Link</Label>
            <a
              href={tenant?.surveyLink || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:text-indigo-800 break-all text-sm"
            >
              {tenant?.surveyLink || 'N/A'}
            </a>
          </div>

          <div className="space-y-2">
            <Label>Özel Mesaj</Label>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{tenant?.customMessage || 'N/A'}</p>
          </div>

          <div className="space-y-2">
            <Label>API Token</Label>
            <p className="text-sm text-gray-600 font-mono break-all">{apiToken || 'N/A'}</p>
          </div>

          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                type="text"
                readOnly
                value={webhookURL || ''}
                className="font-mono text-sm"
              />
              <Button onClick={handleCopyWebhook} variant="outline">
                Kopyala
              </Button>
            </div>
          </div>

          <div className="pt-4 border-t">
            <Button
              onClick={handleTestMessage}
              disabled={testLoading || !apiToken}
            >
              {testLoading ? 'Gönderiliyor...' : 'Test Mesajı Gönder'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {toast.show && (
        <div
          className={`fixed bottom-4 right-4 px-6 py-3 rounded-md shadow-lg ${
            toast.type === 'success' ? 'bg-green-500' : 'bg-destructive'
          } text-white z-50 transition-opacity`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}

