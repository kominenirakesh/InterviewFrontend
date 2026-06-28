import { useState, useEffect, useRef, useCallback } from 'react'

interface UseVoiceSessionOptions {
  onMessage: (message: Record<string, unknown>) => void
  onError: (error: string) => void
  onClose: () => void
}

interface UseVoiceSessionReturn {
  connect: (sessionId: string) => Promise<void>
  disconnect: () => void
  sendCandidateResponse: (text: string) => Promise<void>
  endInterview: () => Promise<void>
  isConnected: boolean
  connectionState: 'disconnected' | 'connecting' | 'connected' | 'error'
}

export default function useVoiceSession({
  onMessage,
  onError,
  onClose
}: UseVoiceSessionOptions): UseVoiceSessionReturn {
  // State
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected')
  const [isConnected, setIsConnected] = useState(false)
  
  // Refs
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = 5
  const reconnectDelayRef = useRef(1000)
  const sessionIdRef = useRef<string | null>(null)

  // Connect to WebSocket
  const connect = useCallback(async (sessionId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    setConnectionState('connecting')
    sessionIdRef.current = sessionId

    try {
      // Determine WebSocket URL
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const host = window.location.host
      const wsUrl = `${protocol}//${host}/ws/interview/${sessionId}`

      // Create WebSocket connection
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      // Connection opened
      ws.onopen = () => {
        console.log('WebSocket connected')
        setConnectionState('connected')
        setIsConnected(true)
        reconnectAttemptsRef.current = 0
        reconnectDelayRef.current = 1000
      }

      // Message received
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.type === 'error') {
            onError(data.message || 'An error occurred')
          } else {
            onMessage(data)
          }
        } catch (e) {
          console.error('Error parsing WebSocket message:', e)
        }
      }

      // Connection closed
      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        setConnectionState('disconnected')
        setIsConnected(false)
        
        // Attempt to reconnect if not intentional close
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = reconnectDelayRef.current
          reconnectAttemptsRef.current += 1
          reconnectDelayRef.current = Math.min(delay * 2, 10000)
          
          console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttemptsRef.current})`)
          setTimeout(() => connect(sessionId), delay)
        } else {
          onClose()
        }
      }

      // Error occurred
      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setConnectionState('error')
        onError('Connection error occurred')
      }

    } catch (error) {
      console.error('Failed to connect:', error)
      setConnectionState('error')
      onError('Failed to establish connection')
    }
  }, [onMessage, onError, onClose])

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected')
      wsRef.current = null
    }
    setConnectionState('disconnected')
    setIsConnected(false)
  }, [])

  // Send candidate response
  const sendCandidateResponse = useCallback(async (text: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      onError('Not connected to server')
      return
    }

    try {
      wsRef.current.send(JSON.stringify({
        type: 'candidate_response',
        text
      }))
    } catch (error) {
      console.error('Failed to send response:', error)
      onError('Failed to send message')
    }
  }, [onError])

  // End interview
  const endInterview = useCallback(async () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return
    }

    try {
      wsRef.current.send(JSON.stringify({
        type: 'end_interview'
      }))
      
      // Give time for the message to be sent
      await new Promise(resolve => setTimeout(resolve, 500))
      
      disconnect()
    } catch (error) {
      console.error('Failed to end interview:', error)
    }
  }, [disconnect])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounted')
      }
    }
  }, [])

  // Keep-alive ping
  useEffect(() => {
    if (!isConnected) return

    const pingInterval = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }))
      }
    }, 30000)

    return () => clearInterval(pingInterval)
  }, [isConnected])

  return {
    connect,
    disconnect,
    sendCandidateResponse,
    endInterview,
    isConnected,
    connectionState
  }
}
