import { NextResponse } from 'next/server'

import { prisma } from '@/lib/db'
import { generateApiToken } from '@/lib/utils'

interface CreateTenantRequest {
  name: string
  surveyLink: string
  customMessage: string
}

interface CreateTenantResponse {
  success: true
  data: {
    id: string
    apiToken: string
    webhookURL: string
  }
}

interface ErrorResponse {
  success: false
  error: string
}

export async function POST(request: Request): Promise<NextResponse<CreateTenantResponse | ErrorResponse>> {
  try {
    const body = await request.json() as Partial<CreateTenantRequest>
    const { name, surveyLink, customMessage } = body

    if (!name || !surveyLink || !customMessage) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: name, surveyLink, customMessage' },
        { status: 400 }
      )
    }

    const apiToken = generateApiToken()

    const tenant = await prisma.tenant.create({
      data: {
        name: name.trim(),
        surveyLink: surveyLink.trim(),
        customMessage: customMessage.trim(),
        apiToken,
      },
    })

    const webhookURL = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/incoming?token=${tenant.apiToken}`

    return NextResponse.json({
      success: true,
      data: {
        id: tenant.id,
        apiToken: tenant.apiToken,
        webhookURL,
      },
    })
  } catch (error) {
    console.error('Error creating tenant:', error)
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    )
  }
}

