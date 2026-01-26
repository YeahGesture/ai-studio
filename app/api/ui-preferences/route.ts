import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export interface UIPreferences {
  id?: string;
  userId?: string;
  theme: 'modern' | 'terminal' | 'auto';
  componentSize: 'compact' | 'comfortable' | 'spacious';
  typography: 'default' | 'large' | 'extra-large';
  mobileFriendly: boolean;
  navigationStyle: 'sidebar' | 'top' | 'minimal';
  density: 'high' | 'medium' | 'low';
  colorScheme: 'default' | 'high-contrast' | 'reduced-motion';
  accessibilityMode: boolean;
  created_at?: string;
  updated_at?: string;
}

// Initialize UI preferences table
async function initializeTable() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS ui_preferences (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) DEFAULT 'default',
        theme VARCHAR(20) DEFAULT 'modern',
        component_size VARCHAR(20) DEFAULT 'comfortable',
        typography VARCHAR(20) DEFAULT 'large',
        mobile_friendly BOOLEAN DEFAULT true,
        navigation_style VARCHAR(20) DEFAULT 'minimal',
        density VARCHAR(10) DEFAULT 'medium',
        color_scheme VARCHAR(30) DEFAULT 'default',
        accessibility_mode BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id)
      )
    `;

    // Insert default preferences if they don't exist
    await sql`
      INSERT INTO ui_preferences (user_id, theme, component_size, typography, mobile_friendly, navigation_style, density)
      VALUES ('default', 'modern', 'comfortable', 'large', true, 'minimal', 'medium')
      ON CONFLICT (user_id) DO NOTHING
    `;
  } catch (error) {
    console.error('Error initializing UI preferences table:', error);
  }
}

export async function GET(request: NextRequest) {
  try {
    await initializeTable();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default';

    const result = await sql`
      SELECT 
        user_id,
        theme,
        component_size,
        typography,
        mobile_friendly,
        navigation_style,
        density,
        color_scheme,
        accessibility_mode,
        created_at,
        updated_at
      FROM ui_preferences 
      WHERE user_id = ${userId}
    `;

    const preferences = result.rows[0];
    
    if (!preferences) {
      // Return default preferences
      const defaultPreferences: UIPreferences = {
        userId: 'default',
        theme: 'modern',
        componentSize: 'comfortable',
        typography: 'large',
        mobileFriendly: true,
        navigationStyle: 'minimal',
        density: 'medium',
        colorScheme: 'default',
        accessibilityMode: false,
      };

      return NextResponse.json({
        success: true,
        preferences: defaultPreferences,
      });
    }

    const uiPreferences: UIPreferences = {
      userId: preferences.user_id,
      theme: preferences.theme,
      componentSize: preferences.component_size,
      typography: preferences.typography,
      mobileFriendly: preferences.mobile_friendly,
      navigationStyle: preferences.navigation_style,
      density: preferences.density,
      colorScheme: preferences.color_scheme,
      accessibilityMode: preferences.accessibility_mode,
      created_at: preferences.created_at?.toISOString(),
      updated_at: preferences.updated_at?.toISOString(),
    };

    return NextResponse.json({
      success: true,
      preferences: uiPreferences,
    });

  } catch (error) {
    console.error('Error fetching UI preferences:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch UI preferences' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeTable();

    const body = await request.json();
    const {
      userId = 'default',
      theme = 'modern',
      componentSize = 'comfortable',
      typography = 'large',
      mobileFriendly = true,
      navigationStyle = 'minimal',
      density = 'medium',
      colorScheme = 'default',
      accessibilityMode = false,
    } = body;

    // Update or insert preferences
    await sql`
      INSERT INTO ui_preferences (
        user_id, theme, component_size, typography, mobile_friendly, 
        navigation_style, density, color_scheme, accessibility_mode, updated_at
      ) VALUES (
        ${userId}, ${theme}, ${componentSize}, ${typography}, ${mobileFriendly},
        ${navigationStyle}, ${density}, ${colorScheme}, ${accessibilityMode}, CURRENT_TIMESTAMP
      )
      ON CONFLICT (user_id) 
      DO UPDATE SET
        theme = EXCLUDED.theme,
        component_size = EXCLUDED.component_size,
        typography = EXCLUDED.typography,
        mobile_friendly = EXCLUDED.mobile_friendly,
        navigation_style = EXCLUDED.navigation_style,
        density = EXCLUDED.density,
        color_scheme = EXCLUDED.color_scheme,
        accessibility_mode = EXCLUDED.accessibility_mode,
        updated_at = CURRENT_TIMESTAMP
    `;

    return NextResponse.json({
      success: true,
      message: 'UI preferences updated successfully',
    });

  } catch (error) {
    console.error('Error updating UI preferences:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update UI preferences' },
      { status: 500 }
    );
  }
}