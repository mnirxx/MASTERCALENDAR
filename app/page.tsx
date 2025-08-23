'use client'

import { useState } from 'react'

// Mock Data
const mockClients = [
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


const getUpcomingPosts = (posts: any[], dayOffset: number) => {
  const today = new Date()
  const targetDate = new Date(today)
  targetDate.setDate(today.getDate() + dayOffset)
  const dateStr = targetDate.toISOString().split('T')[0]
  
  return posts
    .filter(post => post.date === dateStr)
    .map(post => ({
      ...post,
      clientName: mockClients.find(c => c.id === post.clientId)?.name || 'Unknown'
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

const PostCard = ({ post, onStatusChange, onPriorityChange, onNotesChange }: { post: any, onStatusChange: (postId: string, status: string) => void, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void }) => (
  <div className="post-card">
    <div className={`priority-bar ${getPriorityColor(post.priority)}`} />
    <div className="pl-2 w-full">
      <div className="text-sm font-medium text-gray-900 truncate mb-1">
        {post.title}
      </div>
      
      {/* Status Row */}
      <div className="mb-1">
        <select 
          value={post.status}
          onChange={(e) => onStatusChange(post.id, e.target.value)}
          className={`responsive-select capitalize ${getStatusColor(post.status)} w-full`}
          onClick={(e) => e.stopPropagation()}
        >
          <option value="scheduled">Scheduled</option>
          <option value="done">Done</option>
          <option value="assigned">Assigned</option>
          <option value="incomplete">Incomplete</option>
        </select>
      </div>

      {/* Color Row */}
      {post.priority !== 'none' && (
        <div className="mb-1">
          <select
            value={post.priority}
            onChange={(e) => onPriorityChange(post.id, e.target.value)}
            className="responsive-select w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <option value="none">None</option>
            <option value="red">🔴 Red</option>
            <option value="orange">🟠 Orange</option>
            <option value="yellow">🟡 Yellow</option>
            <option value="blue">🔵 Blue</option>
          </select>
        </div>
      )}
      {post.priority === 'none' && (
        <button 
          onClick={(e) => {
            e.stopPropagation()
            onPriorityChange(post.id, 'red')
          }}
          className="text-xs text-gray-400 hover:text-primary-900 mb-1"
        >
          + Color
        </button>
      )}

      {/* Notes Row */}
      <div className="mt-2">
        <NotesTooltip post={post} onNotesChange={onNotesChange} />
      </div>
    </div>
  </div>
)

const ClientRowTimeline = ({ client, weekDates, posts, onStatusChange, onPriorityChange, onNotesChange }: { client: any, weekDates: string[], posts: any[], onStatusChange: (postId: string, status: string) => void, onPriorityChange: (postId: string, priority: string) => void, onNotesChange: (postId: string, notes: string) => void }) => {
  const getPostsForDay = (clientId: string, date: string) => {
    return posts.filter(post => post.clientId === clientId && post.date === date)
  }
  
  const lastPostDate = getLastPostDate(client.id, posts)
  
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
            >
              🔗
            </a>
          )}
        </div>
        <div className="text-xs text-gray-500">
          Last post: {lastPostDate || 'None'}
        </div>
      </div>
      {weekDates.map(date => (
        <div key={date} className="day-slot">
          {getPostsForDay(client.id, date).map(post => (
            <PostCard key={post.id} post={post} onStatusChange={onStatusChange} onPriorityChange={onPriorityChange} onNotesChange={onNotesChange} />
          ))}
          <button className="w-full text-xs text-gray-400 hover:text-primary-900 mt-1">
            + Add Post
          </button>
        </div>
      ))}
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
            <a 
              href={client.spreadsheetUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary-900 hover:text-primary-900/70"
            >
              🔗
            </a>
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
  <div className="bg-white border border-primary-900/20 rounded-md p-2 mb-2">
    <div className="flex items-start space-x-2">
      <div className={`priority-bar w-1 h-full rounded-full ${getPriorityColor(post.priority)}`} />
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-900">
          {post.clientName} - {post.title}
        </div>
        <div className={`text-xs capitalize ${getStatusColor(post.status)}`}>
          Status: {post.status}
        </div>
        {post.notes && (
          <div className="text-xs text-gray-500 mt-1">📝</div>
        )}
      </div>
    </div>
  </div>
)

export default function HomePage() {
  const [viewMode, setViewMode] = useState<'all' | 'one'>('all')
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [calendarView, setCalendarView] = useState<'timeline' | 'month'>('timeline')
  const [posts, setPosts] = useState(() => createMockPosts())
  
  const weekDates = getCurrentWeekDates()
  const monthData = getCurrentMonthDates()
  
  const filteredClients = viewMode === 'all' ? mockClients : mockClients.filter(c => c.id === selectedClientId)
  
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
  
  const todayPosts = getUpcomingPosts(posts, 0)
  const tomorrowPosts = getUpcomingPosts(posts, 1) 
  const dayAfterPosts = getUpcomingPosts(posts, 2)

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
                  {mockClients.map(client => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              )}
            </div>
            <button className="bg-primary-900 text-white px-4 py-2 rounded-md hover:bg-primary-900/90">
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
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCalendarView('timeline')}
              className={`px-3 py-1 rounded-md text-sm ${
                calendarView === 'timeline'
                  ? 'bg-primary-900 text-white'
                  : 'border border-primary-900/20 text-primary-900 hover:bg-primary-100'
              }`}
            >
              Timeline View
            </button>
            <button
              onClick={() => setCalendarView('month')}
              className={`px-3 py-1 rounded-md text-sm ${
                calendarView === 'month'
                  ? 'bg-primary-900 text-white'
                  : 'border border-primary-900/20 text-primary-900 hover:bg-primary-100'
              }`}
            >
              Month View
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Main Calendar Area */}
        <main className="flex-1 p-6">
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
                  />
                ))}
              </div>

              {/* Add Client Button */}
              <button className="mt-4 px-4 py-2 border border-primary-900/20 rounded-md text-primary-900 hover:bg-primary-100">
                + Add Client
              </button>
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
              <button className="mt-4 px-4 py-2 border border-primary-900/20 rounded-md text-primary-900 hover:bg-primary-100">
                + Add Client
              </button>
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
    </div>
  )
}