import React from 'react'
import { LuUsers, LuChevronDown, LuX } from 'react-icons/lu'

const PersonFilter = ({
  id = 'person-filter',
  options = [],
  value = 'All',
  onChange,
}) => {
  const isFiltered = value !== 'All'

  return (
    <div className='flex items-center gap-2 w-full md:w-auto'>
      <div className='relative flex-1 md:flex-initial md:min-w-[220px]'>
        <label htmlFor={id} className='sr-only'>
          Filter tasks by assigned person
        </label>

        <LuUsers
          className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            isFiltered ? 'text-primary' : 'text-gray-400'
          }`}
        />

        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none pl-9 pr-9 py-2 text-xs md:text-[13px] font-medium rounded-lg border outline-none cursor-pointer transition-all ${
            isFiltered
              ? 'bg-blue-50/70 border-blue-200 text-primary focus:border-primary focus:ring-2 focus:ring-primary/15'
              : 'bg-gray-50/80 border-gray-200/80 text-gray-700 hover:border-gray-300 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15'
          }`}
        >
          <option value='All'>All team members</option>
          {options.map((person) => (
            <option key={person._id} value={person._id}>
              {person.name}
            </option>
          ))}
        </select>

        <LuChevronDown
          className={`w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            isFiltered ? 'text-primary' : 'text-gray-400'
          }`}
        />
      </div>

      {isFiltered && (
        <button
          type='button'
          onClick={() => onChange('All')}
          className='flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-gray-600 hover:text-primary bg-gray-50 hover:bg-blue-50 border border-gray-200/80 hover:border-blue-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0'
          aria-label='Clear person filter'
          title='Clear filter'
        >
          <LuX className='w-3.5 h-3.5' />
          <span className='hidden sm:inline'>Clear</span>
        </button>
      )}
    </div>
  )
}

export default PersonFilter
