interface SendWhatsappMessageParams {
  to: string
  name: string
  customMessage: string
  surveyLink: string
}

interface WhatsAppSuccessResponse {
  success: true
  data: unknown
}

interface WhatsAppErrorResponse {
  success: false
  error: string | Error | unknown
}

type WhatsAppResponse = WhatsAppSuccessResponse | WhatsAppErrorResponse

export async function sendWhatsappMessage({
  to,
  name,
  customMessage,
  surveyLink,
}: SendWhatsappMessageParams): Promise<WhatsAppResponse> {
  const token = process.env.WHATSAPP_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME || 'checkout_feedback_request'

  if (!token || !phoneNumberId) {
    console.error('WhatsApp API env variables missing.')
    return { success: false, error: 'Missing WhatsApp environment variables' }
  }

  const url = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`

  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'tr',
      },
      components: [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: name },
            { type: 'text', text: customMessage },
            { type: 'text', text: surveyLink },
          ],
        },
      ],
    },
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const result = await response.json()

    if (!response.ok) {
      console.error('Meta API Error:', result)
      const errorMessage = result.error?.message || 'Failed to send WhatsApp message'
      return { success: false, error: errorMessage }
    }

    console.log('WhatsApp message sent successfully:', result)
    return { success: true, data: result }
  } catch (error) {
    console.error('WhatsApp API request failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return { success: false, error: errorMessage }
  }
}

