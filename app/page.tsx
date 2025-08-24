'use client'

import { useState, useEffect } from 'react'
import React from 'react'
import { createPortal } from 'react-dom'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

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
const getCurrentWeekDates = () => {
  const today = new Date()
  const sunday = new Date(today)
  sunday.setDate(today.getDate() - today.getDay())
  
  const weekDates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(sunday)
    date.setDate(sunday.getDate() + i)
    weekDates.push(date.toISOString().split('T')[0])
  }
  return weekDates
}

const getCurrentMonthDates = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  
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

const ClientRowTimeline = ({ client, weekDates, posts, onStatusChange, onPriorityChange, onNotesChange, onEditPost, onAddPost, onMovePost, draggedPost }: { client: any, weekDates: string[], posts: any[], onStatusChange: (postId: string, status: string) => void, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void, onEditPost: (post: any) => void, onAddPost: (date: string, clientId: string) => void, onMovePost: (postId: string, newDate: string, newClientId: string) => void, draggedPost: any }) => {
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
          <span className="font-medium text-primary-900">{client.name}</span>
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

const ClientRowMonth = ({ client, monthDates, posts, onNotesChange }: { client: any, monthDates: string[], posts: any[], onNotesChange: (postId: string, notes: string) => void }) => {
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
          <span className="font-medium text-primary-900">{client.name}</span>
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
  
  // Modal states
  const [showAddClientModal, setShowAddClientModal] = useState(false)
  const [showAddPostModal, setShowAddPostModal] = useState(false)
  const [showEditPostModal, setShowEditPostModal] = useState(false)
  const [selectedPostForEdit, setSelectedPostForEdit] = useState(null)
  const [selectedDateForPost, setSelectedDateForPost] = useState('')
  const [selectedClientForPost, setSelectedClientForPost] = useState('')
  const [draggedPost, setDraggedPost] = useState(null)
  
  const weekDates = getCurrentWeekDates()
  const monthData = getCurrentMonthDates()
  
  const filteredClients = viewMode === 'all' ? clients : clients.filter(c => c.id === selectedClientId)
  
  // CRUD Operations
  const handleAddClient = (newClient: any) => {
    setClients(prev => [...prev, newClient])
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
      post.id === postId ? { ...post, status } : post
    ))
  }
  
  const handlePriorityChange = (postId: string, priority: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId ? { ...post, priority } : post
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

  return (
    <div className="min-h-screen bg-primary-50">
      {/* Header */}
      <header className="bg-primary-100 border-b border-primary-900/20 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary-900">Artemis Calendar</h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <select 
                value={viewMode} 
                onChange={(e) => setViewMode(e.target.value as 'all' | 'one')}
                className="border border-primary-900/20 rounded-md px-3 py-1"
              >
                <option value="all">Show All Clients</option>
                <option value="one">Show One Client</option>
              </select>
              {viewMode === 'one' && (
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="border border-primary-900/20 rounded-md px-3 py-1"
                >
                  <option value="">Select Client...</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              )}
            </div>
            <button 
              className="bg-primary-900 text-white px-4 py-2 rounded-md hover:bg-primary-900/90"
              onClick={() => setShowAddClientModal(true)}
            >
              + Client
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-4">
            <button className="nav-button">
              ◀ Prev
            </button>
            <button className="nav-button">
              Today
            </button>
            <button className="nav-button">
              Next ▶
            </button>
            <input 
              type="date" 
              className="enhanced-date-picker"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => setCalendarView('timeline')}
              variant={calendarView === 'timeline' ? 'default' : 'outline'}
              size="sm"
            >
              Timeline View
            </Button>
            <Button
              onClick={() => setCalendarView('month')}
              variant={calendarView === 'month' ? 'default' : 'outline'}
              size="sm"
            >
              Month View
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Main Calendar Area */}
        <main className="flex-1 p-4 md:p-6 calendar-main overflow-x-auto">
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

        {/* Upcoming Posts Sidebar */}
        <aside className="w-72 bg-white border-l border-primary-900/20 p-6">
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
    </div>
  )
}