import React from 'react'

const TaskStatusTabs = ({tabs, activeTab, setActiveTab }) => {
  return (
    <div className='w-full md:w-auto overflow-x-auto'>
      <div className='flex items-center min-w-max'>
        {tabs.map((tab) => (
            <button 
                key={tab.label}
                type="button"
                className={`relative px-3 md:px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === tab.label 
                    ? 'text-primary' 
                    : 'text-gray-500 hover:text-gray-700'
                } cursor-pointer`}
                onClick={() => setActiveTab(tab.label)}
                >
                    <div className='flex items-center'>
                        <span className='text-xs md:text-[13px]'>{tab.label}</span>
                        <span className={`text-xs ml-2 px-2 py-0.5 rounded-full transition-colors ${
                            activeTab === tab.label ? 'bg-primary text-white' : 'text-gray-600 bg-gray-200/70'
                        } `}
                        >
                            {tab.count}
                        </span>
                    </div>  
                    {activeTab === tab.label && (
                        <div className='absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full'></div>
                    )}
            </button>
        ))}
      </div>
    </div>
  )
}

export default TaskStatusTabs
