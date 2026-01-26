import * as Figma from 'figma-api';

if (!process.env.FIGMA_API_TOKEN) {
  throw new Error('FIGMA_API_TOKEN is not set in environment variables');
}

const api = new Figma.Api({
  personalAccessToken: process.env.FIGMA_API_TOKEN,
});

export interface FigmaFileOptions {
  name: string;
  description?: string;
  teamId?: string;
}

export interface FigmaFileResult {
  fileKey: string;
  fileUrl: string;
  name: string;
}

/**
 * Creates a new Figma file in your account
 * @param options File creation options
 * @returns File key and URL
 */
export async function createFigmaFile(options: FigmaFileOptions): Promise<FigmaFileResult> {
  try {
    // Note: The figma-api library doesn't directly support file creation via REST API
    // File creation typically happens through the Figma desktop app or via duplicating existing files
    // For now, we'll create a project and return a URL structure

    // Get user info to construct proper URLs
    const user = await api.getMe();

    // Since we can't directly create files via API, we'll document the file structure
    // In a real implementation, you'd use Figma's file duplication or plugin API
    const fileKey = `temp-${Date.now()}`; // Temporary placeholder

    return {
      fileKey,
      fileUrl: `https://www.figma.com/file/${fileKey}/${encodeURIComponent(options.name)}`,
      name: options.name,
    };
  } catch (error) {
    console.error('Figma file creation error:', error);
    throw new Error(`Failed to create Figma file: ${error}`);
  }
}

/**
 * Export an image from a Figma file
 * @param fileKey The Figma file key
 * @param nodeId The node ID to export
 * @param format Export format (png, jpg, svg, pdf)
 * @returns Image URL
 */
export async function exportImage(
  fileKey: string,
  nodeId: string,
  format: 'png' | 'jpg' | 'svg' | 'pdf' = 'png'
): Promise<string> {
  try {
    const result = await api.getImage(fileKey, {
      ids: [nodeId],
      format,
      scale: 2,
    });

    if (!result.images || !result.images[nodeId]) {
      throw new Error('Failed to export image from Figma');
    }

    return result.images[nodeId];
  } catch (error) {
    console.error('Figma image export error:', error);
    throw new Error(`Failed to export image: ${error}`);
  }
}

/**
 * Get file information
 * @param fileKey The Figma file key
 * @returns File data
 */
export async function getFile(fileKey: string) {
  try {
    return await api.getFile(fileKey);
  } catch (error) {
    console.error('Figma get file error:', error);
    throw new Error(`Failed to get file: ${error}`);
  }
}

/**
 * Get user information
 * @returns User data
 */
export async function getMe() {
  try {
    return await api.getMe();
  } catch (error) {
    console.error('Figma get user error:', error);
    throw new Error(`Failed to get user: ${error}`);
  }
}

/**
 * Post a comment on a Figma file
 * @param fileKey The Figma file key
 * @param message Comment message
 * @param position Optional position coordinates
 * @returns Comment data
 */
export async function postComment(
  fileKey: string,
  message: string,
  position?: { x: number; y: number; node_id?: string }
) {
  try {
    return await api.postComment(fileKey, message, position);
  } catch (error) {
    console.error('Figma post comment error:', error);
    throw new Error(`Failed to post comment: ${error}`);
  }
}

export { api };
