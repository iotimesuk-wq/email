'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import moment from 'moment'
import {
  Mail, Copy, RefreshCw, Trash2, Clock, Inbox,
  CheckCircle, AlertCircle, Zap, Globe, Shield,
  Download, ExternalLink
} from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN || 'zapcrest.cab'

interface Email {
  id: string
  to: string
  from: string
  subject: string
  text: string
  html: string
  date: string
  receivedAt: string
  attachments: Array<{
    filename: string
    contentType: string
    size: number
    content: string
  }>
}

export default function Home() {
  const [currentEmail, setCurrentEmail] = useState<string>('')
  const [emails, setEmails] = useState<Email[]>([])
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [customUsername, setCustomUsername] = useState('')

  // Generate random email on mount
  useEffect(() => {
    generateEmail()
  }, [])

  // WebSocket connection
  useEffect(() => {
    if (!currentEmail) return

    const websocket = new WebSocket(WS_URL)

    websocket.onopen = () => {
      console.log('WebSocket connected')
      setConnected(true)
      websocket.send(JSON.stringify({
        type: 'subscribe',
        email: currentEmail
      }))
    }

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'new_email') {
        console.log('New email received:', data)
        fetchEmails(currentEmail)
      }
    }

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnected(false)
    }

    websocket.onclose = () => {
      console.log('WebSocket disconnected')
      setConnected(false)
    }

    setWs(websocket)

    return () => {
      websocket.close()
    }
  }, [currentEmail])

  const generateEmail = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/api/email/generate`)
      setCurrentEmail(response.data.email)
      setEmails([])
      setSelectedEmail(null)
    } catch (error) {
      console.error('Error generating email:', error)
    } finally {
      setLoading(false)
    }
  }

  const createCustomEmail = async () => {
    if (!customUsername || customUsername.length < 3) {
      alert('Username must be at least 3 characters')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post(`${API_URL}/api/email/create`, {
        username: customUsername
      })
      setCurrentEmail(response.data.email)
      setEmails([])
      setSelectedEmail(null)
      setCustomUsername('')
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create email')
    } finally {
      setLoading(false)
    }
  }

  const fetchEmails = useCallback(async (email: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/email/${encodeURIComponent(email)}`)
      setEmails(response.data.emails)
    } catch (error) {
      console.error('Error fetching emails:', error)
    }
  }, [])

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentEmail)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const deleteEmail = async (emailId: string) => {
    try {
      await axios.delete(`${API_URL}/api/email/${encodeURIComponent(currentEmail)}/${emailId}`)
      setEmails(emails.filter(e => e.id !== emailId))
      if (selectedEmail?.id === emailId) {
        setSelectedEmail(null)
      }
    } catch (error) {
      console.error('Error deleting email:', error)
    }
  }

  const refreshEmails = () => {
    if (currentEmail) {
      fetchEmails(currentEmail)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ZapCrest TempMail</h1>
                <p className="text-sm text-gray-500">Disposable Email Service</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                <span className="text-sm text-gray-600">{connected ? 'Live' : 'Offline'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Email Address Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Temporary Email Address
            </label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 flex items-center justify-between">
                <span className="text-lg font-mono text-gray-900">{currentEmail || 'Generating...'}</span>
                <button
                  onClick={copyToClipboard}
                  className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>
              <button
                onClick={generateEmail}
                disabled={loading}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center space-x-2"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Custom Email */}
          <div className="pt-4 border-t border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Or Create Custom Email
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={customUsername}
                onChange={(e) => setCustomUsername(e.target.value.toLowerCase())}
                placeholder="myname"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                pattern="[a-z0-9._-]+"
              />
              <span className="text-gray-500">@{DOMAIN}</span>
              <button
                onClick={createCustomEmail}
                disabled={loading || !customUsername}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                Create
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Only lowercase letters, numbers, dots, dashes, and underscores</p>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4 flex items-start space-x-3">
              <Clock className="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-blue-900">Auto Delete</h3>
                <p className="text-sm text-blue-700">Emails expire after 1 hour</p>
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 flex items-start space-x-3">
              <Shield className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <h3 className="font-semibold text-green-900">Private</h3>
                <p className="text-sm text-green-700">No registration required</p>
              </div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 flex items-start space-x-3">
              <Globe className="w-5 h-5 text-purple-600 mt-1" />
              <div>
                <h3 className="font-semibold text-purple-900">Real-time</h3>
                <p className="text-sm text-purple-700">Instant email delivery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Email List and Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Email List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 h-[600px] flex flex-col">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Inbox className="w-5 h-5 text-gray-600" />
                  <h2 className="font-semibold text-gray-900">Inbox ({emails.length})</h2>
                </div>
                <button
                  onClick={refreshEmails}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {emails.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-8">
                    <Mail className="w-16 h-16 text-gray-300 mb-4" />
                    <p className="text-gray-500 font-medium">No emails yet</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Emails sent to {currentEmail?.split('@')[0] || 'your address'} will appear here
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {emails.map((email) => (
                      <div
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedEmail?.id === email.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <span className="font-medium text-gray-900 text-sm truncate flex-1">
                            {email.from}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteEmail(email.id)
                            }}
                            className="ml-2 p-1 hover:bg-red-100 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                        <p className="text-sm font-medium text-gray-700 truncate mb-1">
                          {email.subject || '(No Subject)'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {moment(email.receivedAt).fromNow()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Email Viewer */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 h-[600px] flex flex-col">
              {selectedEmail ? (
                <>
                  <div className="p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedEmail.subject || '(No Subject)'}
                    </h2>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div>
                        <p><span className="font-medium">From:</span> {selectedEmail.from}</p>
                        <p><span className="font-medium">To:</span> {selectedEmail.to}</p>
                        <p><span className="font-medium">Date:</span> {moment(selectedEmail.receivedAt).format('MMMM DD, YYYY HH:mm')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    {selectedEmail.html ? (
                      <div
                        className="email-content prose max-w-none"
                        dangerouslySetInnerHTML={{ __html: selectedEmail.html }}
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap text-gray-700 font-sans">
                        {selectedEmail.text}
                      </pre>
                    )}
                    {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h3 className="font-semibold text-gray-900 mb-3">Attachments ({selectedEmail.attachments.length})</h3>
                        <div className="space-y-2">
                          {selectedEmail.attachments.map((att, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <Download className="w-4 h-4 text-gray-600" />
                                <span className="text-sm font-medium text-gray-700">{att.filename}</span>
                                <span className="text-xs text-gray-500">({(att.size / 1024).toFixed(1)} KB)</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
                  <p className="text-gray-500 font-medium">Select an email to view</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Click on an email from the inbox to read it
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>© 2024 ZapCrest TempMail. Free temporary disposable email service.</p>
          <p className="mt-2">Powered by <span className="font-semibold text-blue-600">{DOMAIN}</span></p>
        </footer>
      </div>
    </div>
  )
}
