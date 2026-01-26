import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

/**
 * Setup Figma access information for the designer
 */
export async function POST(request: Request) {
  try {
    // Get designer agent
    const designerResult = await sql`
      SELECT id FROM agents WHERE name = 'Lead Designer'
    `;

    if (designerResult.rows.length === 0) {
      return NextResponse.json({ error: 'Designer agent not found' }, { status: 404 });
    }

    const designerId = designerResult.rows[0].id;

    // Check if Figma access material already exists
    const existing = await sql`
      SELECT id FROM agent_materials
      WHERE agent_id = ${designerId}
      AND title ILIKE '%figma%'
    `;

    if (existing.rows.length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Figma access already configured',
        alreadyExists: true
      });
    }

    // Add Figma access information
    await sql`
      INSERT INTO agent_materials (agent_id, title, content, material_type)
      VALUES (
        ${designerId},
        'Figma API Access',
        'You have access to Figma through the Figma API integration in this application.

## Your Figma Capabilities:

1. **File Access**: You can access Figma files using the Figma API client
2. **API Token**: The system has a configured Figma API token (FIGMA_API_TOKEN)
3. **Integration Location**: lib/figma/client.ts contains the Figma API client

## How to Use Figma:

When a user asks you to:
- Review a design in Figma
- Export assets from Figma
- Check design specs
- Get colors/fonts from a design

You can access Figma files through the API integration. The Figma API client is available and configured.

## Important Notes:

- You have full access to Figma files the token has permissions for
- You can retrieve file information, images, and design data
- The API client handles authentication automatically
- If you encounter any access issues, let the user know the specific file ID or URL you need

## Example Usage Context:

User: "Can you check the button design in Figma?"
You: "I can access Figma! Please provide the Figma file URL or file ID, and I will review the button design for you."

You are equipped with Figma access - use it confidently when design review or asset extraction is needed.',
        'api-access'
      )
    `;

    return NextResponse.json({
      success: true,
      message: 'Figma access configured for designer',
      designerId
    });

  } catch (error) {
    console.error('Setup Figma access error:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}
