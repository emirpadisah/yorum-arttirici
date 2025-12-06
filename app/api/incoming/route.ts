import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/db'
import { sendWhatsappMessage } from '@/lib/whatsapp'
import { normalizePhone } from '@/lib/utils'

interface IncomingRequest {
  customerName: string
  customerPhone: string
}

interface IncomingResponse {
  success: true
  message: string
}

interface ErrorResponse {
  success: false
  error: string
}

export async function POST(request: NextRequest): Promise<NextResponse<IncomingResponse | ErrorResponse>> {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token is required' },
        { status: 400 }
      )
    }

    const tenant = await prisma.tenant.findUnique({
      where: { apiToken: token },
    })

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      )
    }

    const body = await request.json() as Partial<IncomingRequest>
    const { customerName, customerPhone } = body

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: customerName, customerPhone' },
        { status: 400 }
      )
    }

    let normalizedPhone: string
    try {
      normalizedPhone = normalizePhone(customerPhone)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Invalid phone number format'
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      )
    }

    const result = await sendWhatsappMessage({
      to: normalizedPhone,
      name: customerName.trim(),
      customMessage: tenant.customMessage,
      surveyLink: tenant.surveyLink,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error instanceof Error ? result.error.message : 'Failed to send WhatsApp message' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'WhatsApp message sent successfully',
    })
  } catch (error) {
    console.error('Error in incoming route:', error)
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    )
  }
}

