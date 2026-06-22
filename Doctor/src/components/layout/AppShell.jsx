import React from 'react'

export default function AppShell({ sidebar, header, children }) {
  return (
    <div className="min-h-screen bg-gray-50 text-slate-900">
      <div className="flex">
        <aside className="hidden lg:block lg:w-72 border-r border-gray-200 bg-white">
          {sidebar}
        </aside>

        <div className="flex-1 min-w-0">
          <header className="sticky top-0 z-20 bg-white border-b border-gray-200">
            {header}
          </header>

          <main className="py-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
