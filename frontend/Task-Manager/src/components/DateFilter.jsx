import React from 'react'
import {
  LuCalendar,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuRotateCcw,
} from 'react-icons/lu'
import {
  MONTH_NAMES,
  getDefaultDateFilter,
  isDefaultDateFilter,
} from '../utils/dateFilter'

const MODES = [
  { id: 'month', label: 'Month' },
  { id: 'custom', label: 'Custom' },
  { id: 'all', label: 'All' },
]

const DateFilter = ({
  idPrefix = 'date-filter',
  value,
  onChange,
  years = [],
}) => {
  const isDefault = isDefaultDateFilter(value)

  const handleModeChange = (mode) => {
    if (mode === value.mode) return
    onChange({ ...value, mode })
  }

  const handleShiftMonth = (delta) => {
    const next = new Date(value.year, value.month + delta, 1)
    onChange({
      ...value,
      mode: 'month',
      month: next.getMonth(),
      year: next.getFullYear(),
    })
  }

  const handleResetToCurrentMonth = () => {
    onChange(getDefaultDateFilter())
  }

  const selectClasses =
    'appearance-none bg-gray-50/80 border border-gray-200/80 text-gray-700 hover:border-gray-300 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 text-xs md:text-[13px] font-medium rounded-lg py-1.5 pl-3 pr-7 outline-none cursor-pointer transition-all'

  const dateInputClasses =
    'w-full sm:w-auto bg-gray-50/80 border border-gray-200/80 text-gray-700 hover:border-gray-300 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 text-xs md:text-[13px] font-medium rounded-lg px-2.5 py-1.5 outline-none transition-all'

  return (
    <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pt-2.5 border-t border-gray-100'>
      {/* Mode selector + label */}
      <div className='flex items-center justify-between sm:justify-start gap-2.5 flex-wrap'>
        <div className='flex items-center gap-1.5 text-xs font-medium text-gray-500'>
          <LuCalendar className='w-3.5 h-3.5 text-primary' />
          <span>Created</span>
        </div>

        <div
          className='inline-flex items-center bg-gray-100/80 p-0.5 rounded-lg border border-gray-200/60'
          role='group'
          aria-label='Date filter mode'
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type='button'
              onClick={() => handleModeChange(m.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                value.mode === m.id
                  ? 'bg-white text-primary shadow-xs'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls for the selected mode */}
      <div className='flex flex-wrap items-center gap-2'>
        {value.mode === 'month' && (
          <div className='flex items-center gap-1.5 w-full sm:w-auto'>
            <button
              type='button'
              onClick={() => handleShiftMonth(-1)}
              className='p-1.5 rounded-lg bg-gray-50/80 hover:bg-blue-50 text-gray-600 hover:text-primary border border-gray-200/80 hover:border-blue-200 transition-colors cursor-pointer shrink-0'
              aria-label='Previous month'
              title='Previous month'
            >
              <LuChevronLeft className='w-4 h-4' />
            </button>

            <div className='relative flex-1 sm:flex-initial'>
              <label htmlFor={`${idPrefix}-month`} className='sr-only'>
                Month
              </label>
              <select
                id={`${idPrefix}-month`}
                value={value.month}
                onChange={(e) =>
                  onChange({ ...value, month: Number(e.target.value) })
                }
                className={`${selectClasses} w-full sm:min-w-[125px]`}
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>
              <LuChevronDown className='w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none' />
            </div>

            <div className='relative shrink-0'>
              <label htmlFor={`${idPrefix}-year`} className='sr-only'>
                Year
              </label>
              <select
                id={`${idPrefix}-year`}
                value={value.year}
                onChange={(e) =>
                  onChange({ ...value, year: Number(e.target.value) })
                }
                className={`${selectClasses} min-w-[82px]`}
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <LuChevronDown className='w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none' />
            </div>

            <button
              type='button'
              onClick={() => handleShiftMonth(1)}
              className='p-1.5 rounded-lg bg-gray-50/80 hover:bg-blue-50 text-gray-600 hover:text-primary border border-gray-200/80 hover:border-blue-200 transition-colors cursor-pointer shrink-0'
              aria-label='Next month'
              title='Next month'
            >
              <LuChevronRight className='w-4 h-4' />
            </button>
          </div>
        )}

        {value.mode === 'custom' && (
          <div className='flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto'>
            <div className='flex items-center gap-1.5 flex-1 sm:flex-initial'>
              <label
                htmlFor={`${idPrefix}-from`}
                className='text-xs text-gray-500 w-9 sm:w-auto shrink-0'
              >
                From
              </label>
              <input
                id={`${idPrefix}-from`}
                type='date'
                value={value.from}
                max={value.to || undefined}
                onChange={(e) => onChange({ ...value, from: e.target.value })}
                className={dateInputClasses}
              />
            </div>

            <div className='flex items-center gap-1.5 flex-1 sm:flex-initial'>
              <label
                htmlFor={`${idPrefix}-to`}
                className='text-xs text-gray-500 w-9 sm:w-auto shrink-0'
              >
                To
              </label>
              <input
                id={`${idPrefix}-to`}
                type='date'
                value={value.to}
                min={value.from || undefined}
                onChange={(e) => onChange({ ...value, to: e.target.value })}
                className={dateInputClasses}
              />
            </div>
          </div>
        )}

        {value.mode === 'all' && (
          <span className='text-xs text-gray-500 px-1'>
            Showing tasks from all dates
          </span>
        )}

        {!isDefault && (
          <button
            type='button'
            onClick={handleResetToCurrentMonth}
            className='flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-primary bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0'
            title='Reset to current month'
          >
            <LuRotateCcw className='w-3.5 h-3.5' />
            <span>This Month</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default DateFilter
