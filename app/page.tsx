'use client'

import { useState, useEffect } from 'react'
import React from 'react'
import { createPortal } from 'react-dom'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'

// Initial Mock Data
const initialMockClients = [
  {
    id: 'client-1',
    name: 'Acme Corp',
    spreadsheetUrl: 'https://sheets.google.com/abc123',
    isActive: true
  },
  {
    id: 'client-2', 
    name: 'TechStart Inc',
    spreadsheetUrl: 'https://sheets.google.com/def456',
    isActive: true
  },
  {
    id: 'client-3',
    name: 'Creative Agency',
    spreadsheetUrl: '',
    isActive: true
  }
]

const createMockPosts = () => {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]
  const dayAfter = new Date(today)
  dayAfter.setDate(today.getDate() + 2)
  const dayAfterStr = dayAfter.toISOString().split('T')[0]
  
  return [
    {
      id: 'post-1',
      clientId: 'client-1',
      title: 'Product Launch Post',
      status: 'assigned' as const,
      priority: 'red' as const,
      notes: 'Include launch video link',
      date: todayStr
    },
    {
      id: 'post-2',
      clientId: 'client-1', 
      title: 'Follow-up Campaign',
      status: 'scheduled' as const,
      priority: 'none' as const,
      notes: '',
      date: todayStr
    },
    {
      id: 'post-3',
      clientId: 'client-2',
      title: 'Tech Blog Share',
      status: 'done' as const,
      priority: 'blue' as const,
      notes: 'Great engagement!',
      date: todayStr
    },
    {
      id: 'post-4',
      clientId: 'client-3',
      title: 'Design Showcase',
      status: 'incomplete' as const, 
      priority: 'yellow' as const,
      notes: '',
      date: tomorrowStr
    },
    {
      id: 'post-5',
      clientId: 'client-2',
      title: 'Weekly Update',
      status: 'assigned' as const,
      priority: 'none' as const,
      notes: 'Include metrics',
      date: dayAfterStr
    },
    {
      id: 'post-6',
      clientId: 'client-3',
      title: 'Content Review',
      status: 'incomplete' as const,
      priority: 'orange' as const,
      notes: 'Final approval needed',
      date: tomorrowStr
    }
  ]
}

// Helper Functions
const getCurrentWeekDates = (baseDate?: Date, weekStart: 'Sunday' | 'Monday' = 'Sunday') => {
  const referenceDate = baseDate || new Date()
  const startDay = weekStart === 'Sunday' ? 0 : 1
  
  // Calculate the start of week based on preference
  const currentDay = referenceDate.getDay()
  let daysToSubtract = currentDay - startDay
  if (daysToSubtract < 0) {
    daysToSubtract += 7
  }
  
  const weekStartDate = new Date(referenceDate)
  weekStartDate.setDate(referenceDate.getDate() - daysToSubtract)
  
  const weekDates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStartDate)
    date.setDate(weekStartDate.getDate() + i)
    weekDates.push(date.toISOString().split('T')[0])
  }
  return weekDates
}

const getCurrentMonthDates = (baseDate?: Date) => {
  const referenceDate = baseDate || new Date()
  const year = referenceDate.getFullYear()
  const month = referenceDate.getMonth()
  
  // First day of the month
  const firstDay = new Date(year, month, 1)
  // Last day of the month
  const lastDay = new Date(year, month + 1, 0)
  
  // Start from Sunday of the first week
  const startDate = new Date(firstDay)
  startDate.setDate(firstDay.getDate() - firstDay.getDay())
  
  // End on Saturday of the last week
  const endDate = new Date(lastDay)
  endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()))
  
  const monthDates = []
  const current = new Date(startDate)
  
  while (current <= endDate) {
    monthDates.push(current.toISOString().split('T')[0])
    current.setDate(current.getDate() + 1)
  }
  
  return {
    dates: monthDates,
    monthName: firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return {
    day: days[date.getDay()],
    date: date.getDate()
  }
}


const getUpcomingPosts = (posts: any[], dayOffset: number, clients: any[] = []) => {
  const today = new Date()
  const targetDate = new Date(today)
  targetDate.setDate(today.getDate() + dayOffset)
  const dateStr = targetDate.toISOString().split('T')[0]
  
  return posts
    .filter(post => post.date === dateStr)
    .map(post => ({
      ...post,
      clientName: clients?.find(c => c.id === post.clientId)?.name || 'Unknown'
    }))
}

const getPriorityColor = (priority: string) => {
  const colors = {
    red: 'bg-priority-red',
    orange: 'bg-priority-orange', 
    yellow: 'bg-priority-yellow',
    blue: 'bg-priority-blue',
    none: 'bg-transparent'
  }
  return colors[priority as keyof typeof colors] || colors.none
}

const getStatusColor = (status: string) => {
  const colors = {
    done: 'text-status-done',
    assigned: 'text-status-assigned',
    incomplete: 'text-status-incomplete', 
    scheduled: 'text-status-scheduled'
  }
  return colors[status as keyof typeof colors] || 'text-gray-600'
}

const getLastPostDate = (clientId: string, posts: any[]) => {
  const clientPosts = posts.filter(post => post.clientId === clientId)
  if (clientPosts.length === 0) return null
  
  const sortedPosts = clientPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const lastPostDate = new Date(sortedPosts[0].date)
  
  const day = String(lastPostDate.getDate()).padStart(2, '0')
  const month = String(lastPostDate.getMonth() + 1).padStart(2, '0')
  const year = String(lastPostDate.getFullYear()).slice(-2)
  
  return `${day}/${month}/${year}`
}

// Modal Components
const AddClientModal = ({ isOpen, onClose, onAddClient }: { isOpen: boolean, onClose: () => void, onAddClient: (client: any) => void }) => {
  const [clientName, setClientName] = useState('')
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientName.trim()) return

    const newClient = {
      id: `client-${Date.now()}`,
      name: clientName.trim(),
      spreadsheetUrl: spreadsheetUrl.trim(),
      isActive: true
    }

    onAddClient(newClient)
    setClientName('')
    setSpreadsheetUrl('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="Enter client name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Spreadsheet URL (Optional)</label>
              <input
                type="url"
                value={spreadsheetUrl}
                onChange={(e) => setSpreadsheetUrl(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="https://sheets.google.com/..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add Client
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const EditClientModal = ({ isOpen, onClose, onUpdateClient, onDeleteClient, client }: { isOpen: boolean, onClose: () => void, onUpdateClient: (client: any) => void, onDeleteClient: (clientId: string) => void, client: any }) => {
  const [clientName, setClientName] = useState('')
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('')

  useEffect(() => {
    if (client) {
      setClientName(client.name || '')
      setSpreadsheetUrl(client.spreadsheetUrl || '')
    }
  }, [client])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientName.trim()) return

    const updatedClient = {
      ...client,
      name: clientName.trim(),
      spreadsheetUrl: spreadsheetUrl.trim()
    }

    onUpdateClient(updatedClient)
    onClose()
  }

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${client?.name}"? This action cannot be undone and will also delete all posts associated with this client.`)) {
      onDeleteClient(client.id)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen && !!client} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="Enter client name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Spreadsheet URL (Optional)</label>
              <input
                type="url"
                value={spreadsheetUrl}
                onChange={(e) => setSpreadsheetUrl(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="https://sheets.google.com/..."
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="destructive" onClick={handleDelete} className="w-full sm:w-auto">
              Delete Client
            </Button>
            <div className="flex space-x-2 w-full sm:w-auto">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 sm:flex-initial">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 sm:flex-initial">
                Update Client
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const AddPostModal = ({ isOpen, onClose, onAddPost, selectedDate, selectedClientId }: { isOpen: boolean, onClose: () => void, onAddPost: (post: any) => void, selectedDate: string, selectedClientId: string }) => {
  const [postTitle, setPostTitle] = useState('')
  const [status, setStatus] = useState('scheduled')
  const [priority, setPriority] = useState('none')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!postTitle.trim()) return

    const newPost = {
      id: `post-${Date.now()}`,
      clientId: selectedClientId,
      title: postTitle.trim(),
      status,
      priority,
      notes: notes.trim(),
      date: selectedDate
    }

    onAddPost(newPost)
    setPostTitle('')
    setStatus('scheduled')
    setPriority('none')
    setNotes('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Post Title *</label>
              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="Enter post title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="incomplete">Incomplete</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="red">🔴 Red</SelectItem>
                  <SelectItem value="orange">🟠 Orange</SelectItem>
                  <SelectItem value="yellow">🟡 Yellow</SelectItem>
                  <SelectItem value="blue">🔵 Blue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                rows={3}
                placeholder="Add any notes..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add Post
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const EditPostModal = ({ isOpen, onClose, onUpdatePost, onDeletePost, post }: { isOpen: boolean, onClose: () => void, onUpdatePost: (post: any) => void, onDeletePost: (postId: string) => void, post: any }) => {
  const [postTitle, setPostTitle] = useState('')
  const [status, setStatus] = useState('scheduled')
  const [priority, setPriority] = useState('none')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (post) {
      setPostTitle(post.title || '')
      setStatus(post.status || 'scheduled')
      setPriority(post.priority || 'none')
      setNotes(post.notes || '')
    }
  }, [post])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!postTitle.trim()) return

    const updatedPost = {
      ...post,
      title: postTitle.trim(),
      status,
      priority,
      notes: notes.trim()
    }

    onUpdatePost(updatedPost)
    onClose()
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      onDeletePost(post.id)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen && !!post} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Post Title *</label>
              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                placeholder="Enter post title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="incomplete">Incomplete</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="red">🔴 Red</SelectItem>
                  <SelectItem value="orange">🟠 Orange</SelectItem>
                  <SelectItem value="yellow">🟡 Yellow</SelectItem>
                  <SelectItem value="blue">🔵 Blue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-primary-900/20 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                rows={3}
                placeholder="Add any notes..."
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="destructive" onClick={handleDelete} className="w-full sm:w-auto">
              Delete Post
            </Button>
            <div className="flex space-x-2 w-full sm:w-auto">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 sm:flex-initial">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 sm:flex-initial">
                Update Post
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Components  
const NotesTooltip = ({ post, onNotesChange }: { post: any, onNotesChange: (postId: string, notes: string) => void }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [noteText, setNoteText] = useState(post.notes || '')
  const [showTooltip, setShowTooltip] = useState(false)

  const handleSave = () => {
    onNotesChange(post.id, noteText)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setNoteText(post.notes || '')
    setIsEditing(false)
  }

  if (!post.notes && !isEditing) {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation()
          setIsEditing(true)
        }}
        className="responsive-button text-gray-400"
      >
        + Note
      </button>
    )
  }

  return (
    <div className="relative">
      {!isEditing ? (
        <div
          className="relative"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsEditing(true)
            }}
            className="text-xs text-gray-600 hover:text-primary-900 flex items-center space-x-1"
          >
            <span>📝</span>
          </button>
          
          {showTooltip && (
            <div className="absolute bottom-full left-0 mb-1 z-10 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-pre-wrap max-w-48 shadow-lg">
              {post.notes}
              <div className="absolute top-full left-2 w-0 h-0 border-l-2 border-l-transparent border-r-2 border-r-transparent border-t-2 border-t-gray-900"></div>
            </div>
          )}
        </div>
      ) : (
        <div className="absolute top-0 left-0 z-20 bg-white border border-primary-900/20 rounded p-2 shadow-lg min-w-48">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full text-xs border border-gray-300 rounded p-1 resize-none"
            rows={3}
            placeholder="Add a note..."
            onClick={(e) => e.stopPropagation()}
          />
          <div className="flex justify-end space-x-1 mt-1">
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleCancel()
              }}
              className="text-xs px-2 py-1 text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleSave()
              }}
              className="text-xs px-2 py-1 bg-primary-900 text-white rounded hover:bg-primary-900/90"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const ColorDropdown = ({ post, onPriorityChange, onNotesChange }: { post: any, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [noteText, setNoteText] = useState(post.notes || '')
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  const handleNoteSave = () => {
    onNotesChange(post.id, noteText)
    setIsEditingNotes(false)
    setIsOpen(false)
  }

  const handleNoteCancel = () => {
    setNoteText(post.notes || '')
    setIsEditingNotes(false)
  }

  const handleColorChange = (color: string) => {
    onPriorityChange(post.id, color)
    if (!isEditingNotes) {
      setIsOpen(false)
    }
  }

  const handleToggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left
      })
    }
    setIsOpen(!isOpen)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (isOpen && !target.closest('.color-dropdown-panel') && !target.closest('button[data-dropdown-trigger]')) {
        setIsOpen(false)
        setIsEditingNotes(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  return (
    <div className="relative mb-1">
      <button
        ref={buttonRef}
        data-dropdown-trigger
        onClick={handleToggleDropdown}
        className={`${post.priority !== 'none' ? 'responsive-select w-full text-left' : 'text-xs text-gray-400 hover:text-primary-900'}`}
      >
        {post.priority === 'none' && '+ Colour / Note'}
        {post.priority === 'red' && '🔴 Red'}
        {post.priority === 'orange' && '🟠 Orange'}
        {post.priority === 'yellow' && '🟡 Yellow'}
        {post.priority === 'blue' && '🔵 Blue'}
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed bg-white border border-primary-900/20 rounded-md shadow-lg min-w-48 p-2 color-dropdown-panel"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            zIndex: 99999
          }}
        >
          {/* Color Section */}
          <div className="mb-3">
            <label className="text-xs text-gray-600 mb-1 block">Priority Color</label>
            <div className="space-y-1">
              {['none', 'red', 'orange', 'yellow', 'blue'].map(color => (
                <button
                  key={color}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleColorChange(color)
                  }}
                  className={`w-full text-left text-xs px-2 py-1 rounded hover:bg-gray-100 ${
                    post.priority === color ? 'bg-primary-100' : ''
                  }`}
                >
                  {color === 'none' && 'None'}
                  {color === 'red' && '🔴 Red'}
                  {color === 'orange' && '🟠 Orange'}
                  {color === 'yellow' && '🟡 Yellow'}
                  {color === 'blue' && '🔵 Blue'}
                </button>
              ))}
            </div>
          </div>

          {/* Notes Section */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Notes</label>
            {!isEditingNotes ? (
              <div>
                {post.notes ? (
                  <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded mb-2 max-h-20 overflow-y-auto">
                    {post.notes}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 italic mb-2">No notes</div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsEditingNotes(true)
                  }}
                  className="text-xs text-primary-900 hover:underline"
                >
                  {post.notes ? 'Edit Note' : 'Add Note'}
                </button>
              </div>
            ) : (
              <div>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded p-1 resize-none mb-2"
                  rows={3}
                  placeholder="Add a note..."
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex justify-end space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleNoteCancel()
                    }}
                    className="text-xs px-2 py-1 text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleNoteSave()
                    }}
                    className="text-xs px-2 py-1 bg-primary-900 text-white rounded hover:bg-primary-900/90"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Close button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsOpen(false)
              setIsEditingNotes(false)
            }}
            className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-lg leading-none"
          >
            ×
          </button>
        </div>,
        document.body
      )}
    </div>
  )
}

const StatusDropdown = ({ post, onStatusChange }: { post: any, onStatusChange: (postId: string, status: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  const handleToggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom + 4,
        left: rect.left
      })
    }
    setIsOpen(!isOpen)
  }

  const handleStatusChange = (status: string) => {
    onStatusChange(post.id, status)
    setIsOpen(false)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (isOpen && !target.closest('.status-dropdown-panel') && !target.closest('button[data-status-trigger]')) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  return (
    <div className="relative mb-1">
      <button
        ref={buttonRef}
        data-status-trigger
        onClick={handleToggleDropdown}
        className={`responsive-select w-full text-left capitalize ${getStatusColor(post.status)}`}
      >
        {getStatusText(post.status)}
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed bg-white border border-primary-900/20 rounded-md shadow-lg min-w-48 p-2 status-dropdown-panel"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            zIndex: 99999
          }}
        >
          {/* Status Section */}
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Status</label>
            <div className="space-y-1">
              {['scheduled', 'done', 'assigned', 'incomplete'].map(status => (
                <button
                  key={status}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleStatusChange(status)
                  }}
                  className={`w-full text-left text-xs px-2 py-1 rounded hover:bg-gray-100 capitalize ${getStatusColor(status)} ${
                    post.status === status ? 'bg-primary-100' : ''
                  }`}
                >
                  {getStatusText(status)}
                </button>
              ))}
            </div>
          </div>
          
          {/* Close button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsOpen(false)
            }}
            className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-lg leading-none"
          >
            ×
          </button>
        </div>,
        document.body
      )}
    </div>
  )
}

const PostCard = ({ post, onStatusChange, onPriorityChange, onNotesChange, onEditPost, onDragStart }: { post: any, onStatusChange: (postId: string, status: string) => void, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void, onEditPost: (post: any) => void, onDragStart?: (post: any) => void }) => {
  
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(post))
    e.dataTransfer.effectAllowed = 'move'
    if (onDragStart) {
      onDragStart(post)
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    // Prevent click when dragging
    if ((e.target as HTMLElement).closest('[data-dropdown-trigger], [data-status-trigger], .color-dropdown-panel, .status-dropdown-panel')) {
      return
    }
    onEditPost(post)
  }

  return (
    <div 
      className="post-card cursor-move hover:shadow-md transition-shadow select-none"
      draggable
      onDragStart={handleDragStart}
      onClick={handleClick}
    >
      <div className={`priority-bar ${getPriorityColor(post.priority)}`} />
      <div className="pl-2 w-full">
        <div className="text-sm font-medium text-gray-900 truncate mb-1">
          {post.title}
        </div>
        
        {/* Status Dropdown */}
        <StatusDropdown 
          post={post} 
          onStatusChange={onStatusChange} 
        />

        {/* Color/Notes Dropdown */}
        <ColorDropdown 
          post={post} 
          onPriorityChange={onPriorityChange} 
          onNotesChange={onNotesChange} 
        />

        {/* Show actual note content in grey if notes exist */}
        {post.notes && (
          <div className="mt-1">
            <div className="text-xs text-gray-400 truncate">{post.notes}</div>
          </div>
        )}
      </div>
    </div>
  )
}

const ClientRowTimeline = ({ client, weekDates, posts, onStatusChange, onPriorityChange, onNotesChange, onEditPost, onAddPost, onMovePost, onEditClient, draggedPost }: { client: any, weekDates: string[], posts: any[], onStatusChange: (postId: string, status: string) => void, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void, onEditPost: (post: any) => void, onAddPost: (date: string, clientId: string) => void, onMovePost: (postId: string, newDate: string, newClientId: string) => void, onEditClient: (client: any) => void, draggedPost: any }) => {
  const getPostsForDay = (clientId: string, date: string) => {
    return posts.filter(post => post.clientId === clientId && post.date === date)
  }
  
  const lastPostDate = getLastPostDate(client.id, posts)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, date: string) => {
    e.preventDefault()
    try {
      const postData = JSON.parse(e.dataTransfer.getData('text/plain'))
      if (postData && postData.id) {
        onMovePost(postData.id, date, client.id)
      }
    } catch (error) {
      console.error('Error parsing dropped post data:', error)
    }
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
  }
  
  return (
    <div className="client-row">
      <div className="px-3 py-2">
        <div className="flex items-center space-x-2 mb-1">
          <button 
            onClick={() => onEditClient(client)}
            className="font-medium text-primary-900 hover:text-primary-700 hover:underline cursor-pointer"
            title="Click to edit client"
          >
            {client.name}
          </button>
          {client.spreadsheetUrl && (
            <a 
              href={client.spreadsheetUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary-900 hover:text-primary-900/70"
              onClick={(e) => e.stopPropagation()}
              title="Open spreadsheet"
            >
              🔗
            </a>
          )}
        </div>
        <div className="text-xs text-gray-500">
          Last post: {lastPostDate || 'None'}
        </div>
      </div>
      {weekDates.map(date => {
        const dayPosts = getPostsForDay(client.id, date)
        const isDragTarget = draggedPost && (draggedPost.date !== date || draggedPost.clientId !== client.id)
        
        return (
          <div 
            key={date} 
            className={`day-slot transition-colors ${isDragTarget ? 'bg-primary-100 border-primary-500' : ''}`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, date)}
            onDragEnter={handleDragEnter}
          >
            {dayPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onStatusChange={onStatusChange} 
                onPriorityChange={onPriorityChange} 
                onNotesChange={onNotesChange} 
                onEditPost={onEditPost}
              />
            ))}
            <Button 
              variant="ghost"
              size="sm"
              className="w-full text-xs mt-1 h-6 text-gray-400 hover:text-primary-900"
              onClick={() => onAddPost(date, client.id)}
            >
              + Add Post
            </Button>
          </div>
        )
      })}
    </div>
  )
}

const ClientRowMonth = ({ client, monthDates, posts, onNotesChange, onEditClient }: { client: any, monthDates: string[], posts: any[], onNotesChange: (postId: string, notes: string) => void, onEditClient: (client: any) => void }) => {
  const getPostsForDay = (clientId: string, date: string) => {
    return posts.filter(post => post.clientId === clientId && post.date === date)
  }
  
  const lastPostDate = getLastPostDate(client.id, posts)
  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYear = today.getFullYear()
  
  return (
    <div className="mb-4">
      <div className="px-3 py-2 bg-primary-100 border-b border-primary-900/20">
        <div className="flex items-center space-x-2 mb-1">
          <button 
            onClick={() => onEditClient(client)}
            className="font-medium text-primary-900 hover:text-primary-700 hover:underline cursor-pointer"
            title="Click to edit client"
          >
            {client.name}
          </button>
          {client.spreadsheetUrl && (
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href={client.spreadsheetUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary-900 hover:text-primary-900/70 inline-block"
                >
                  🔗
                </a>
              </TooltipTrigger>
              <TooltipContent>
                <p>Open spreadsheet</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className="text-xs text-gray-500">
          Last post: {lastPostDate || 'None'}
        </div>
      </div>
      
      <div className="grid grid-cols-7 border-l border-primary-900/20">
        {monthDates.map(date => {
          const dateObj = new Date(date)
          const isCurrentMonth = dateObj.getMonth() === currentMonth && dateObj.getFullYear() === currentYear
          const posts = getPostsForDay(client.id, date)
          
          return (
            <div 
              key={date} 
              className={`min-h-[80px] border-r border-b border-primary-900/20 p-1 ${
                isCurrentMonth ? 'bg-white' : 'bg-gray-50'
              }`}
            >
              <div className={`text-xs mb-1 ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}`}>
                {dateObj.getDate()}
              </div>
              <div className="space-y-1">
                {posts.map(post => (
                  <div key={post.id} className="text-xs text-gray-700 bg-primary-50 px-1 rounded flex items-center justify-between">
                    <span className="truncate flex-1">{post.title}</span>
                    {post.notes && (
                      <div
                        className="relative ml-1"
                        onMouseEnter={(e) => {
                          const tooltip = e.currentTarget.querySelector('.tooltip') as HTMLElement
                          if (tooltip) tooltip.style.display = 'block'
                        }}
                        onMouseLeave={(e) => {
                          const tooltip = e.currentTarget.querySelector('.tooltip') as HTMLElement
                          if (tooltip) tooltip.style.display = 'none'
                        }}
                      >
                        <span className="text-gray-500">📝</span>
                        <div className="tooltip absolute bottom-full right-0 mb-1 z-10 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-pre-wrap max-w-48 shadow-lg hidden">
                          {post.notes}
                          <div className="absolute top-full right-2 w-0 h-0 border-l-2 border-l-transparent border-r-2 border-r-transparent border-t-2 border-t-gray-900"></div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const UpcomingPostCard = ({ post }: { post: any }) => (
  <div className="bg-white border border-primary-900/20 rounded-md p-3 mb-2 hover:shadow-md transition-shadow">
    <div className="flex items-start space-x-3">
      <div className={`w-1 h-full rounded-full ${getPriorityColor(post.priority)}`} />
      <div className="flex-1 space-y-2">
        <div className="text-sm font-medium text-gray-900">
          {post.clientName} - {post.title}
        </div>
        <Badge 
          variant={post.status as 'done' | 'assigned' | 'incomplete' | 'scheduled'}
          className="text-xs"
        >
          {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
        </Badge>
        {post.notes && (
          <div className="flex items-center text-xs text-gray-500">
            <span className="mr-1">📝</span>
            <span className="truncate">{post.notes}</span>
          </div>
        )}
      </div>
    </div>
  </div>
)

export default function HomePage() {
  const [viewMode, setViewMode] = useState<'all' | 'one'>('all')
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [calendarView, setCalendarView] = useState<'timeline' | 'month'>('timeline')
  const [clients, setClients] = useState(initialMockClients)
  const [posts, setPosts] = useState(() => createMockPosts())
  const [currentDate, setCurrentDate] = useState(new Date())
  
  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  // Notes state
  const [notes, setNotes] = useState('')
  
  // Import/Export states
  const [importAlert, setImportAlert] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' })
  const [showImportConfirm, setShowImportConfirm] = useState(false)
  const [importData, setImportData] = useState<any>(null)
  
  // Backup states
  const [showRestoreBackup, setShowRestoreBackup] = useState(false)
  const [availableBackups, setAvailableBackups] = useState<string[]>([])
  const [autosaveStatus, setAutosaveStatus] = useState('')
  
  // Settings states
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [settings, setSettings] = useState({
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    weekStart: 'Sunday' as 'Sunday' | 'Monday',
    defaultView: 'timeline' as 'timeline' | 'month'
  })
  
  // Mobile states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  
  // Dropdown states
  const [showDataDropdown, setShowDataDropdown] = useState(false)
  
  // Modal states
  const [showAddClientModal, setShowAddClientModal] = useState(false)
  const [showEditClientModal, setShowEditClientModal] = useState(false)
  const [selectedClientForEdit, setSelectedClientForEdit] = useState(null)
  const [showAddPostModal, setShowAddPostModal] = useState(false)
  const [showEditPostModal, setShowEditPostModal] = useState(false)
  const [selectedPostForEdit, setSelectedPostForEdit] = useState(null)
  const [selectedDateForPost, setSelectedDateForPost] = useState('')
  const [selectedClientForPost, setSelectedClientForPost] = useState('')
  const [draggedPost, setDraggedPost] = useState(null)
  
  // Check localStorage for login status and notes on mount
  useEffect(() => {
    const loginStatus = localStorage.getItem('isLoggedIn')
    if (loginStatus === 'true') {
      setIsLoggedIn(true)
    }
    
    const savedNotes = localStorage.getItem('artemisNotes')
    if (savedNotes) {
      setNotes(savedNotes)
    }
  }, [])
  
  // Auto-dismiss alerts after 5 seconds
  useEffect(() => {
    if (importAlert.show) {
      const timer = setTimeout(() => {
        setImportAlert({ show: false, message: '', type: 'success' })
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [importAlert.show])
  
  // Create daily backup on first load and load settings
  useEffect(() => {
    loadSettings()
    createDailyBackup()
    getAvailableBackups()
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (showDataDropdown && !target.closest('.data-dropdown')) {
        setShowDataDropdown(false)
      }
    }

    if (showDataDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDataDropdown])
  
  // Trigger autosave when clients or posts change
  useEffect(() => {
    if (clients.length > 0 || posts.length > 0) {
      debouncedAutosave()
    }
  }, [clients, posts])
  
  // Load data from localStorage on mount
  useEffect(() => {
    const savedClients = localStorage.getItem('artemisClients')
    const savedPosts = localStorage.getItem('artemisPosts')
    
    if (savedClients) {
      try {
        setClients(JSON.parse(savedClients))
      } catch (error) {
        console.error('Failed to load saved clients:', error)
      }
    }
    
    if (savedPosts) {
      try {
        setPosts(JSON.parse(savedPosts))
      } catch (error) {
        console.error('Failed to load saved posts:', error)
      }
    }
  }, [])
  
  // Authentication functions
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    
    const HARDCODED_EMAIL = 'ruoxuan5910@gmail.com'
    const HARDCODED_PASSWORD = 'Artemisgoddess123#'
    
    if (email === HARDCODED_EMAIL && password === HARDCODED_PASSWORD) {
      setIsLoggedIn(true)
      localStorage.setItem('isLoggedIn', 'true')
      setEmail('')
      setPassword('')
    } else {
      setLoginError('Invalid email or password. Please try again.')
    }
  }
  
  const handleLogout = () => {
    setIsLoggedIn(false)
    localStorage.removeItem('isLoggedIn')
    setEmail('')
    setPassword('')
    setLoginError('')
  }
  
  // Scratchpad Notes functions
  const handleScratchpadChange = (value: string) => {
    setNotes(value)
    localStorage.setItem('artemisNotes', value)
  }
  
  // Import/Export functions
  const handleExport = () => {
    const exportData = {
      clients,
      posts,
      notes,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }
    
    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    
    const today = new Date().toISOString().split('T')[0]
    const fileName = `artemis-backup-${today}.json`
    
    const link = document.createElement('a')
    link.href = URL.createObjectURL(dataBlob)
    link.download = fileName
    link.click()
    
    URL.revokeObjectURL(link.href)
  }
  
  const validateImportData = (data: any) => {
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'Invalid JSON format' }
    }
    
    if (!Array.isArray(data.clients)) {
      return { valid: false, error: 'Missing or invalid clients data' }
    }
    
    if (!Array.isArray(data.posts)) {
      return { valid: false, error: 'Missing or invalid posts data' }
    }
    
    // Validate client structure
    for (const client of data.clients) {
      if (!client.id || !client.name || typeof client.isActive !== 'boolean') {
        return { valid: false, error: 'Invalid client data structure' }
      }
    }
    
    // Validate post structure
    for (const post of data.posts) {
      if (!post.id || !post.clientId || !post.title || !post.status || !post.date) {
        return { valid: false, error: 'Invalid post data structure' }
      }
    }
    
    return { valid: true }
  }
  
  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(e.target?.result as string)
        const validation = validateImportData(jsonData)
        
        if (!validation.valid) {
          setImportAlert({
            show: true,
            message: `Import failed: ${validation.error}`,
            type: 'error'
          })
          return
        }
        
        setImportData(jsonData)
        setShowImportConfirm(true)
      } catch (error) {
        setImportAlert({
          show: true,
          message: 'Import failed: Invalid JSON file',
          type: 'error'
        })
      }
    }
    
    reader.readAsText(file)
    event.target.value = '' // Reset input
  }
  
  const confirmImport = () => {
    if (!importData) return
    
    try {
      // Update state
      setClients(importData.clients)
      setPosts(importData.posts)
      if (importData.notes) {
        setNotes(importData.notes)
        localStorage.setItem('artemisNotes', importData.notes)
      }
      
      // Update localStorage for future persistence
      localStorage.setItem('artemisClients', JSON.stringify(importData.clients))
      localStorage.setItem('artemisPosts', JSON.stringify(importData.posts))
      
      setImportAlert({
        show: true,
        message: 'Data imported successfully!',
        type: 'success'
      })
    } catch (error) {
      setImportAlert({
        show: true,
        message: 'Import failed: Unable to save data',
        type: 'error'
      })
    }
    
    setShowImportConfirm(false)
    setImportData(null)
  }
  
  const cancelImport = () => {
    setShowImportConfirm(false)
    setImportData(null)
  }
  
  // Autosave and Backup functions
  const debounce = (func: Function, wait: number) => {
    let timeout: NodeJS.Timeout
    return function executedFunction(...args: any[]) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
  
  const performAutosave = () => {
    try {
      localStorage.setItem('artemisClients', JSON.stringify(clients))
      localStorage.setItem('artemisPosts', JSON.stringify(posts))
      setAutosaveStatus('Saved')
      setTimeout(() => setAutosaveStatus(''), 2000)
    } catch (error) {
      console.error('Autosave failed:', error)
      setAutosaveStatus('Save failed')
      setTimeout(() => setAutosaveStatus(''), 2000)
    }
  }
  
  const debouncedAutosave = debounce(performAutosave, 1000)
  
  const createDailyBackup = () => {
    const today = new Date().toISOString().split('T')[0]
    const backupKey = `backup:${today}`
    
    // Check if backup for today already exists
    const existingBackup = localStorage.getItem(backupKey)
    if (existingBackup) return
    
    // Create backup data
    const backupData = {
      clients,
      posts,
      notes,
      createdAt: new Date().toISOString(),
      version: '1.0'
    }
    
    try {
      localStorage.setItem(backupKey, JSON.stringify(backupData))
      
      // Clean up old backups (keep only last 5)
      cleanupOldBackups()
    } catch (error) {
      console.error('Daily backup failed:', error)
    }
  }
  
  const cleanupOldBackups = () => {
    const backupKeys: string[] = []
    
    // Find all backup keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('backup:')) {
        backupKeys.push(key)
      }
    }
    
    // Sort by date (newest first)
    backupKeys.sort((a, b) => b.localeCompare(a))
    
    // Remove backups beyond the 5 most recent
    backupKeys.slice(5).forEach(key => {
      localStorage.removeItem(key)
    })
    
    // Update available backups state
    setAvailableBackups(backupKeys.slice(0, 5))
  }
  
  const getAvailableBackups = () => {
    const backupKeys: string[] = []
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('backup:')) {
        backupKeys.push(key)
      }
    }
    
    // Sort by date (newest first) and take only last 5
    const sortedBackups = backupKeys.sort((a, b) => b.localeCompare(a)).slice(0, 5)
    setAvailableBackups(sortedBackups)
  }
  
  const restoreFromBackup = (backupKey: string) => {
    try {
      const backupData = localStorage.getItem(backupKey)
      if (!backupData) {
        setImportAlert({
          show: true,
          message: 'Backup not found',
          type: 'error'
        })
        return
      }
      
      const data = JSON.parse(backupData)
      
      // Restore data
      setClients(data.clients || [])
      setPosts(data.posts || [])
      setNotes(data.notes || '')
      
      // Update localStorage
      localStorage.setItem('artemisClients', JSON.stringify(data.clients || []))
      localStorage.setItem('artemisPosts', JSON.stringify(data.posts || []))
      localStorage.setItem('artemisNotes', data.notes || '')
      
      setImportAlert({
        show: true,
        message: `Backup from ${backupKey.split(':')[1]} restored successfully!`,
        type: 'success'
      })
      
      setShowRestoreBackup(false)
    } catch (error) {
      setImportAlert({
        show: true,
        message: 'Failed to restore backup',
        type: 'error'
      })
    }
  }
  
  // Settings functions
  const loadSettings = () => {
    try {
      const savedSettings = localStorage.getItem('artemisSettings')
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings)
        setSettings({
          timezone: parsedSettings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          weekStart: parsedSettings.weekStart || 'Sunday',
          defaultView: parsedSettings.defaultView || 'timeline'
        })
        
        // Apply default view setting
        setCalendarView(parsedSettings.defaultView || 'timeline')
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }
  
  const saveSettings = (newSettings: typeof settings) => {
    try {
      localStorage.setItem('artemisSettings', JSON.stringify(newSettings))
      setSettings(newSettings)
      
      // Apply settings immediately
      setCalendarView(newSettings.defaultView)
      
      setImportAlert({
        show: true,
        message: 'Settings saved successfully!',
        type: 'success'
      })
    } catch (error) {
      setImportAlert({
        show: true,
        message: 'Failed to save settings',
        type: 'error'
      })
    }
  }
  
  const getTimezoneList = () => {
    const timezones = [
      'America/New_York',
      'America/Chicago', 
      'America/Denver',
      'America/Los_Angeles',
      'America/Phoenix',
      'America/Anchorage',
      'Pacific/Honolulu',
      'Europe/London',
      'Europe/Paris',
      'Europe/Berlin',
      'Europe/Rome',
      'Europe/Madrid',
      'Asia/Tokyo',
      'Asia/Shanghai',
      'Asia/Kolkata',
      'Asia/Dubai',
      'Australia/Sydney',
      'Australia/Melbourne',
      'UTC'
    ]
    
    // Add current browser timezone if not in list
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!timezones.includes(browserTz)) {
      timezones.unshift(browserTz)
    }
    
    return timezones.sort()
  }
  
  // Navigation functions
  const navigateToPrevious = () => {
    const newDate = new Date(currentDate)
    if (calendarView === 'timeline') {
      newDate.setDate(currentDate.getDate() - 7)
    } else {
      newDate.setMonth(currentDate.getMonth() - 1)
    }
    setCurrentDate(newDate)
  }
  
  const navigateToNext = () => {
    const newDate = new Date(currentDate)
    if (calendarView === 'timeline') {
      newDate.setDate(currentDate.getDate() + 7)
    } else {
      newDate.setMonth(currentDate.getMonth() + 1)
    }
    setCurrentDate(newDate)
  }
  
  const navigateToToday = () => {
    setCurrentDate(new Date())
  }
  
  const handleDatePickerChange = (dateString: string) => {
    setCurrentDate(new Date(dateString))
  }
  
  const weekDates = getCurrentWeekDates(currentDate, settings.weekStart)
  const monthData = getCurrentMonthDates(currentDate)
  
  const filteredClients = viewMode === 'all' ? clients : clients.filter(c => c.id === selectedClientId)
  
  // CRUD Operations
  const handleAddClient = (newClient: any) => {
    setClients(prev => [...prev, newClient])
  }

  const handleUpdateClient = (updatedClient: any) => {
    setClients(prev => prev.map(client => 
      client.id === updatedClient.id ? updatedClient : client
    ))
  }

  const handleDeleteClient = (clientId: string) => {
    setClients(prev => prev.filter(client => client.id !== clientId))
    setPosts(prev => prev.filter(post => post.clientId !== clientId))
  }

  const handleEditClient = (client: any) => {
    setSelectedClientForEdit(client)
    setShowEditClientModal(true)
  }
  
  const handleAddPost = (newPost: any) => {
    setPosts(prev => [...prev, newPost])
  }
  
  const handleUpdatePost = (updatedPost: any) => {
    setPosts(prev => prev.map(post => post.id === updatedPost.id ? updatedPost : post))
  }
  
  const handleDeletePost = (postId: string) => {
    setPosts(prev => prev.filter(post => post.id !== postId))
  }
  
  const handleEditPost = (post: any) => {
    setSelectedPostForEdit(post)
    setShowEditPostModal(true)
  }
  
  const handleAddPostToDate = (date: string, clientId: string) => {
    setSelectedDateForPost(date)
    setSelectedClientForPost(clientId)
    setShowAddPostModal(true)
  }

  const handleMovePost = (postId: string, newDate: string, newClientId: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { ...post, date: newDate, clientId: newClientId }
        : post
    ))
    setDraggedPost(null)
  }

  const handleDragStart = (post: any) => {
    setDraggedPost(post)
  }
  
  const handleStatusChange = (postId: string, status: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId ? { ...post, status: status as any } : post
    ))
  }
  
  const handlePriorityChange = (postId: string, priority: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId ? { ...post, priority: priority as any } : post
    ))
  }
  
  const handleNotesChange = (postId: string, notes: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId ? { ...post, notes } : post
    ))
  }
  
  const todayPosts = getUpcomingPosts(posts, 0, clients)
  const tomorrowPosts = getUpcomingPosts(posts, 1, clients) 
  const dayAfterPosts = getUpcomingPosts(posts, 2, clients)

  // Show login form if not logged in
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center text-primary-900">
              Artemis Calendar
            </CardTitle>
            <p className="text-center text-gray-600">Please sign in to continue</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ruoxuan5910@gmail.com"
                  className="border-primary-900/20 focus:ring-primary-900/20 focus:border-primary-900"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="border-primary-900/20 focus:ring-primary-900/20 focus:border-primary-900"
                  required
                />
              </div>
              {loginError && (
                <Alert variant="destructive">
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}
              <Button 
                type="submit" 
                className="w-full bg-primary-900 hover:bg-primary-900/90"
              >
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-primary-50">
        {/* Header */}
        <header className="bg-primary-100 border-b border-primary-900/20 px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-primary-900">Artemis Calendar</h1>
            <div className="flex items-center space-x-1 sm:space-x-2 flex-wrap gap-1">
            <div className="flex items-center space-x-1 bg-amber-50/30 p-1 rounded-lg border border-amber-200/50">
              <Button
                variant={viewMode === 'all' ? 'default' : 'outline'}
                onClick={() => setViewMode('all')}
                className={`${viewMode === 'all' 
                  ? 'bg-amber-700 text-white hover:bg-amber-800 border-amber-700' 
                  : 'border-amber-400 text-amber-800 hover:bg-amber-100 hover:border-amber-500'} min-h-[44px] focus:outline-none focus:ring-2 focus:ring-amber-300/50 transition-colors`}
                aria-label="Show all clients"
              >
                All Clients
              </Button>
              <Button
                variant={viewMode === 'one' ? 'default' : 'outline'}
                onClick={() => setViewMode('one')}
                className={`${viewMode === 'one' 
                  ? 'bg-amber-700 text-white hover:bg-amber-800 border-amber-700' 
                  : 'border-amber-400 text-amber-800 hover:bg-amber-100 hover:border-amber-500'} min-h-[44px] focus:outline-none focus:ring-2 focus:ring-amber-300/50 transition-colors`}
                aria-label="Show one client"
              >
                One Client
              </Button>
              {viewMode === 'one' && (
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger className="w-auto border-amber-400 text-amber-800 hover:bg-amber-100 hover:border-amber-500 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-amber-300/50 px-3 transition-colors">
                    <SelectValue placeholder="Select Client..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map(client => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <button 
              className="bg-primary-900 text-white px-4 py-2 rounded-md hover:bg-primary-900/90 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              onClick={() => setShowAddClientModal(true)}
              aria-label="Add new client"
            >
              + Client
            </button>
            
            {/* Data Management Dropdown */}
            <div className="relative data-dropdown">
              <Button 
                variant="outline"
                onClick={() => setShowDataDropdown(!showDataDropdown)}
                className="border-primary-900/20 text-primary-900 hover:bg-primary-900/10 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50 flex items-center space-x-2"
                aria-label="Data management menu"
              >
                <span>Data</span>
                <svg className={`w-4 h-4 transition-transform ${showDataDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Button>
              
              {showDataDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-primary-900/20 rounded-md shadow-lg z-50">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        handleExport()
                        setShowDataDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-900 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                      </svg>
                      <span>Export Data</span>
                    </button>
                    <button
                      onClick={() => {
                        document.getElementById('importFile')?.click()
                        setShowDataDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-900 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span>Import Data</span>
                    </button>
                    <button
                      onClick={() => {
                        getAvailableBackups()
                        setShowRestoreBackup(true)
                        setShowDataDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-900 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>Restore Backup</span>
                    </button>
                    <hr className="my-1 border-gray-200" />
                    <button
                      onClick={() => {
                        setShowSettingsModal(true)
                        setShowDataDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-900 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>Settings</span>
                    </button>
                  </div>
                </div>
              )}
              
              {/* Hidden file input */}
              <input
                id="importFile"
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Select JSON file to import"
              />
            </div>
            
            {/* Mobile menu toggle - visible only on mobile */}
            <Button 
              variant="outline"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden border-primary-900/20 text-primary-900 hover:bg-primary-900/10 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              aria-label="Open upcoming posts menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18"/>
              </svg>
            </Button>
            
            <Button 
              variant="outline"
              onClick={handleLogout}
              className="border-primary-900/20 text-primary-900 hover:bg-primary-900/10 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              aria-label="Log out of application"
            >
              Log Out
            </Button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-4">
            <button 
              className="nav-button min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              onClick={navigateToPrevious}
              aria-label="Navigate to previous week or month"
            >
              ◀ Prev
            </button>
            <button 
              className="nav-button min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              onClick={navigateToToday}
              aria-label="Navigate to today"
            >
              Today
            </button>
            <button 
              className="nav-button min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              onClick={navigateToNext}
              aria-label="Navigate to next week or month"
            >
              Next ▶
            </button>
            <input 
              type="date" 
              className="enhanced-date-picker min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              value={currentDate.toISOString().split('T')[0]}
              onChange={(e) => handleDatePickerChange(e.target.value)}
              aria-label="Select specific date to navigate to"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => setCalendarView('timeline')}
              variant={calendarView === 'timeline' ? 'default' : 'outline'}
              size="sm"
              className="min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              aria-label="Switch to timeline view"
              aria-pressed={calendarView === 'timeline'}
            >
              Timeline View
            </Button>
            <Button
              onClick={() => setCalendarView('month')}
              variant={calendarView === 'month' ? 'default' : 'outline'}
              size="sm"
              className="min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
              aria-label="Switch to month view"
              aria-pressed={calendarView === 'month'}
            >
              Month View
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Main Calendar Area */}
        <main className="flex-1 p-4 md:p-6 calendar-main overflow-x-auto lg:pr-6">
          {/* Notes Section */}
          <Card className="mb-6 bg-white border-primary-900/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-primary-900">Notes</CardTitle>
                {autosaveStatus && (
                  <span className={`text-xs px-2 py-1 rounded ${
                    autosaveStatus === 'Saved' 
                      ? 'text-green-700 bg-green-100' 
                      : 'text-red-700 bg-red-100'
                  }`}>
                    {autosaveStatus}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <textarea
                value={notes}
                onChange={(e) => handleScratchpadChange(e.target.value)}
                placeholder="Write your notes here... This is your personal scratchpad for any thoughts, reminders, or quick notes."
                className="w-full h-24 p-3 border border-primary-900/20 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-primary-900/50 focus:border-primary-900 text-sm"
                rows={4}
                aria-label="Personal notes and scratchpad"
              />
            </CardContent>
          </Card>
          
          {/* Import/Export Alert */}
          {importAlert.show && (
            <Alert variant={importAlert.type === 'error' ? 'destructive' : 'default'} className="mb-4">
              <AlertDescription>{importAlert.message}</AlertDescription>
              <button 
                onClick={() => setImportAlert({ show: false, message: '', type: 'success' })}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </Alert>
          )}
          
          {calendarView === 'timeline' ? (
            <>
              {/* Week Header */}
              <div className="grid grid-cols-8 gap-2 mb-4">
                <div className="px-3 py-2"></div>
                {weekDates.map(date => {
                  const formatted = formatDate(date)
                  return (
                    <div key={date} className="text-center p-2 bg-white border border-primary-900/20 rounded-md">
                      <div className="font-medium text-primary-900">{formatted.day}</div>
                      <div className="text-sm text-gray-600">{formatted.date}</div>
                    </div>
                  )
                })}
              </div>

              {/* Client Rows */}
              <div className="space-y-1">
                {filteredClients.map(client => (
                  <ClientRowTimeline 
                    key={client.id} 
                    client={client} 
                    weekDates={weekDates} 
                    posts={posts}
                    onStatusChange={handleStatusChange}
                    onPriorityChange={handlePriorityChange}
                    onNotesChange={handleNotesChange}
                    onEditPost={handleEditPost}
                    onAddPost={handleAddPostToDate}
                    onMovePost={handleMovePost}
                    onEditClient={handleEditClient}
                    draggedPost={draggedPost}
                  />
                ))}
              </div>

              {/* Add Client Button */}
              <Button 
                variant="outline"
                className="mt-4"
                onClick={() => setShowAddClientModal(true)}
              >
                + Add Client
              </Button>
            </>
          ) : (
            <>
              {/* Month Header */}
              <div className="mb-4">
                <h2 className="text-xl font-bold text-primary-900 mb-4">{monthData.monthName}</h2>
                <div className="grid grid-cols-7 bg-primary-100 border border-primary-900/20">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="p-2 text-center font-medium text-primary-900 border-r border-primary-900/20 last:border-r-0">
                      {day}
                    </div>
                  ))}
                </div>
              </div>

              {/* Client Month Rows */}
              <div>
                {filteredClients.map(client => (
                  <ClientRowMonth 
                    key={client.id} 
                    client={client} 
                    monthDates={monthData.dates} 
                    posts={posts}
                    onNotesChange={handleNotesChange}
                    onEditClient={handleEditClient}
                  />
                ))}
              </div>

              {/* Add Client Button */}
              <Button 
                variant="outline"
                className="mt-4"
                onClick={() => setShowAddClientModal(true)}
              >
                + Add Client
              </Button>
            </>
          )}
        </main>

        {/* Desktop Sidebar - Hidden on mobile */}
        <aside className="hidden lg:block w-72 bg-white border-l border-primary-900/20 p-6">
          <h2 className="text-xl font-bold text-primary-900 mb-6">Upcoming Posts</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-primary-900 mb-3">TODAY</h3>
              <div>
                {todayPosts.length > 0 ? (
                  todayPosts.map(post => (
                    <UpcomingPostCard key={post.id} post={post} />
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No posts scheduled</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 mb-3">TOMORROW</h3>
              <div>
                {tomorrowPosts.length > 0 ? (
                  tomorrowPosts.map(post => (
                    <UpcomingPostCard key={post.id} post={post} />
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No posts scheduled</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 mb-3">DAY AFTER</h3>
              <div>
                {dayAfterPosts.length > 0 ? (
                  dayAfterPosts.map(post => (
                    <UpcomingPostCard key={post.id} post={post} />
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No posts scheduled</p>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
      
      {/* Modals */}
      <AddClientModal 
        isOpen={showAddClientModal}
        onClose={() => setShowAddClientModal(false)}
        onAddClient={handleAddClient}
      />
      
      <EditClientModal 
        isOpen={showEditClientModal}
        onClose={() => setShowEditClientModal(false)}
        onUpdateClient={handleUpdateClient}
        onDeleteClient={handleDeleteClient}
        client={selectedClientForEdit}
      />
      
      <AddPostModal 
        isOpen={showAddPostModal}
        onClose={() => setShowAddPostModal(false)}
        onAddPost={handleAddPost}
        selectedDate={selectedDateForPost}
        selectedClientId={selectedClientForPost}
      />
      
      <EditPostModal 
        isOpen={showEditPostModal}
        onClose={() => setShowEditPostModal(false)}
        onUpdatePost={handleUpdatePost}
        onDeletePost={handleDeletePost}
        post={selectedPostForEdit}
      />
      
      {/* Import Confirmation Dialog */}
      <Dialog open={showImportConfirm} onOpenChange={setShowImportConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Import</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-4">
              This will replace all current data (clients, posts, and notes) with the imported data. 
              This action cannot be undone.
            </p>
            {importData && (
              <div className="bg-gray-50 p-3 rounded text-xs space-y-1">
                <div><strong>Clients:</strong> {importData.clients?.length || 0}</div>
                <div><strong>Posts:</strong> {importData.posts?.length || 0}</div>
                {importData.exportedAt && (
                  <div><strong>Exported:</strong> {new Date(importData.exportedAt).toLocaleString()}</div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelImport}>
              Cancel
            </Button>
            <Button onClick={confirmImport} className="bg-primary-900 hover:bg-primary-900/90">
              Import Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Restore Backup Dialog */}
      <Dialog open={showRestoreBackup} onOpenChange={setShowRestoreBackup}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Restore Backup</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-4">
              Select a backup to restore. This will replace all current data.
            </p>
            {availableBackups.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No backups available</p>
                <p className="text-xs mt-1">Daily backups are created automatically</p>
              </div>
            ) : (
              <div className="space-y-2">
                {availableBackups.map((backupKey) => {
                  const date = backupKey.split(':')[1]
                  const displayDate = new Date(date).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })
                  
                  return (
                    <button
                      key={backupKey}
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to restore backup from ${displayDate}? This will replace all current data.`)) {
                          restoreFromBackup(backupKey)
                        }
                      }}
                      className="w-full text-left p-3 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                    >
                      <div className="font-medium text-sm">{displayDate}</div>
                      <div className="text-xs text-gray-500">{date}</div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRestoreBackup(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-6">
            {/* Timezone Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timezone
              </label>
              <Select value={settings.timezone} onValueChange={(value) => {
                const newSettings = { ...settings, timezone: value }
                saveSettings(newSettings)
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getTimezoneList().map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz.replace('_', ' ')} ({new Date().toLocaleString('en-US', { timeZone: tz, timeZoneName: 'short' }).split(' ').pop()})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Week Start Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Week Starts On
              </label>
              <Select value={settings.weekStart} onValueChange={(value: 'Sunday' | 'Monday') => {
                const newSettings = { ...settings, weekStart: value }
                saveSettings(newSettings)
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sunday">Sunday</SelectItem>
                  <SelectItem value="Monday">Monday</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Default View Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Landing View
              </label>
              <Select value={settings.defaultView} onValueChange={(value: 'timeline' | 'month') => {
                const newSettings = { ...settings, defaultView: value }
                saveSettings(newSettings)
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="timeline">Timeline View</SelectItem>
                  <SelectItem value="month">Month View</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Current Settings Info */}
            <div className="bg-gray-50 p-3 rounded text-xs space-y-1">
              <div><strong>Browser Timezone:</strong> {Intl.DateTimeFormat().resolvedOptions().timeZone}</div>
              <div><strong>Current Time:</strong> {new Date().toLocaleString('en-US', { timeZone: settings.timezone })}</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettingsModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close sidebar menu"
          />
          
          {/* Drawer */}
          <div className="lg:hidden fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-white z-50 shadow-xl overflow-y-auto">
            <div className="p-6">
              {/* Header with close button */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary-900">Upcoming Posts</h2>
                <button 
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-md min-h-[44px] min-w-[44px] focus:outline-none focus:ring-2 focus:ring-primary-900/50"
                  aria-label="Close sidebar menu"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
              
              {/* Same content as desktop sidebar */}
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-primary-900 mb-3">TODAY</h3>
                  <div>
                    {todayPosts.length > 0 ? (
                      todayPosts.map(post => (
                        <UpcomingPostCard key={post.id} post={post} />
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No posts scheduled</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-primary-900 mb-3">TOMORROW</h3>
                  <div>
                    {tomorrowPosts.length > 0 ? (
                      tomorrowPosts.map(post => (
                        <UpcomingPostCard key={post.id} post={post} />
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No posts scheduled</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-primary-900 mb-3">DAY AFTER</h3>
                  <div>
                    {dayAfterPosts.length > 0 ? (
                      dayAfterPosts.map(post => (
                        <UpcomingPostCard key={post.id} post={post} />
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No posts scheduled</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      </div>
    </TooltipProvider>
  )
}