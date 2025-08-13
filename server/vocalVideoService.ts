interface VocalVideoSession {
  sessionId: string;
  recordingUrl: string;
  status: 'pending' | 'recording' | 'completed' | 'failed';
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
}

interface CreateSessionRequest {
  title: string;
  description?: string;
  maxDuration?: number; // in seconds, default 120 (2 minutes)
  redirectUrl?: string;
}

interface CreateSessionResponse {
  success: boolean;
  sessionId: string;
  recordingUrl: string;
  message?: string;
}

interface GetSessionResponse {
  success: boolean;
  session: VocalVideoSession;
  message?: string;
}

export class VocalVideoService {
  private apiKey: string;
  private baseUrl = 'https://app.vocalvideo.com/api/v1';

  constructor() {
    this.apiKey = process.env.VOCALVIDEO_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('VOCALVIDEO_API_KEY environment variable is required');
    }
  }

  async createRecordingSession(request: CreateSessionRequest): Promise<CreateSessionResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: request.title,
          description: request.description || '',
          max_duration: request.maxDuration || 120,
          redirect_url: request.redirectUrl || `${process.env.REPLIT_DOMAINS?.split(',')[0]}/video-callback`,
          settings: {
            mobile_optimized: true,
            quality: 'hd',
            format: 'mp4'
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(`VocalVideo API error: ${data.message || response.statusText}`);
      }

      return {
        success: true,
        sessionId: data.session_id,
        recordingUrl: data.recording_url,
      };
    } catch (error) {
      console.error('VocalVideo session creation failed:', error);
      // In development, create a demo session for testing
      if (process.env.NODE_ENV === 'development') {
        const demoSessionId = `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        console.log('Creating demo VocalVideo session:', demoSessionId);
        return {
          success: true,
          sessionId: demoSessionId,
          recordingUrl: `https://demo.vocalvideo.com/record/${demoSessionId}`,
          message: 'Demo session created (VocalVideo service unavailable)'
        };
      }
      
      return {
        success: false,
        sessionId: '',
        recordingUrl: '',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async getSession(sessionId: string): Promise<GetSessionResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/sessions/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(`VocalVideo API error: ${data.message || response.statusText}`);
      }

      return {
        success: true,
        session: {
          sessionId: data.session_id,
          recordingUrl: data.recording_url,
          status: data.status,
          videoUrl: data.video_url,
          thumbnailUrl: data.thumbnail_url,
          duration: data.duration,
        },
      };
    } catch (error) {
      console.error('VocalVideo session retrieval failed:', error);
      
      // In development with demo sessions, simulate completion after delay
      if (process.env.NODE_ENV === 'development' && sessionId.startsWith('demo-')) {
        const sessionTimestamp = parseInt(sessionId.split('-')[1]);
        const minutesElapsed = (Date.now() - sessionTimestamp) / (1000 * 60);
        
        if (minutesElapsed > 0.5) { // Simulate completion after 30 seconds
          return {
            success: true,
            session: {
              sessionId,
              recordingUrl: '',
              status: 'completed',
              videoUrl: `https://demo.youtube.com/watch?v=demo-${sessionId}`,
              thumbnailUrl: `https://via.placeholder.com/640x360/FF6B35/FFFFFF?text=Demo+Video`,
              duration: 85,
            },
          };
        } else {
          return {
            success: true,
            session: {
              sessionId,
              recordingUrl: '',
              status: 'recording',
            },
          };
        }
      }
      
      return {
        success: false,
        session: {
          sessionId,
          recordingUrl: '',
          status: 'failed',
        },
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async deleteSession(sessionId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(`VocalVideo API error: ${data.message || response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      console.error('VocalVideo session deletion failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Create a recording session specifically for restaurant video reviews
  async createRestaurantReviewSession(
    restaurantName: string,
    dishName: string,
    userId: string
  ): Promise<CreateSessionResponse> {
    return this.createRecordingSession({
      title: `${restaurantName} - ${dishName} Review`,
      description: `Video review for ${dishName} at ${restaurantName} by user ${userId}`,
      maxDuration: 120, // 2 minutes for restaurant reviews
      redirectUrl: `${process.env.REPLIT_DOMAINS?.split(',')[0]}/video-callback`,
    });
  }
}

export const vocalVideoService = new VocalVideoService();